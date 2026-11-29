"""Phone alerts for VIX Watch via ntfy and/or a Discord webhook.

The site does not know each viewer's OUT/IN status, so alerts fire on the VIX
itself: the first session the Cboe close moves above 30 (BUY SIGNAL if you are
OUT) or below 15 (SELL SIGNAL if you are IN), and a DATA_MISMATCH_HALT that is
still unresolved on a second run for the same session (the 07:00 run often
precedes Yahoo's bar; the 15:00 run retries). Each alert is sent once per session.

Channels are configured with repository secrets; with neither set this is a no-op:
  NTFY_TOPIC           ntfy topic (subscribe to it in the ntfy phone app);
                       NTFY_SERVER optionally replaces https://ntfy.sh
  DISCORD_WEBHOOK_URL  Discord channel webhook
Alert failures are reported but never fail the publication.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'https://orbit-us.pages.dev/#vix'
REASONS = {'cboe_missing': 'Cboe 缺少该交易日收盘', 'yahoo_missing': 'Yahoo ^VIX 缺少该交易日收盘',
           'spx_missing': '标普500缺少该交易日收盘', 'vix_mismatch': '两个来源的VIX差值超过0.10'}


def fmt(x):
    return '—' if x is None else f'{x:,.2f}'


def events(payload: dict) -> list[dict]:
    """Alerts due for this payload's session, excluding ones already sent."""
    if payload.get('fetch_status') != 'ok':
        return []
    session, rules, sent = payload['session'], payload['rules'], set(payload.get('notified', []))
    line = f"{session} | VIX: {fmt(payload['vix_cboe'])} | SPX: {fmt(payload['spx'])}"
    due = []
    if payload['check'] != 'ok':
        if payload.get('halt_runs', 0) >= 2:
            reasons = '、'.join(REASONS.get(r, r) for r in payload['halt_reasons'])
            due.append(dict(key=f'{session}:halt', title='VIX Watch · DATA_MISMATCH_HALT', priority='default',
                            body=f"{session} 停止信号判定：{reasons}\n原始数值：Cboe {fmt(payload['vix_cboe'])} · "
                                 f"Yahoo {fmt(payload['vix_yahoo'])} · 标普500 {fmt(payload['spx'])}"))
    else:
        chart = payload['chart']
        today = payload['vix_cboe']
        before = chart[-2][1] if len(chart) >= 2 and chart[-1][0] == session else None
        cap = 20 / (rules['stress_drawdown'] * 100)
        if today > rules['buy_above'] and (before is None or before <= rules['buy_above']):
            due.append(dict(key=f'{session}:buy', title=f"VIX {fmt(today)} > {rules['buy_above']:g} · 若为 OUT → BUY SIGNAL",
                            priority='high',
                            body=f"{line}\n战术仓位上限（回撤上限20%时）{cap:.1%}，建议分批建仓（例如分3批）。\n"
                                 "手动成交后，到页面把状态改为 IN 并记录入场点位。"))
        if today < rules['sell_below'] and (before is None or before >= rules['sell_below']):
            due.append(dict(key=f'{session}:sell', title=f"VIX {fmt(today)} < {rules['sell_below']:g} · 若为 IN → SELL SIGNAL",
                            priority='high',
                            body=f"{line}\n手动处理后，到页面把状态改回 OUT。"))
    return [e for e in due if e['key'] not in sent]


def send_ntfy(target: tuple[str, str], event: dict):
    """ntfy's JSON publishing keeps the UTF-8 title intact (HTTP headers cannot)."""
    server, topic = target
    body = json.dumps({'topic': topic, 'title': event['title'], 'message': event['body'],
                       'priority': 4 if event['priority'] == 'high' else 3,
                       'tags': ['chart_with_downwards_trend'], 'click': PAGE}, ensure_ascii=False).encode()
    request = Request(server, data=body, method='POST',
                      headers={'Content-Type': 'application/json', 'User-Agent': 'us-etf-dashboard'})
    with urlopen(request, timeout=20):
        pass


def send_discord(url: str, event: dict):
    body = json.dumps({'content': f"**{event['title']}**\n{event['body']}\n{PAGE}"}).encode()
    request = Request(url, data=body, method='POST',
                      headers={'Content-Type': 'application/json', 'User-Agent': 'us-etf-dashboard'})
    with urlopen(request, timeout=20):
        pass


def channels(env=os.environ):
    found = []
    if env.get('NTFY_TOPIC'):
        found.append(('ntfy', (env.get('NTFY_SERVER') or 'https://ntfy.sh', env['NTFY_TOPIC']), send_ntfy))
    if env.get('DISCORD_WEBHOOK_URL'):
        found.append(('discord', env['DISCORD_WEBHOOK_URL'], send_discord))
    return found


def deliver(event: dict, targets) -> bool:
    delivered = False
    for name, url, send in targets:
        try:
            send(url, event)
            delivered = True
            print(f"Sent {event['key']} via {name}")
        except Exception as exc:  # never fail the publication over an alert
            print(f"::warning title=VIX alert::{name} failed for {event['key']}: {type(exc).__name__}")
    return delivered


def main(argv=sys.argv[1:]):
    targets = channels()
    if not targets:
        print('No alert channel configured (NTFY_TOPIC / DISCORD_WEBHOOK_URL); skipping')
        return
    if '--test' in argv:
        deliver(dict(key='test', title='VIX Watch · 测试通知', priority='default',
                     body='通知已接通。只有 VIX 收盘上穿 30、下穿 15，或数据核对持续失败时才会再提醒你。'), targets)
        return
    path = ROOT / 'dist/vix.json'
    if not path.exists():
        return
    payload = json.loads(path.read_text())
    due = events(payload)
    sent = [e['key'] for e in due if deliver(e, targets)]
    if sent:
        payload['notified'] = (payload.get('notified', []) + sent)[-60:]
        path.write_text(json.dumps(payload, ensure_ascii=False, allow_nan=False, indent=1))
    print(f"VIX alerts for {payload['session']}: due={[e['key'] for e in due]} sent={sent}")


if __name__ == '__main__':
    main()

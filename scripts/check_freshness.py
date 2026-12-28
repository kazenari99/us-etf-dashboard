"""Report whether the live ETF snapshots lag the NYSE calendar.

Reads snapshot_meta.json from each published site and counts completed NYSE
sessions after its `asof`. A lag of one session is normal (the morning run may
still be pending); STALE_SESSIONS or more is stale. The third-party stock list is
judged separately, so its outages never hide a stale ETF site.

Writes `stale` and `stocks_stale` (true|false) to GITHUB_OUTPUT and the reports to
freshness.md and freshness-stocks.md.
"""
from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

import pandas as pd

from refresh_snapshot import completed_sessions

SITES = {
    'Cloudflare (orbit-us)': 'https://orbit-us.pages.dev/snapshot_meta.json',
    'GitHub Pages': 'https://kazenari99.github.io/us-etf-dashboard/snapshot_meta.json',
}
STALE_SESSIONS = 2
# Third-party candidate list: allow an extra session before alerting.
STOCKS_URL = 'https://orbit-us.pages.dev/stocks.json'
STALE_STOCK_SESSIONS = 3


def lag(asof: str, sessions: pd.DatetimeIndex) -> int:
    """Completed sessions strictly after `asof`."""
    return int((sessions > pd.Timestamp(asof)).sum())


def fetch_asof(url: str) -> str:
    request = Request(url, headers={'Cache-Control': 'no-cache', 'User-Agent': 'us-etf-dashboard-freshness'})
    with urlopen(request, timeout=30) as response:
        return json.load(response)['asof']


def evaluate(results: dict[str, str | None], sessions: pd.DatetimeIndex) -> tuple[bool, list[str]]:
    latest = sessions[-1].date()
    lines = [f'Latest completed NYSE session: **{latest}** (stale at {STALE_SESSIONS}+ sessions behind)', '',
             '| Site | Published session | Sessions behind |', '|---|---|---:|']
    stale = False
    for site, asof in results.items():
        if asof is None:
            stale = True
            lines.append(f'| {site} | unreachable | — |')
            continue
        behind = lag(asof, sessions)
        stale |= behind >= STALE_SESSIONS
        lines.append(f'| {site} | {asof} | {behind} |')
    return stale, lines


def evaluate_stocks(session: str | None, status: str, sessions: pd.DatetimeIndex) -> tuple[bool, list[str]]:
    lines = [f'Latest completed NYSE session: **{sessions[-1].date()}** '
             f'(stale at {STALE_STOCK_SESSIONS}+ sessions behind)', '',
             '| Third-party stock list | Published session | Sessions behind |', '|---|---|---:|']
    if session is None:
        return True, lines + [f'| orbit-us, {status} | — | — |']
    behind = lag(session, sessions)
    lines.append(f'| orbit-us, last fetch {status} | {session} | {behind} |')
    lines += ['', 'The ETF pages are not affected. The site hides the stock tab once the list is over a week behind.']
    return behind >= STALE_STOCK_SESSIONS, lines


def main():
    sessions = completed_sessions()
    results = {}
    for site, url in SITES.items():
        try:
            results[site] = fetch_asof(url)
        except Exception as exc:  # noqa: BLE001 - report any fetch failure as unreachable
            print(f'{site}: {type(exc).__name__}: {exc}')
            results[site] = None
    try:
        request = Request(STOCKS_URL, headers={'Cache-Control': 'no-cache', 'User-Agent': 'us-etf-dashboard-freshness'})
        with urlopen(request, timeout=30) as response:
            payload = json.load(response)
        stocks = (payload.get('session_date'), payload.get('fetch_status', 'unknown'))
    except Exception as exc:  # noqa: BLE001
        print(f'Stocks: {type(exc).__name__}: {exc}')
        stocks = (None, 'unreachable')
    checked = ['', f'Checked {datetime.now(timezone.utc):%Y-%m-%d %H:%M} UTC.']
    outputs = {}
    for key, path, (stale, lines) in (('stale', 'freshness.md', evaluate(results, sessions)),
                                      ('stocks_stale', 'freshness-stocks.md', evaluate_stocks(*stocks, sessions))):
        report = '\n'.join(lines + checked) + '\n'
        print(report)
        Path(path).write_text(report)
        outputs[key] = stale
        if os.environ.get('GITHUB_STEP_SUMMARY'):
            with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as out:
                out.write(report + '\n')
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as out:
            out.writelines(f'{key}={str(stale).lower()}\n' for key, stale in outputs.items())


if __name__ == '__main__':
    main()

"""VIX Watch: the Cboe official VIX close, cross-checked against Yahoo ^VIX.

Signal rules: status OUT and VIX close > 30 -> BUY SIGNAL; status IN and VIX
close < 15 -> SELL SIGNAL. The position status is chosen by each viewer and kept
only in their browser; this site publishes no position or account data.

A session is 'ok' only when Cboe and Yahoo both have the latest completed NYSE
session and agree within 0.10. Anything else is DATA_MISMATCH_HALT with the raw
values published as found. Values are never estimated or carried forward: on a
failed fetch the previous dated file is kept and marked as such.
"""
from __future__ import annotations

import io
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

import pandas as pd
import pandas_market_calendars as mcal
import yfinance as yf

from refresh_snapshot import completed_sessions

ROOT = Path(__file__).resolve().parents[1]
CBOE_URL = 'https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv'
DEPLOYED_URL = 'https://orbit-us.pages.dev/vix.json'
TOLERANCE = 0.10
BUY_ABOVE = 30.0
SELL_BELOW = 15.0
STRESS_DRAWDOWN = 0.52   # worst drawdown after a historical signal (Aug 2007 entry)
START = '1990-01-02'
CHART_SESSIONS = 260


def nyse_sessions(start, end):
    schedule = mcal.get_calendar('NYSE').schedule(start_date=start, end_date=end)
    return pd.DatetimeIndex(schedule.index).tz_localize(None)


def parse_cboe(text: str) -> pd.Series:
    if not text.startswith('DATE,OPEN,HIGH,LOW,CLOSE'):
        raise ValueError(f'Cboe returned no VIX history ({text.strip()[:60]!r})')
    frame = pd.read_csv(io.StringIO(text))
    frame['DATE'] = pd.to_datetime(frame['DATE'], format='%m/%d/%Y')
    series = frame.set_index('DATE')['CLOSE'].astype(float)
    if series.index.has_duplicates or not series.index.is_monotonic_increasing:
        raise ValueError('Cboe VIX history is not one row per date in order')
    if series.empty or not series.map(math.isfinite).all() or (series <= 0).any():
        raise ValueError('Cboe VIX history has invalid closes')
    return series


def keep_sessions(series: pd.Series):
    """Drop rows dated on non-NYSE days (Cboe lists e.g. Thanksgiving) and report them."""
    sessions = nyse_sessions(series.index[0], series.index[-1])
    extra = series.index.difference(sessions)
    return series.drop(extra), [d.date().isoformat() for d in extra]


def fetch_cboe() -> pd.Series:
    request = Request(CBOE_URL, headers={'User-Agent': 'us-etf-dashboard'})
    with urlopen(request, timeout=30) as response:
        return parse_cboe(response.read().decode('utf-8', 'replace'))


def fetch_yahoo(ticker: str, start: str) -> pd.Series:
    raw = yf.Ticker(ticker).history(start=start, interval='1d', auto_adjust=False, actions=False)
    if raw.empty:
        raise ValueError(f'{ticker}: empty Yahoo history')
    index = pd.DatetimeIndex(raw.index)
    if index.tz is not None:
        index = index.tz_localize(None)
    series = pd.Series(raw['Close'].astype(float).to_numpy(), index=index.normalize())
    return series[~series.index.duplicated(keep='last')].dropna()


def value_on(series: pd.Series | None, day: pd.Timestamp):
    if series is None or day not in series.index:
        return None
    value = float(series.loc[day])
    return round(value, 2) if math.isfinite(value) else None


def cross_check(cboe, yahoo, spx, session: pd.Timestamp) -> dict:
    vc, vy, sp = value_on(cboe, session), value_on(yahoo, session), value_on(spx, session)
    reasons = []
    for name, value in (('cboe_missing', vc), ('yahoo_missing', vy), ('spx_missing', sp)):
        if value is None:
            reasons.append(name)
    diff = round(abs(vc - vy), 2) if vc is not None and vy is not None else None
    if diff is not None and diff > TOLERANCE:
        reasons.append('vix_mismatch')
    return dict(session=session.date().isoformat(), vix_cboe=vc, vix_yahoo=vy, spx=sp,
                diff=diff, check='ok' if not reasons else 'halt', halt_reasons=reasons)


def backtest(vix: pd.Series, spx: pd.Series) -> dict | None:
    """Replay the rules on closes since 1990, filling at the next session's SPX close.

    The next-session fill reflects a manual order placed after the signal; the
    price index excludes dividends, matching how the rule is usually quoted.
    """
    frame = pd.concat({'vix': vix, 'spx': spx}, axis=1, join='inner').dropna()
    if len(frame) < 2:
        return None
    dates, v, s = frame.index, frame['vix'].to_numpy(), frame['spx'].to_numpy()
    trades, state, trade = [], 'OUT', None
    invested = [False] * len(frame)
    for i in range(len(frame)):
        if state == 'OUT' and v[i] > BUY_ABOVE:
            state = 'IN'
            trade = dict(signal_date=dates[i], signal_vix=round(float(v[i]), 2),
                         entry_i=i + 1 if i + 1 < len(frame) else None)
            trades.append(trade)
        elif state == 'IN' and v[i] < SELL_BELOW:
            state = 'OUT'
            trade.update(exit_signal_date=dates[i], exit_i=i + 1 if i + 1 < len(frame) else None)
    rows = []
    for t in trades:
        entry_i, exit_i = t.get('entry_i'), t.get('exit_i')
        row = dict(signal_date=t['signal_date'].date().isoformat(), signal_vix=t['signal_vix'],
                   entry_date=None, entry_spx=None, exit_signal_date=None, exit_date=None,
                   exit_spx=None, ret=None, max_dd=None, days=None, open=True)
        if 'exit_signal_date' in t:
            row['exit_signal_date'] = t['exit_signal_date'].date().isoformat()
        if entry_i is not None:
            end = exit_i if exit_i is not None else len(frame) - 1
            # Bought at the entry close: returns count from the following session.
            invested[entry_i + 1:end + 1] = [True] * (end - entry_i)
            path = s[entry_i:end + 1]
            row.update(entry_date=dates[entry_i].date().isoformat(), entry_spx=round(float(s[entry_i]), 2),
                       ret=round(float(path[-1] / path[0] - 1), 4),
                       max_dd=round(float((path / pd.Series(path).cummax().to_numpy()).min() - 1), 4),
                       days=int((dates[end] - dates[entry_i]).days))
            if exit_i is not None:
                row.update(exit_date=dates[exit_i].date().isoformat(), exit_spx=round(float(s[exit_i]), 2),
                           open=False)
        rows.append(row)
    returns = pd.Series(s, index=dates).pct_change().fillna(0)
    held = pd.Series(invested, index=dates).astype(float)
    years = (dates[-1] - dates[0]).days / 365.25
    strategy = float((1 + returns * held).prod())
    cagr = (lambda growth: round(growth ** (1 / years) - 1, 4)) if years > 0 else (lambda growth: None)
    closed = [r for r in rows if not r['open']]
    return dict(
        start=dates[0].date().isoformat(), end=dates[-1].date().isoformat(), fill='next_session_close',
        trades=rows, closed=len(closed), wins=sum(r['ret'] > 0 for r in closed),
        mean_ret=round(sum(r['ret'] for r in closed) / len(closed), 4) if closed else None,
        worst_dd=min((r['max_dd'] for r in rows if r['max_dd'] is not None), default=None),
        time_in_market=round(float(held.mean()), 4),
        cagr_strategy=cagr(strategy), cagr_buy_hold=cagr(float(s[-1] / s[0])))


def build(cboe_raw: pd.Series, yahoo_vix: pd.Series, spx: pd.Series, session: pd.Timestamp) -> dict:
    cboe, non_sessions = keep_sessions(cboe_raw)
    check = cross_check(cboe, yahoo_vix, spx, session)
    recent = cboe.index[cboe.index <= session][-CHART_SESSIONS:]
    chart = [[d.date().isoformat(), round(float(cboe.loc[d]), 2), value_on(spx, d)] for d in recent]
    return dict(**check, latest_cboe_date=cboe.index[-1].date().isoformat(),
                non_session_rows=[d for d in non_sessions if d >= recent[0].date().isoformat()],
                rules=dict(buy_above=BUY_ABOVE, sell_below=SELL_BELOW, tolerance=TOLERANCE,
                           stress_drawdown=STRESS_DRAWDOWN),
                sources=dict(vix_official='Cboe VIX_History.csv', vix_check='Yahoo Finance ^VIX',
                             spx='Yahoo Finance ^GSPC (price index)'),
                chart=chart, backtest=backtest(cboe, spx))


def validate(payload: dict) -> dict:
    if payload.get('check') not in ('ok', 'halt') or not payload.get('session'):
        raise ValueError('Invalid VIX payload')
    if payload['check'] == 'ok' and (payload['diff'] is None or payload['diff'] > TOLERANCE):
        raise ValueError('VIX payload marked ok without an agreeing cross-check')
    if not isinstance(payload.get('chart'), list) or not payload['chart']:
        raise ValueError('VIX payload has no chart history')
    return payload


def refresh(now=None):
    path = ROOT / 'dist/vix.json'
    now = now or datetime.now(timezone.utc)
    previous = json.loads(path.read_text()) if path.exists() else {}
    try:
        with urlopen(Request(DEPLOYED_URL, headers={'Cache-Control': 'no-cache'}), timeout=20) as response:
            deployed = validate(json.load(response))
        if deployed['session'] >= previous.get('session', ''):
            previous = deployed
    except Exception:
        pass
    try:
        session = completed_sessions(now)[-1]
        payload = validate(build(fetch_cboe(), fetch_yahoo('^VIX', START), fetch_yahoo('^GSPC', START), session))
        if payload['session'] < previous.get('session', '') or (
                payload['session'] == previous.get('session') and payload['check'] == 'halt'
                and previous.get('check') == 'ok'):
            raise ValueError('VIX data would regress')
        same = payload['session'] == previous.get('session')
        repeat = previous.get('halt_runs', 0) if same and previous.get('check') == 'halt' else 0
        payload.update(fetch_status='ok', fetch_error=None, fetched_at=now.isoformat(),
                       notified=previous.get('notified', []),
                       halt_runs=repeat + 1 if payload['check'] == 'halt' else 0)
    except Exception as exc:
        if not previous:
            print(f'VIX refresh failed with no previous file: {type(exc).__name__}: {exc}')
            return
        payload = previous
        payload.update(fetch_status='failed', fetch_error=type(exc).__name__)
        print(f'VIX refresh failed; retaining dated file: {type(exc).__name__}: {exc}')
    payload['checked_at'] = now.isoformat()
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(payload, ensure_ascii=False, allow_nan=False, indent=1))
    temporary.replace(path)
    print(f"VIX {payload['session']}: Cboe {payload['vix_cboe']} / Yahoo {payload['vix_yahoo']} "
          f"/ SPX {payload['spx']} -> {payload['check']} {payload['halt_reasons']}")


if __name__ == '__main__':
    refresh()

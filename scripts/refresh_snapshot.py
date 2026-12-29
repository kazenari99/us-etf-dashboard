"""Refresh a complete, single-source US ETF snapshot before Pages publication."""
from __future__ import annotations

import hashlib
import json
import os
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import pandas_market_calendars as mcal
import yfinance as yf

from momentum import CANARY, CASH, LONG_BARS, UNIVERSE, m13612w, metrics, rotation
from sources import FETCHERS, SOURCES

ROOT = Path(__file__).resolve().parents[1]
YAHOO = {'source': 'Yahoo Finance', 'transport': 'yfinance',
         'adjustment': 'Yahoo dividend and split adjusted OHLC (auto_adjust=True)'}
# Extra rounds, in seconds, when the only problem is Yahoo not having the newest bar yet.
PENDING_WAITS = (90, 180)
MIN_SESSIONS = LONG_BARS + 1  # one spare so the newest bar can be pending


# Yahoo's evening open for the newest bar is often a hair outside its own high-low range
# (0.28% at most in December 2026). The model never reads the open.
OPEN_TOLERANCE = 0.005


class LatestBarPending(ValueError):
    """Every earlier session is valid; only the newest daily bar is not available yet."""


class SnapshotPending(RuntimeError):
    """The newest session is not published upstream yet; keep the deployed snapshot."""

TICKERS = {ticker for tickers in UNIVERSE.values() for ticker in tickers.split()}


def completed_sessions(now=None):
    now = pd.Timestamp(now or datetime.now(timezone.utc))
    if now.tzinfo is None:
        raise ValueError('A timezone-aware clock is required')
    calendar = mcal.get_calendar('NYSE')
    schedule = calendar.schedule(start_date=(now - pd.Timedelta(days=480)).date(),
                                 end_date=now.date())
    # Allow final daily bars to settle; calendar handles holidays, DST and early closes.
    closed = schedule.loc[schedule.market_close + pd.Timedelta(minutes=60) <= now]
    if closed.empty:
        raise ValueError('No completed US trading session')
    cutoff = closed.index[-1]
    # ~275 sessions: a full year for 12-1 momentum plus the 120-day model window.
    sessions = closed.index[closed.index >= cutoff - pd.Timedelta(days=400)]
    return pd.DatetimeIndex(sessions).tz_localize(None)


def normalize(raw, sessions, ticker):
    if raw.empty:
        raise ValueError(f'{ticker}: empty history')
    frame = raw.rename(columns=str.lower).copy()
    index = pd.DatetimeIndex(frame.index)
    if index.tz is not None:
        index = index.tz_convert('America/New_York').tz_localize(None)
    frame.index = index.normalize()
    frame = frame.loc[(frame.index >= sessions[0]) & (frame.index <= sessions[-1])]
    if frame.index.has_duplicates:
        raise ValueError(f'{ticker}: duplicate sessions')
    frame = frame.sort_index()
    # Never shrink the universe, splice cached vintages, or score mismatched windows.
    fields = ['open', 'high', 'low', 'close', 'volume']
    if len(sessions) >= MIN_SESSIONS and frame.index.equals(sessions[:-1]):
        raise LatestBarPending(f'{ticker}: {sessions[-1].date()} bar not published yet')
    if len(sessions) < MIN_SESSIONS or not frame.index.equals(sessions):
        raise ValueError(f'{ticker}: incomplete or misaligned sessions')
    frame = frame[fields].astype(float)
    last = frame.iloc[-1][['open', 'high', 'low', 'close']].to_numpy()
    if not np.isfinite(last).any() and np.isfinite(frame.iloc[:-1].to_numpy()).all():
        # Yahoo lists the new session before its OHLC values are filled in.
        raise LatestBarPending(f'{ticker}: {sessions[-1].date()} bar not published yet')
    invalid = ~np.isfinite(frame.to_numpy())
    if invalid.any():
        details = [f'{frame.index[row].date()} {fields[col]}={frame.iat[row, col]}'
                   for row, col in zip(*np.where(invalid), strict=True)]
        raise ValueError(f'{ticker}: non-finite OHLCV ({int(invalid.sum())} cells): '
                         + '; '.join(details[:12]))
    if (frame[['open', 'high', 'low', 'close']] <= 0).any().any() or (frame.volume <= 0).any():
        raise ValueError(f'{ticker}: nonpositive price or volume')
    bad = ((frame.high < frame[['open', 'close', 'low']].max(axis=1) - 1e-7) |
           (frame.low > frame[['open', 'close', 'high']].min(axis=1) + 1e-7))
    newest = frame.iloc[-1]
    if (bad.iloc[-1] and newest.low - 1e-7 <= newest.close <= newest.high + 1e-7
            and newest.low * (1 - OPEN_TOLERANCE) <= newest.open <= newest.high * (1 + OPEN_TOLERANCE)):
        print(f'{ticker}: {sessions[-1].date()} open {newest.open:.4f} is slightly outside '
              f'{newest.low:.4f}-{newest.high:.4f}; accepted, the open is not used')
        bad.iloc[-1] = False
    if bad.any():
        detail = '; '.join(f'{day.date()} O={row.open:.4f} H={row.high:.4f} L={row.low:.4f} C={row.close:.4f}'
                           for day, row in frame.loc[bad].iloc[:12].iterrows())
        if not bad.iloc[:-1].any():
            # Yahoo's first print of the newest bar is sometimes self-contradictory and is
            # corrected within hours: defer like an unpublished bar instead of failing.
            raise LatestBarPending(f'{ticker}: {sessions[-1].date()} bar not settled '
                                   f'(invalid OHLC bounds: {detail})')
        raise ValueError(f'{ticker}: invalid OHLC bounds ({int(bad.sum())} sessions): {detail}')
    frame.insert(0, 'time_key', frame.index)
    return frame.reset_index(drop=True)


def fetch_all(sessions, waits=None, sleep=None, fetch=None):
    yf.set_tz_cache_location(str(ROOT / '.cache' / 'yfinance'))
    fetch = fetch or fetch_history
    sleep = sleep or time.sleep
    frames, failures, pending_bar = {}, {}, set()
    delays = [0, 10, 20]
    extra = list(PENDING_WAITS if waits is None else waits)
    attempt = 0
    while attempt < len(delays) or (extra and failures and set(failures) <= pending_bar):
        if attempt >= len(delays):
            delays.append(extra.pop(0))
            print(f'Only the {sessions[-1].date()} bar is missing for {len(failures)} ETFs; '
                  f'waiting {delays[attempt]}s for Yahoo', flush=True)
        pending = sorted(TICKERS - frames.keys())
        if not pending:
            break
        if delays[attempt]:
            sleep(delays[attempt])
        attempt += 1
        for ticker in pending:
            try:
                frames[ticker] = normalize(fetch(ticker, sessions), sessions, ticker)
                failures.pop(ticker, None)
                pending_bar.discard(ticker)
                print(f'{ticker}: {len(frames[ticker])} sessions', flush=True)
            except Exception as exc:
                failures[ticker] = f'{type(exc).__name__}: {exc}'
                if isinstance(exc, LatestBarPending):
                    pending_bar.add(ticker)
                else:
                    pending_bar.discard(ticker)
                print(f'{ticker}: attempt {attempt} failed: {exc}', flush=True)
            sleep(0.4)
    if failures and set(failures) <= pending_bar:
        raise SnapshotPending(f'Yahoo has not published the {sessions[-1].date()} bar for '
                              f'{len(failures)} ETFs: {", ".join(sorted(failures))}')
    if failures:
        raise RuntimeError(f'Incomplete universe; keeping deployed snapshot: {failures}')
    return frames


def fetch_history(ticker, sessions):
    return yf.Ticker(ticker).history(
        start=sessions[0].date().isoformat(),
        end=(sessions[-1].date() + timedelta(days=1)).isoformat(),
        interval='1d', auto_adjust=True, back_adjust=False,
        actions=False, repair=False, timeout=20, raise_errors=True)


HISTORY_SESSIONS = 20


def score_history(frames, sessions, n=HISTORY_SESSIONS):
    """Score and rank of every ETF on each of the last n sessions, oldest first.

    Recomputed from the same validated bars, so history needs no stored snapshots
    and always uses the current model and universe.
    """
    dates, tickers = [], {t: {'score': [], 'rank': []} for t in sorted(frames)}
    for k in range(n - 1, -1, -1):
        sub = {t: f.iloc[:len(f) - k].reset_index(drop=True) for t, f in frames.items()}
        result = metrics(sub).set_index('ticker')
        rank = result['score'].rank(ascending=False, method='min')
        dates.append(sessions[len(sessions) - 1 - k].date().isoformat())
        for t, series in tickers.items():
            score = float(result.at[t, 'score'])
            if not np.isfinite(score):
                raise ValueError(f'{t}: non-finite historical score on {dates[-1]}')
            series['score'].append(round(score, 2))
            series['rank'].append(int(rank[t]))
    return {'asof': dates[-1], 'sessions': dates, 'tickers': tickers}


PEER_CORR = 0.90       # daily-return correlation that marks two ETFs as near-duplicates
PEER_WINDOW = 120      # sessions of daily returns used for correlation
ROT_TAIL = (20, 15, 10, 5, 0)   # sessions back for the weekly rotation trail, oldest first


def market_context(frames):
    """Market regime (SPY vs its 200-day average, breadth) and highly correlated peers."""
    close = pd.DataFrame({t: f['close'].astype(float).to_numpy() for t, f in frames.items()})
    sma200 = close.rolling(200).mean().iloc[-1]
    sma50 = close.rolling(50).mean().iloc[-1]
    last = close.iloc[-1]
    regime = {
        'spy_vs_sma200': round(float(last['SPY'] / sma200['SPY'] - 1), 4),
        'above_sma200': int((last > sma200).sum()),
        'above_sma50': int((last > sma50).sum()),
        'total': int(len(last)),
    }
    fast = {t: m13612w(close[t]) for t in close}
    hurdle = fast.get(CASH, 0.0)
    regime['beats_cash'] = int(sum(v > hurdle for t, v in fast.items() if t != CASH and np.isfinite(v)))
    canary = {t: round(float(fast[t]), 4) for t in CANARY if t in fast and np.isfinite(fast[t])}
    if len(canary) == len(CANARY):
        regime['canary'] = {**canary, 'bad': int(sum(v < 0 for v in canary.values()))}
    rotation_tails = {}
    for t in sorted(frames):
        if t == 'SPY':
            continue
        x, y = rotation(close[t], close['SPY'])
        points = [[round(float(x.iloc[-1 - k]), 2), round(float(y.iloc[-1 - k]), 2)] for k in ROT_TAIL]
        if all(np.isfinite(v) for point in points for v in point):
            rotation_tails[t] = points
    corr = close.pct_change().iloc[-PEER_WINDOW:].corr()
    peers = {}
    for t in sorted(frames):
        row = corr[t].drop(t)
        top = row[row >= PEER_CORR].sort_values(ascending=False).head(3)
        if len(top):
            peers[t] = [[p, round(float(c), 2)] for p, c in top.items()]
    return {'regime': regime, 'peers': peers, 'rotation': rotation_tails}


def publish_snapshot(frames, sessions, source=None):
    if set(frames) != TICKERS:
        raise ValueError(f'All {len(TICKERS)} ETFs, including SPY, are required')
    result = metrics(frames)
    if not np.isfinite(result.select_dtypes(include='number').to_numpy()).all():
        raise ValueError('Non-finite model results')
    history = json.dumps({**score_history(frames, sessions), **market_context(frames)},
                         separators=(',', ':')) + '\n'
    now = datetime.now(timezone.utc)
    data = result.to_csv(index=False).encode()
    metadata = {
        **(source or YAHOO),
        'asof': sessions[-1].date().isoformat(), 'generated_at': now.isoformat(),
        'count': len(result), 'expected_count': len(TICKERS),
        'universe': sorted(TICKERS),
        'sha256': hashlib.sha256(data).hexdigest(),
        'benchmark': 'SPY', 'model': 'Hermes 20/60/120 v1',
    }
    archive = ROOT / 'archive' / now.strftime('%Y-%m-%d/%H%M%S')
    archive.mkdir(parents=True)
    encoded = json.dumps(metadata, ensure_ascii=False, indent=2) + '\n'
    (archive / 'etf_momentum_latest.csv').write_bytes(data)
    (archive / 'snapshot_meta.json').write_text(encoded)
    pd.concat(frames, names=['ticker']).to_csv(archive / 'adjusted_daily_bars.csv.gz', compression='gzip')
    # Only write public results after the entire fetch and scoring succeeds.
    (ROOT / 'dist/etf_momentum_latest.csv').write_bytes(data)
    (ROOT / 'dist/snapshot_meta.json').write_text(encoded)
    (ROOT / 'dist/etf_history.json').write_text(history)
    print(f'{len(result)}/{len(TICKERS)} ETFs; market date {metadata["asof"]}; {metadata["source"]}')


def main():
    sessions = completed_sessions()
    print(f'Target completed session: {sessions[-1].date()}', flush=True)
    source = None
    try:
        try:
            frames = fetch_all(sessions)
        except SnapshotPending:
            raise
        except RuntimeError as exc:
            fallback = os.environ.get('FALLBACK_SOURCE', '').strip().lower()
            if fallback not in FETCHERS:
                raise
            # Whole-universe fallback only; sources are never mixed in one snapshot.
            print(f'::warning title=Yahoo failed; trying {fallback}::{str(exc)[:300]}', flush=True)
            frames = fetch_all(sessions, fetch=FETCHERS[fallback])
            source = SOURCES[fallback]
    except SnapshotPending as exc:
        # Not a failure: the deployed snapshot stays, and the next scheduled run retries.
        print(f'::warning title=ETF refresh deferred::{exc}. Keeping the published snapshot.')
        summary = os.environ.get('GITHUB_STEP_SUMMARY')
        if summary:
            with open(summary, 'a') as out:
                out.write(f'### ETF refresh deferred\n\n{exc}.\n\n'
                          'The published snapshot was kept; the next scheduled run will retry.\n')
        return
    publish_snapshot(frames, sessions, source)
    output = os.environ.get('GITHUB_OUTPUT')
    if output:
        with open(output, 'a') as out:
            out.write(f'published=true\nasof={sessions[-1].date()}\n')


if __name__ == '__main__':
    main()

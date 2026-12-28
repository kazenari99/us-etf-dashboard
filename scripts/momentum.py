"""Original Hermes ETF scoring model, isolated from the OpenD transport."""
import math
import numpy as np
import pandas as pd

SKIP = 21          # 12-1 momentum skips the most recent month
LONG_BARS = 253    # closes needed for 12-1 momentum
ROT_BASE = 50      # rotation x: relative strength vs SPY against its own 50-session mean
ROT_STEP = 10      # rotation y: change of x over the last 10 sessions
CASH = "BIL"       # absolute-momentum hurdle
CANARY = ("EEM", "AGG")  # Keller DAA canaries: emerging-market stocks and US bonds

UNIVERSE = {
    "Broad": "SPY QQQ DIA IWM MDY RSP",
    "Sector": "XLK XLC XLY XLI XLF XLE XLB XLP XLV XLRE XLU",
    "Industry": "SMH IGV CIBR SKYY FDN IBB XBI IHI KRE ITA XRT IYT JETS ITB XOP OIH XME",
    "Thematic": "ARKK BOTZ",
    "Resources": "GDX GDXJ COPX URA TAN ICLN",
    "Commodity": "GLD SLV CPER DBC DBA USO UNG IBIT UUP",
    "Factor": "MTUM QUAL USMV VLUE VUG VTV SCHD IWO IWN",
    "Bond": "BIL SHY IEF TLT AGG TIP LQD HYG EMB",
    "International": "EFA EEM VGK EWJ EWG EWY EWT INDA MCHI KWEB EWZ",
}


def atr14(frame: pd.DataFrame) -> pd.Series:
    prev = frame["close"].shift(1)
    tr = pd.concat(
        [frame["high"] - frame["low"], (frame["high"] - prev).abs(), (frame["low"] - prev).abs()],
        axis=1,
    ).max(axis=1)
    return tr.rolling(14).mean()


def m13612w(close: pd.Series) -> float:
    """Keller's fast momentum: (12*r1m + 4*r3m + 2*r6m + r12m) / 4, months = 21 sessions.

    Weights each month of the past year equally in return terms but reacts faster than
    12-month momentum. NaN without a full year of closes.
    """
    if len(close) < LONG_BARS:
        return np.nan
    last = float(close.iloc[-1])
    r = {m: last / float(close.iloc[-1 - 21 * m]) - 1 for m in (1, 3, 6, 12)}
    return (12 * r[1] + 4 * r[3] + 2 * r[6] + r[12]) / 4


def rotation(close: pd.Series, benchmark: pd.Series) -> tuple[pd.Series, pd.Series]:
    """Relative rotation coordinates against the benchmark, both in percent.

    x: how far the price ratio to the benchmark sits above (+) or below (-) its own
       50-session average, i.e. whether the ETF is in a relative uptrend.
    y: how much x changed over the last 10 sessions, i.e. whether that relative trend
       is gaining (+) or losing (-) strength. Our own definition, not the proprietary
       JdK RS-Ratio/RS-Momentum.
    Series are aligned by position from the most recent close.
    """
    n = min(len(close), len(benchmark))
    ratio = pd.Series(close.to_numpy(float)[-n:] / benchmark.to_numpy(float)[-n:])
    x = 100 * (ratio / ratio.rolling(ROT_BASE).mean() - 1)
    return x, x - x.shift(ROT_STEP)


def quadrant(x: float, y: float) -> str:
    if not (np.isfinite(x) and np.isfinite(y)):
        return ""
    if x >= 0:
        return "Leading" if y >= 0 else "Weakening"
    return "Improving" if y >= 0 else "Lagging"


def metrics(frames: dict[str, pd.DataFrame]) -> pd.DataFrame:
    spy = frames["SPY"]
    spy_r = {n: spy["close"].iloc[-1] / spy["close"].iloc[-1 - n] - 1 for n in (20, 60, 120)}
    rows = []
    group_lookup = {
        ticker: group for group, tickers in UNIVERSE.items() for ticker in tickers.split()
    }
    for ticker, frame in frames.items():
        close = frame["close"].astype(float)
        high = frame["high"].astype(float)
        low = frame["low"].astype(float)
        volume = frame["volume"].astype(float)
        atr = float(atr14(frame).iloc[-1])
        last = float(close.iloc[-1])
        r = {n: last / float(close.iloc[-1 - n]) - 1 for n in (20, 60, 120)}
        ema20 = float(close.ewm(span=20, adjust=False).mean().iloc[-1])
        sma50 = float(close.rolling(50).mean().iloc[-1])
        sma120 = float(close.rolling(120).mean().iloc[-1])
        high20_prev = float(high.iloc[-21:-1].max())
        high120 = float(high.iloc[-120:].max())
        low10 = float(low.iloc[-10:].min())
        vol20 = float(close.pct_change().iloc[-20:].std() * math.sqrt(252))
        adtv20 = float((close * volume).iloc[-20:].mean())
        dist_ema_atr = (last - ema20) / atr if atr else np.nan
        stop = min(ema20, low10) - 0.5 * atr
        daily = close.pct_change()
        # Return per unit of realised volatility over the same horizon (backtest: risk-adjusted ranks).
        ra = {}
        for n in (20, 60, 120):
            sd = float(daily.iloc[-n:].std())
            ra[n] = r[n] / (sd * math.sqrt(n)) if sd > 0 else 0.0
        mom12_1 = (float(close.iloc[-1 - SKIP]) / float(close.iloc[-LONG_BARS]) - 1
                   if len(close) >= LONG_BARS else np.nan)
        rot_x, rot_y = rotation(close, spy["close"])
        rx, ry = float(rot_x.iloc[-1]), float(rot_y.iloc[-1])
        rows.append(
            {
                "ticker": ticker,
                "group": group_lookup[ticker],
                "date": frame["time_key"].iloc[-1].date().isoformat(),
                "close": last,
                "r20": r[20],
                "r60": r[60],
                "r120": r[120],
                "rs20": r[20] - spy_r[20],
                "rs60": r[60] - spy_r[60],
                "rs120": r[120] - spy_r[120],
                "ema20": ema20,
                "sma50": sma50,
                "sma120": sma120,
                "atr14": atr,
                "atr_pct": atr / last,
                "vol20_ann": vol20,
                "dist_ema_atr": dist_ema_atr,
                "from_high120": last / high120 - 1,
                "high20_prev": high20_prev,
                "breakout_trigger": high20_prev + 0.1 * atr,
                "pullback_low": ema20 - 0.5 * atr,
                "pullback_high": ema20 + 0.5 * atr,
                "stop_ref": stop,
                "stop_pct": stop / last - 1,
                "adtv20": adtv20,
                "trend_aligned": last > ema20 > sma50 > sma120,
                "mom12_1": mom12_1,
                "ra20": ra[20],
                "ra60": ra[60],
                "ra120": ra[120],
                "m13612w": m13612w(close),
                "rot_x": rx,
                "rot_y": ry,
                "rot_quadrant": "Benchmark" if ticker == "SPY" else quadrant(rx, ry),
            }
        )
    result = pd.DataFrame(rows)
    # Absolute momentum (dual momentum): beating T-bills, or zero when BIL is absent.
    hurdle = result.loc[result["ticker"] == CASH, "m13612w"]
    hurdle = float(hurdle.iloc[0]) if len(hurdle) and np.isfinite(hurdle.iloc[0]) else 0.0
    result["beats_cash"] = result["m13612w"] > hurdle
    for n, weight in ((20, 0.30), (60, 0.40), (120, 0.30)):
        result[f"rank{n}"] = result[f"r{n}"].rank(pct=True)
        result[f"w{n}"] = weight * result[f"rank{n}"]
    result["score"] = 100 * (result["w20"] + result["w60"] + result["w120"])
    result["score"] += np.where(result["trend_aligned"], 5, 0)
    result["score"] += np.where(result["rs60"] > 0, 3, 0)
    result["score"] -= np.where(result["dist_ema_atr"] > 2.5, 8, 0)
    # Reference only: same score built from volatility-adjusted returns; rank 1 is best.
    risk = sum(weight * result[f"ra{n}"].rank(pct=True) for n, weight in ((20, 0.30), (60, 0.40), (120, 0.30)))
    risk = 100 * risk + np.where(result["trend_aligned"], 5, 0) + np.where(result["rs60"] > 0, 3, 0)
    risk -= np.where(result["dist_ema_atr"] > 2.5, 8, 0)
    result["score_risk"] = risk
    result["rank_risk"] = result["score_risk"].rank(ascending=False, method="min")
    # Broken needs evidence: below both the 50- and 120-day average. Everything else that
    # meets no setup is only "Mixed" (e.g. above both averages but down over 60 days).
    below = (result["close"] < result["sma50"]) & (result["close"] < result["sma120"])
    result["setup"] = np.where(below, "Avoid / broken", "Mixed")
    strong = (
        (result[["r20", "r60", "r120"]] > 0).all(axis=1)
        & result["trend_aligned"]
        & (result["rs60"] > 0)
    )
    result.loc[strong & (result["dist_ema_atr"] <= 2.5), "setup"] = "Momentum"
    result.loc[strong & (result["dist_ema_atr"] > 2.5), "setup"] = "Strong / wait pullback"
    pullback = (
        (result["r60"] > 0)
        & (result["r120"] > 0)
        & (result["close"] > result["sma50"])
        & ~strong
    )
    result.loc[pullback, "setup"] = "Pullback watch"
    return result.sort_values("score", ascending=False).reset_index(drop=True)




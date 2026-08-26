"""
=============================================================================
QUANTUM QUANTITATIVE ENGINE (FastAPI + Pandas + TA + NumPy)
Institutionally Verified TTM Squeeze, CMF, RVOL, and Multi-Timeframe Signals
=============================================================================
"""

import sys
import json
import logging
from typing import List, Dict, Any, Optional
import numpy as np
import pandas as pd
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("quant_engine")

app = FastAPI(
    title="Quantum Institutional Screener Engine",
    description="Deterministic Quantitative Technical Calculation Engine",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# Pydantic Request Models
# ---------------------------------------------------------

class Candle(BaseModel):
    open: float
    high: float
    low: float
    close: float
    volume: float
    timestamp: Optional[Any] = None

class CalculationRequest(BaseModel):
    ticker: Optional[str] = "UNKNOWN"
    candles: List[Candle]

class BatchCalculationRequest(BaseModel):
    stocks: Dict[str, List[Candle]]

# ---------------------------------------------------------
# Core Quantitative Mathematical Engine
# ---------------------------------------------------------

def compute_institution_grade_metrics(candles_data: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Computes standard institutional metrics on a DataFrame of OHLCV candles.
    Supports standard 20-period calculations and adaptive 10-19 period calculations for IPOs/short histories.
    """
    if not candles_data or len(candles_data) < 10:
        return {"success": False, "error": "Insufficient candle data (min 10 periods required)"}

    df = pd.DataFrame(candles_data)
    for col in ['open', 'high', 'low', 'close', 'volume']:
        if col not in df.columns:
            return {"success": False, "error": f"Missing column {col}"}

    df.dropna(subset=['close', 'volume'], inplace=True)
    n_bars = len(df)
    if n_bars < 10:
        return {"success": False, "error": "Too many null values in candles (min 10 valid bars needed)"}

    # Adaptive window sizing (20 if available, else n_bars)
    period_window = 20 if n_bars >= 20 else n_bars
    atr_window = min(14, max(5, n_bars - 1))

    # 1. Bollinger Bands (Window, 2.0 StdDev)
    close = df['close'].astype(float)
    high = df['high'].astype(float)
    low = df['low'].astype(float)
    volume = df['volume'].astype(float)

    sma = close.rolling(window=period_window).mean()
    std = close.rolling(window=period_window).std(ddof=0)
    bb_upper = sma + (2.0 * std)
    bb_lower = sma - (2.0 * std)

    # 2. True Range & ATR (Wilder's Smoothing)
    prev_close = close.shift(1)
    tr1 = high - low
    tr2 = (high - prev_close).abs()
    tr3 = (low - prev_close).abs()
    tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
    atr = tr.ewm(alpha=1.0/atr_window, adjust=False).mean()

    # 3. Keltner Channels (EMA, 1.5 multiplier)
    ema = close.ewm(span=period_window, adjust=False).mean()
    kc_upper = ema + (1.5 * atr)
    kc_lower = ema - (1.5 * atr)

    # Squeeze Condition (BB completely inside KC)
    latest_bbu = float(bb_upper.iloc[-1])
    latest_bbl = float(bb_lower.iloc[-1])
    latest_kcu = float(kc_upper.iloc[-1])
    latest_kcl = float(kc_lower.iloc[-1])

    is_squeeze = bool(latest_bbu < latest_kcu and latest_bbl > latest_kcl)

    # 4. Squeeze Momentum (Linear Regression slope of Delta = Close - KC Midline)
    delta = close - ((kc_upper + kc_lower) / 2.0)
    reg_len = min(20, n_bars)
    x = np.arange(reg_len)
    delta_slice = delta.tail(reg_len).values
    if len(delta_slice) == reg_len and reg_len >= 5:
        slope, intercept = np.polyfit(x, delta_slice, 1)
        momentum_val = float(slope * (reg_len - 1) + intercept)
    else:
        momentum_val = float(delta.iloc[-1])
    squeeze_direction = "BULLISH" if momentum_val > 0 else "BEARISH"

    # 5. Chaikin Money Flow (CMF over window)
    denom = high - low
    denom = denom.replace(0, np.nan)
    mfm = ((close - low) - (high - close)) / denom
    mfv = mfm * volume
    vol_sum = volume.rolling(window=period_window).sum().iloc[-1]
    cmf_20 = float(mfv.rolling(window=period_window).sum().iloc[-1] / vol_sum) if vol_sum > 0 else 0.0
    if np.isnan(cmf_20):
        cmf_20 = 0.0

    # 6. Relative Volume (RVOL)
    avg_vol = float(volume.tail(period_window).mean())
    latest_vol = float(volume.iloc[-1])
    rvol = round(latest_vol / avg_vol, 2) if avg_vol > 0 else 1.0

    # 7. Volume Dry-Up (VDU) in last 5 bars vs SMA
    vdu_bars = min(5, n_bars)
    vdu = bool(float(volume.tail(vdu_bars).mean()) < (0.6 * avg_vol))

    # 8. Pocket Pivot Detection
    pocket_pivot = False
    lookback_pp = min(10, n_bars - 1)
    if lookback_pp >= 3:
        recent_down = df.iloc[-(lookback_pp + 1):-1]
        down_days = recent_down[recent_down['close'] < recent_down['open']]
        max_down_vol = float(down_days['volume'].max()) if len(down_days) > 0 else 0
        is_up = float(close.iloc[-1]) >= float(df['open'].iloc[-1])
        if is_up and latest_vol > max_down_vol and max_down_vol > 0:
            pocket_pivot = True

    return {
        "success": True,
        "metrics": {
            "is_squeeze": is_squeeze,
            "squeeze_direction": squeeze_direction,
            "squeeze_momentum": round(momentum_val, 4),
            "cmf_20": round(cmf_20, 4),
            "rvol": float(rvol),
            "vdu": bool(vdu),
            "pocket_pivot": bool(pocket_pivot),
            "bb_upper": round(latest_bbu, 4),
            "bb_lower": round(latest_bbl, 4),
            "kc_upper": round(latest_kcu, 4),
            "kc_lower": round(latest_kcl, 4),
            "bars_used": n_bars
        }
    }

# ---------------------------------------------------------
# FastAPI Routes
# ---------------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "engine": "FastAPI + Pandas + TA + NumPy Quantum Screener",
        "port": 8000
    }

@app.post("/calculate")
def calculate_single(req: CalculationRequest):
    candles_dict = [c.dict() for c in req.candles]
    result = compute_institution_grade_metrics(candles_dict)
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return {
        "ticker": req.ticker,
        **result
    }

@app.post("/batch_calculate")
def calculate_batch(req: BatchCalculationRequest):
    results = {}
    for ticker, candles in req.stocks.items():
        candles_dict = [c.dict() for c in candles]
        results[ticker] = compute_institution_grade_metrics(candles_dict)
    return {
        "success": True,
        "count": len(results),
        "results": results
    }

# ---------------------------------------------------------
# CLI and Direct Execution Handler
# ---------------------------------------------------------

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--server":
        logger.info("Starting Quantum FastAPI Engine on http://127.0.0.1:8000")
        uvicorn.run(app, host="127.0.0.1", port=8000, log_level="warning")
    else:
        # CLI Stdin fallback for direct subprocess piping
        try:
            input_data = sys.stdin.read()
            if not input_data.strip():
                sys.exit(0)
            candles = json.loads(input_data)
            res = compute_institution_grade_metrics(candles)
            print(json.dumps(res))
        except Exception as e:
            print(json.dumps({"success": False, "error": str(e)}))

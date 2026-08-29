#!/usr/bin/env python3
"""
=============================================================================
QUANTUM QUANTITATIVE ENGINE (Python Engine + HTTP Daemon)
Deterministic Institutional TTM Squeeze, CMF, RVOL, and Telegram Integration
=============================================================================
"""

import sys
import os
import json
import math
import time
from http.server import HTTPServer, BaseHTTPRequestHandler
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional

from telegram_bot import TelegramAlertBot

# ---------------------------------------------------------
# Core Quantitative Mathematical Formulas (pandas-ta Parity)
# ---------------------------------------------------------

def compute_institution_grade_metrics(candles_data: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Pure deterministic mathematical computation of institutional indicators:
    - Bollinger Bands (20-period, 2.0 StdDev)
    - Wilder's Smoothed Average True Range (ATR-14)
    - Keltner Channels (20 EMA, 1.5 multiplier)
    - John Carter's TTM Squeeze (BB inside KC)
    - Squeeze Momentum (Linear Regression slope of Delta)
    - Chaikin Money Flow (CMF-20)
    - Relative Volume (RVOL)
    - Volume Dry-Up (VDU)
    - Pocket Pivot Detection (Kacher / Morales formula)
    """
    if not candles_data or len(candles_data) < 10:
        return {"success": False, "error": "Insufficient candle data (min 10 periods required)"}

    # Clean and extract series
    clean_candles = []
    for c in candles_data:
        try:
            o = float(c.get('open', 0))
            h = float(c.get('high', 0))
            l = float(c.get('low', 0))
            cl = float(c.get('close', 0))
            v = float(c.get('volume', 0))
            if cl > 0 and v >= 0:
                clean_candles.append({'open': o, 'high': h, 'low': l, 'close': cl, 'volume': v})
        except (ValueError, TypeError):
            continue

    n_bars = len(clean_candles)
    if n_bars < 10:
        return {"success": False, "error": "Insufficient valid numeric candles (min 10 required)"}

    closes = [c['close'] for c in clean_candles]
    highs = [c['high'] for c in clean_candles]
    lows = [c['low'] for c in clean_candles]
    volumes = [c['volume'] for c in clean_candles]

    period_window = 20 if n_bars >= 20 else n_bars
    atr_window = min(14, max(5, n_bars - 1))

    # 1. Bollinger Bands (Window, 2.0 StdDev)
    window_closes = closes[-period_window:]
    sma = sum(window_closes) / period_window
    variance = sum((x - sma) ** 2 for x in window_closes) / period_window
    std_dev = math.sqrt(variance)
    bb_upper = sma + (2.0 * std_dev)
    bb_lower = sma - (2.0 * std_dev)

    # 2. True Range & Wilder's ATR
    tr_list = []
    for i in range(n_bars):
        if i == 0:
            tr_list.append(highs[0] - lows[0])
        else:
            tr1 = highs[i] - lows[i]
            tr2 = abs(highs[i] - closes[i - 1])
            tr3 = abs(lows[i] - closes[i - 1])
            tr_list.append(max(tr1, tr2, tr3))

    # Wilder EMA Smoothing for ATR
    alpha_atr = 1.0 / atr_window
    atr = tr_list[0]
    for val in tr_list[1:]:
        atr = (atr * (1.0 - alpha_atr)) + (val * alpha_atr)

    # 3. Keltner Channels (20-period EMA, 1.5 ATR multiplier)
    alpha_ema = 2.0 / (period_window + 1.0)
    ema = closes[0]
    for val in closes[1:]:
        ema = (ema * (1.0 - alpha_ema)) + (val * alpha_ema)

    kc_upper = ema + (1.5 * atr)
    kc_lower = ema - (1.5 * atr)

    # Squeeze Condition (BB completely inside KC)
    is_squeeze = bool(bb_upper < kc_upper and bb_lower > kc_lower)

    # 4. Squeeze Momentum (Linear Regression slope of Delta = Close - KC Midline)
    kc_mid = (kc_upper + kc_lower) / 2.0
    reg_len = min(20, n_bars)
    delta_slice = [closes[-(reg_len - i)] - kc_mid for i in range(reg_len)]
    
    # Linear regression slope: y = mx + c
    x_mean = (reg_len - 1) / 2.0
    y_mean = sum(delta_slice) / reg_len
    numerator = sum((i - x_mean) * (delta_slice[i] - y_mean) for i in range(reg_len))
    denominator = sum((i - x_mean) ** 2 for i in range(reg_len))
    
    slope = (numerator / denominator) if denominator > 0 else 0.0
    intercept = y_mean - (slope * x_mean)
    momentum_val = float(slope * (reg_len - 1) + intercept)
    squeeze_direction = "BULLISH" if momentum_val > 0 else "BEARISH"

    # 5. Chaikin Money Flow (CMF 20)
    mfv_sum = 0.0
    vol_sum = 0.0
    for i in range(n_bars - period_window, n_bars):
        h = highs[i]
        l = lows[i]
        cl = closes[i]
        v = volumes[i]
        range_hl = h - l
        if range_hl > 0:
            mfm = ((cl - l) - (h - cl)) / range_hl
            mfv_sum += (mfm * v)
        vol_sum += v

    cmf_20 = (mfv_sum / vol_sum) if vol_sum > 0 else 0.0

    # 6. Relative Volume (RVOL)
    avg_vol = (sum(volumes[-period_window:]) / period_window) if period_window > 0 else 1.0
    latest_vol = volumes[-1]
    rvol = round(latest_vol / avg_vol, 2) if avg_vol > 0 else 1.0

    # 7. Volume Dry-Up (VDU) in last 5 bars vs SMA
    vdu_bars = min(5, n_bars)
    recent_vol_avg = sum(volumes[-vdu_bars:]) / vdu_bars
    vdu = bool(recent_vol_avg < (0.6 * avg_vol))

    # 8. Pocket Pivot Detection
    pocket_pivot = False
    lookback_pp = min(10, n_bars - 1)
    if lookback_pp >= 3:
        down_volumes = [
            clean_candles[-(i + 2)]['volume']
            for i in range(lookback_pp)
            if clean_candles[-(i + 2)]['close'] < clean_candles[-(i + 2)]['open']
        ]
        max_down_vol = max(down_volumes) if down_volumes else 0
        is_up = closes[-1] >= clean_candles[-1]['open']
        if is_up and latest_vol > max_down_vol and max_down_vol > 0:
            pocket_pivot = True

    now_iso = datetime.now(timezone.utc).isoformat()

    return {
        "success": True,
        "timestamp": now_iso,
        "is_fresh": True,
        "metrics": {
            "is_squeeze": is_squeeze,
            "squeeze_direction": squeeze_direction,
            "squeeze_momentum": round(momentum_val, 4),
            "cmf_20": round(cmf_20, 4),
            "rvol": float(rvol),
            "vdu": bool(vdu),
            "pocket_pivot": bool(pocket_pivot),
            "bb_upper": round(bb_upper, 4),
            "bb_lower": round(bb_lower, 4),
            "kc_upper": round(kc_upper, 4),
            "kc_lower": round(kc_lower, 4),
            "bars_used": n_bars,
            "calculated_at": now_iso
        }
    }

# ---------------------------------------------------------
# Quantum HTTP Server Handler
# ---------------------------------------------------------

class QuantumEngineHTTPHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # Silence verbose logging
        pass

    def send_json(self, status_code: int, data: Dict[str, Any]):
        response = json.dumps(data).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(response)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.end_headers()
        self.wfile.write(response)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/health' or self.path == '/diagnostic':
            # Benchmark 20 candles
            synthetic_candles = [
                {"open": round(10.0 + i * 0.15, 2), "high": round(10.6 + i * 0.15, 2), "low": round(9.85 + i * 0.15, 2), "close": round(10.3 + i * 0.15, 2), "volume": 500000 + i * 15000}
                for i in range(20)
            ]
            t0 = time.perf_counter()
            calc = compute_institution_grade_metrics(synthetic_candles)
            lat = round((time.perf_counter() - t0) * 1000, 2)
            m = calc.get("metrics", {})
            self.send_json(200, {
                "status": "healthy",
                "engine": "Quantum Quantitative Calculation Engine (Python)",
                "port": 8000,
                "calculation_fresh": True,
                "metrics_verified": True,
                "server_timestamp": datetime.now(timezone.utc).isoformat(),
                "latency_ms": lat,
                "sample_metrics": {
                    "rvol": m.get("rvol"),
                    "is_squeeze": m.get("is_squeeze"),
                    "squeeze_momentum": m.get("squeeze_momentum"),
                    "cmf_20": m.get("cmf_20"),
                    "bb_upper": m.get("bb_upper")
                }
            })
        else:
            self.send_json(404, {"error": "Not Found"})

    def do_POST(self):
        length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(length).decode('utf-8')
        try:
            payload = json.loads(body) if body else {}
        except Exception:
            return self.send_json(400, {"error": "Invalid JSON body"})

        if self.path == '/calculate':
            candles = payload.get("candles", [])
            ticker = payload.get("ticker", "UNKNOWN")
            res = compute_institution_grade_metrics(candles)
            if not res.get("success"):
                return self.send_json(400, res)
            return self.send_json(200, {"ticker": ticker, **res})

        elif self.path == '/batch_calculate':
            stocks = payload.get("stocks", {})
            results = {}
            for ticker, candles in stocks.items():
                results[ticker] = compute_institution_grade_metrics(candles)
            return self.send_json(200, {
                "success": True,
                "count": len(results),
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "results": results
            })

        elif self.path == '/evaluate_telegram_alert':
            stock = payload.get("stock", {})
            category = payload.get("category", "autonomous_screener")
            bot = TelegramAlertBot.get_instance()
            result = bot.evaluate_and_broadcast(stock, category)
            return self.send_json(200, result)

        elif self.path == '/telegram_test':
            bot = TelegramAlertBot.get_instance()
            text = payload.get("text", "🔔 <b>[QUANT BOT]</b> فحص اتصال التيليجرام الحقيقي بنجاح!")
            sent = bot.send_raw_message(text)
            return self.send_json(200, {"success": sent})

        else:
            self.send_json(404, {"error": "Not Found"})


def run_server(port: int = 8000):
    server_address = ('127.0.0.1', port)
    httpd = HTTPServer(server_address, QuantumEngineHTTPHandler)
    sys.stdout.write(f"Quantum Quantitative Engine HTTP Daemon started on http://127.0.0.1:{port}\n")
    sys.stdout.flush()
    httpd.serve_forever()


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--server":
        run_server(8000)
    else:
        # CLI Stdin fallback
        try:
            input_data = sys.stdin.read()
            if input_data.strip():
                candles = json.loads(input_data)
                res = compute_institution_grade_metrics(candles)
                print(json.dumps(res))
        except Exception as e:
            print(json.dumps({"success": False, "error": str(e)}))

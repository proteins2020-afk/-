#!/usr/bin/env python3
"""
=============================================================================
QUANTUM TELEGRAM ALERT BROADCASTER (Python Engine)
Direct Quantitative Validation, 4-Hour Cooldown, Anti-Spam Gate, & SEC Filter
=============================================================================
"""

import os
import sys
import json
import time
import urllib.request
import urllib.parse
from datetime import datetime, timezone
from typing import Dict, Any, Optional

STATE_FILE_PATH = os.path.join(os.getcwd(), '.telegram_alerts_state.json')

class TelegramAlertBot:
    """
    Deterministic & Institutional-Grade Telegram Broadcaster:
    - Strict 4-Hour (14,400s) Cooldown per ticker (persisted across restarts).
    - Hard Filter: Rejects any stock with changePercent > 35.0% (Dump / Climax Risk).
    - Hard Filter: Rejects sub-pennies (< $0.30) and over-priced stocks (> $15.00).
    - Hard Filter: Rejects SEC CRITICAL Dilution risks.
    - Global Rate Limiter: Enforces minimum 20s gap between messages.
    - Zero mocked data or hardcoded stock loops.
    """
    _instance = None

    def __init__(self):
        self.bot_token = os.environ.get("TELEGRAM_BOT_TOKEN", "8823923004:AAH0oOFoXx6nIW_OsVpifAJD8aP9CLiq-lU")
        self.chat_id = os.environ.get("TELEGRAM_CHAT_ID", "564255794")
        self.cooldown_period_sec = 4 * 60 * 60  # 4 Hours Cooldown
        self.min_global_gap_sec = 20           # 20 Seconds Global Rate Limit
        self.last_global_send = 0
        self.sent_history: Dict[str, Dict[str, Any]] = {}
        self.in_flight = set()
        self.load_state()

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = TelegramAlertBot()
        return cls._instance

    def load_state(self):
        try:
            if os.path.exists(STATE_FILE_PATH):
                with open(STATE_FILE_PATH, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    now = time.time()
                    for ticker, rec in data.items():
                        # Keep records within 24 hours
                        if isinstance(rec, dict) and (now - rec.get("timestamp", 0) < 86400):
                            self.sent_history[ticker.upper()] = rec
        except Exception as e:
            sys.stderr.write(f"[Telegram State Load Error]: {e}\n")

    def save_state(self):
        try:
            now = time.time()
            clean_data = {
                t: r for t, r in self.sent_history.items()
                if now - r.get("timestamp", 0) < 86400
            }
            with open(STATE_FILE_PATH, 'w', encoding='utf-8') as f:
                json.dump(clean_data, f, indent=2)
        except Exception as e:
            sys.stderr.write(f"[Telegram State Save Error]: {e}\n")

    def send_raw_message(self, text: str) -> bool:
        if not self.bot_token or not self.chat_id:
            return False

        url = f"https://api.telegram.org/bot{self.bot_token}/sendMessage"
        payload = {
            "chat_id": self.chat_id,
            "text": text,
            "parse_mode": "HTML",
            "disable_web_page_preview": True
        }

        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(
            url,
            data=data,
            headers={"Content-Type": "application/json", "User-Agent": "QuantumRadar/2.0"}
        )

        for attempt in range(3):
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    if resp.status == 200:
                        self.last_global_send = time.time()
                        return True
            except Exception as e:
                time.sleep(1 + attempt * 2)

        return False

    def evaluate_and_broadcast(self, stock: Dict[str, Any], category: str = "autonomous_screener") -> Dict[str, Any]:
        """
        Evaluates stock against strict quantitative rules and broadcasts if valid.
        """
        ticker = str(stock.get("ticker", "")).strip().upper()
        if not ticker:
            return {"success": False, "reason": "Missing ticker symbol"}

        if ticker in self.in_flight:
            return {"success": False, "reason": "Ticker alert evaluation already in-flight"}

        self.in_flight.add(ticker)
        try:
            now = time.time()

            # 1. Global Rate Limit Check
            time_since_last_global = now - self.last_global_send
            if time_since_last_global < self.min_global_gap_sec:
                wait_sec = int(self.min_global_gap_sec - time_since_last_global)
                return {"success": False, "reason": f"Throttled: Global rate limit active ({wait_sec}s remaining)"}

            # 2. Strict Quality & Score Gate
            score = float(stock.get("explosionScore", stock.get("score", 0)))
            if score < 78:
                return {"success": False, "reason": f"Failed Quality Gate (Score {score} < 78)"}

            price = float(stock.get("price", 0))
            if price < 0.30 or price > 15.00:
                return {"success": False, "reason": f"Filtered by Price Boundary (${price} not in $0.30 - $15.00)"}

            # 3. Maximum Gain Limit: Strictly Block anything above +35% (Climax Top / Dump Risk)
            change_pct = float(stock.get("changePercent", stock.get("change_percent", 0)))
            if change_pct > 35.0:
                return {"success": False, "reason": f"Blocked by Climax Top Filter (+{change_pct:.1f}% > 35% dump risk)"}

            if change_pct < 1.0:
                return {"success": False, "reason": f"Blocked: Momentum ignition unconfirmed (+{change_pct:.1f}% < 1.0%)"}

            # 4. Strict SEC Dilution Gate
            sec_tier = stock.get("secDilution", {}).get("tier", stock.get("secRiskTier", "UNKNOWN"))
            if sec_tier == "CRITICAL":
                return {"success": False, "reason": "Blocked by SEC EDGAR Dilution Gate (CRITICAL offering risk)"}

            # 5. Strict 4-Hour Cooldown Gate
            if ticker in self.sent_history:
                prev = self.sent_history[ticker]
                time_since_last = now - prev.get("timestamp", 0)
                price_gain_since = ((price - prev.get("price", price)) / prev.get("price", price)) * 100

                # Must wait 4 hours unless additional massive breakout (+15% more) occurs
                if time_since_last < self.cooldown_period_sec and price_gain_since < 15.0:
                    remaining_min = int((self.cooldown_period_sec - time_since_last) / 60)
                    return {"success": False, "reason": f"Blocked by 4-Hour Cooldown ({remaining_min}m remaining)"}

            # Construct clean Arabic signal message
            name = stock.get("name", ticker)
            rvol = stock.get("rvol", 1.0)
            vol = stock.get("volume", 0)
            float_shares = stock.get("floatShares")
            float_str = f"{(float_shares / 1_000_000):.2f}M" if float_shares else "غير متاح"

            setup = stock.get("setup", {})
            entry = setup.get("entryTrigger", price)
            stop = setup.get("stopLoss", round(price * 0.93, 2))
            t1 = setup.get("target1", round(entry * 1.25, 2))
            t2 = setup.get("target2", round(entry * 1.50, 2))
            risk = round(entry - stop, 2)
            gain_t1 = round(((t1 - entry) / entry) * 100, 1) if entry > 0 else 25.0
            gain_t2 = round(((t2 - entry) / entry) * 100, 1) if entry > 0 else 50.0

            sec_status = "🟢 آمن (خالي من عروض التخفيف S-3/S-1)" if sec_tier == "SAFE" else ("⚠️ تحذير ملفات تخفيف سابقة" if sec_tier == "WARNING" else "⚠️ فحص مستمر")

            message = f"""
🚀 <b>[رادار الصواريخ الكمية] - إشارة انفجار حقيقية مؤكدة 🎯</b>
━━━━━━━━━━━━━━━━━━━━
📌 <b>السهم:</b> <code>${ticker}</code> ({name})
💵 <b>سعر الدخول الموصى به:</b> <code>${price:.2f}</code> (صعود: +{change_pct:.2f}%)
🔥 <b>قوة الانفجار الكمي:</b> <code>{int(score)}/100</code> | <b>الحجم النسبي:</b> <code>{rvol}x</code>
📊 <b>حجم التداول الفعلي:</b> <code>{vol:,}</code> سهم
🏷️ <b>الأسهم الحرة (Float):</b> <code>{float_str}</code>
━━━━━━━━━━━━━━━━━━━━
🎯 <b>الهدف الأول (T1):</b> <code>${t1:.2f}</code> (+{gain_t1}%)
🚀 <b>الهدف الثاني (T2):</b> <code>${t2:.2f}</code> (+{gain_t2}%)
🛑 <b>وقف الخسارة الصارم:</b> <code>${stop:.2f}</code> (مخاطرة: ${risk})
🛡️ <b>تدقيق هيئة الأوراق المالية (SEC):</b> {sec_status}
━━━━━━━━━━━━━━━━━━━━
⏰ <b>التوقيت المباشر:</b> {datetime.now(timezone.utc).strftime('%H:%M:%S UTC')}
""".strip()

            sent = self.send_raw_message(message)
            if sent:
                self.sent_history[ticker] = {
                    "timestamp": now,
                    "price": price,
                    "score": score,
                    "changePercent": change_pct,
                    "category": category
                }
                self.save_state()
                return {"success": True, "reason": "Alert broadcasted successfully", "ticker": ticker}
            else:
                return {"success": False, "reason": "Telegram API delivery error"}

        finally:
            self.in_flight.discard(ticker)


# CLI Direct Execution
if __name__ == "__main__":
    bot = TelegramAlertBot.get_instance()
    if len(sys.argv) > 1 and sys.argv[1] == "--test":
        test_msg = "🔔 <b>[QUANT BOT PYTHON ENGINE]</b> فحص الربط الصارم لمحرك التلغرام بنجاح!"
        res = bot.send_raw_message(test_msg)
        print(json.dumps({"success": res}))
    elif len(sys.argv) > 1 and sys.argv[1] == "--broadcast":
        try:
            payload = json.loads(sys.stdin.read())
            res = bot.evaluate_and_broadcast(payload.get("stock", {}), payload.get("category", "manual"))
            print(json.dumps(res))
        except Exception as e:
            print(json.dumps({"success": False, "error": str(e)}))
    else:
        print(json.dumps({"status": "ready", "bot": "TelegramAlertBot"}))

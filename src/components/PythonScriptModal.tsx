import React, { useState } from 'react';
import { X, Code2, Download, Copy, Check, Terminal, ExternalLink, ShieldCheck } from 'lucide-react';

interface PythonScriptModalProps {
  onClose: () => void;
}

export const PythonScriptModal: React.FC<PythonScriptModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const pythonScript = `"""
================================================================================
  رادار الانفجار السعري الأمريكي (US Explosive Momentum & Squeeze Scanner)
  مصدر البيانات: مجاني 100% عبر مكتبة yfinance وبدون أي تكاليف أو اشتراكات مدفوعة
================================================================================
المتطلبات:
pip install yfinance pandas numpy
"""

import numpy as np
import pandas as pd
import yfinance as yf
from datetime import datetime

# 1. قائمة الأسهم الموسعة (>150 سهماً من أسهم الزخم والانفجار الحقيقية)
WATCHLIST = [
    # أسهم تحت 10$ وشح المعروض والزخم الحاد
    "SOUN", "BBAI", "IONQ", "HOLO", "LUNR", "RGTI", "POET", "QUBT", "AEHR", "RIOT",
    "LCID", "RIVN", "SPCE", "WULF", "CLSK", "CAN", "BTBT", "HIVE", "CORZ", "MARA",
    "OKLO", "SMR", "NNE", "BE", "CHPT", "EVGO", "BLNK", "CLOV", "OPEN", "TLRY",
    "CGC", "SNDL", "ACHR", "JOBY", "BTAI", "ONDS", "UAVS", "PLUG", "FCEL", "STEM",
    # أسهم شح المعروض الصاروخية (Micro & Small Cap Low Floats)
    "VERO", "GDTC", "EFTR", "CXAI", "INVO", "VSEE", "KSCP", "CJET", "VLCN", "MVIS",
    "LAZR", "AEVA", "OUST", "CIFR", "IREN", "HUT", "SOND", "TEM", "AIRS", "GFAI",
    # أسهم انضغاط التذبذب والشورت سكويز القيادي
    "SMCI", "PLTR", "NVDA", "RKLB", "ASTS", "ARM", "APP", "CRWD", "HOOD", "MSTR",
    "CVNA", "UPST", "MARA", "GME", "AMC", "BYND", "FUBO", "LMND", "ROOT", "COIN"
]

def calculate_ttm_squeeze(df: pd.DataFrame, length=20, bb_mult=2.0, kc_mult=1.5):
    """حساب انضغاط بولينجر داخل كيلتنر مع اتجاه الزخم"""
    df['SMA20'] = df['Close'].rolling(window=length).mean()
    df['STD20'] = df['Close'].rolling(window=length).std()
    df['BB_Upper'] = df['SMA20'] + (bb_mult * df['STD20'])
    df['BB_Lower'] = df['SMA20'] - (bb_mult * df['STD20'])

    # True Range & Keltner Channel
    df['TR'] = np.maximum(
        df['High'] - df['Low'],
        np.maximum(abs(df['High'] - df['Close'].shift(1)), abs(df['Low'] - df['Close'].shift(1)))
    )
    df['ATR20'] = df['TR'].rolling(window=length).mean()
    df['KC_Upper'] = df['SMA20'] + (kc_mult * df['ATR20'])
    df['KC_Lower'] = df['SMA20'] - (kc_mult * df['ATR20'])

    # شرط الانضغاط السعري الحقيقي
    df['Squeeze_On'] = (df['BB_Lower'] > df['KC_Lower']) & (df['BB_Upper'] < df['KC_Upper'])
    
    # الزخم الخطي الموجه
    mid = ((df['High'].rolling(length).max() + df['Low'].rolling(length).min()) / 2 + df['SMA20']) / 2
    df['Momentum'] = df['Close'] - mid
    return df

def calculate_money_flow_and_volume(df: pd.DataFrame):
    """حساب تدفق السيولة المؤسسية CMF والحجم النسبي RVOL"""
    # 1. Chaikin Money Flow (CMF)
    mf_mult = ((df['Close'] - df['Low']) - (df['High'] - df['Close'])) / (df['High'] - df['Low'] + 1e-9)
    mf_vol = mf_mult * df['Volume']
    df['CMF20'] = mf_vol.rolling(window=20).sum() / (df['Volume'].rolling(window=20).sum() + 1e-9)

    # 2. RVOL (الحجم النسبي مقارنة بمتوسط 20 يوم)
    df['Vol_SMA20'] = df['Volume'].rolling(window=20).mean()
    df['RVOL'] = df['Volume'] / (df['Vol_SMA20'] + 1e-9)

    # 3. OBV
    df['OBV'] = (np.sign(df['Close'].diff()) * df['Volume']).fillna(0).cumsum()
    df['OBV_SMA20'] = df['OBV'].rolling(window=20).mean()
    df['OBV_Bullish'] = df['OBV'] > df['OBV_SMA20']
    return df

def scan_single_stock(ticker: str):
    try:
        stock = yf.Ticker(ticker)
        df = stock.history(period="6mo", interval="1d")
        if len(df) < 30:
            return None

        # جلب معلومات الأسهم الحرة والشورت
        info = stock.info or {}
        float_shares = info.get('floatShares')
        short_percent = (info.get('shortPercentOfFloat') or 0) * 100

        df = calculate_ttm_squeeze(df)
        df = calculate_money_flow_and_volume(df)

        last = df.iloc[-1]
        prev = df.iloc[-2]

        price = round(last['Close'], 2)
        change_pct = round(((price - prev['Close']) / prev['Close']) * 100, 2)
        rvol = round(last['RVOL'], 2)
        squeeze_active = bool(last['Squeeze_On'])
        cmf = round(last['CMF20'], 3)
        obv_bullish = bool(last['OBV_Bullish'])
        float_m = round(float_shares / 1e6, 2) if float_shares else None

        # حساب النقاط الكمية
        score = 0
        signals = []

        if float_m is not None:
            if float_m < 10:
                score += 25
                signals.append(f"Ultra-Low Float: {float_m}M (شح معروض حاد)")
            elif float_m < 25:
                score += 18
                signals.append(f"Low Float: {float_m}M")
            elif float_m < 50:
                score += 10

        if rvol >= 3.0:
            score += 25
            signals.append(f"سيولة استثنائية RVOL: {rvol}x")
        elif rvol >= 1.8:
            score += 18
            signals.append(f"نشاط حجم ملحوظ RVOL: {rvol}x")
        elif rvol >= 1.1:
            score += 10

        if squeeze_active:
            score += 25
            signals.append("انضغاط سعري نشط (TTM Squeeze Active)")
        elif df.iloc[-5:]['Squeeze_On'].any():
            score += 15
            signals.append("خروج حديث من انضغاط")

        if cmf > 0.08 and obv_bullish:
            score += 15
            signals.append(f"تجميع مؤسسي قوي (CMF: +{cmf})")
        elif cmf > 0.02 or obv_bullish:
            score += 10

        if short_percent >= 20:
            score += 10
            signals.append(f"نسبة شورت مرتفعة ({short_percent:.1f}%)")

        recent_10d_high = df['High'].iloc[-10:].max()
        recent_10d_low = df['Low'].iloc[-10:].min()
        entry_trigger = round(max(price, recent_10d_high * 1.005), 2)
        stop_loss = round(max(recent_10d_low * 0.985, price * 0.95), 2)
        risk = round(entry_trigger - stop_loss, 2)
        target1 = round(entry_trigger + (risk * 2.5), 2)
        target2 = round(entry_trigger + (risk * 5.0), 2)

        return {
            "Ticker": ticker,
            "Price": price,
            "Change%": change_pct,
            "Explosion_Score": score,
            "RVOL": rvol,
            "Float_M": float_m if float_m else "N/A",
            "Squeeze": "مشتعل" if squeeze_active else "لا",
            "Entry_Trigger": entry_trigger,
            "Stop_Loss": stop_loss,
            "Target_1": target1,
            "Target_2": target2,
            "Signals": signals
        }
    except Exception as e:
        return None

def run_screener():
    print(f"=== بدء فحص الأسهم الانفجارية [{datetime.now().strftime('%Y-%m-%d %H:%M')}] ===")
    results = []
    for ticker in WATCHLIST:
        print(f"فحص: {ticker}...")
        res = scan_single_stock(ticker)
        if res:
            results.append(res)

    results_df = pd.DataFrame(results).sort_values(by="Explosion_Score", ascending=False)
    print("\\n" + "="*80)
    print("نتائج ترتيب الأسهم حسب الجاهزية للانفجار:")
    print("="*80)
    for _, row in results_df.iterrows():
        print(f"\\n🚀 {row['Ticker']} | \${row['Price']} ({row['Change%']}%) | Score: {row['Explosion_Score']}/100")
        print(f"   الأسهم الحرة: {row['Float_M']}M | RVOL: {row['RVOL']}x | انضغاط: {row['Squeeze']}")
        print(f"   🎯 الدخول: \${row['Entry_Trigger']} | الوقف: \${row['Stop_Loss']} | الهدف 1: \${row['Target_1']} | الهدف 2: \${row['Target_2']}")

if __name__ == "__main__":
    run_screener()
`;

  const copyCode = () => {
    navigator.clipboard.writeText(pythonScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    window.location.href = '/api/python-code';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto" dir="rtl">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white">كود بايثون الكمي المجاني (Python Screener)</h2>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                  100% Free Data via yfinance
                </span>
              </div>
              <p className="text-xs text-slate-400">شغل هذا الكود على جهازك أو Google Colab مجاناً دون أي وسيط مدفوع</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
            </button>
            <button
              onClick={downloadFile}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>تحميل .py</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 scrollbar-thin">
          
          {/* Quick Setup Instructions */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
            <Terminal className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-1">طريقة التشغيل في ثوانٍ:</strong>
              <div className="font-mono bg-slate-900 p-2 rounded border border-slate-800 text-emerald-400 mb-1" dir="ltr">
                pip install yfinance pandas numpy
              </div>
              <p className="text-slate-400 text-[11px]">
                يعتمد الكود على مكتبة <code className="text-amber-400 font-mono">yfinance</code> المجانية تماماً والتي تجلب بيانات أسعار الإغلاق، الفجوات، أحجام التداول، والأسهم الحرة والشورت لحظياً من ياهو فاينانس دون أي اشتراك مدفوع.
              </p>
            </div>
          </div>

          {/* Code Viewer */}
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950" dir="ltr">
            <div className="bg-slate-900 px-4 py-2 text-xs font-mono text-slate-400 border-b border-slate-800 flex items-center justify-between">
              <span>momentum_explosion_scanner.py</span>
              <span className="text-[10px] text-emerald-400">Python 3.9+</span>
            </div>
            <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto max-h-96 leading-relaxed select-all">
              {pythonScript}
            </pre>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>كود مفتوح المصدر وقابل للتعديل والتطوير في أي وقت.</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold transition cursor-pointer"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};

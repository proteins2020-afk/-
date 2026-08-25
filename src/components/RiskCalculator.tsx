import React, { useState } from 'react';
import { Calculator, X, ShieldCheck, ShieldAlert, AlertCircle, DollarSign, ArrowRight, Check } from 'lucide-react';

interface RiskCalculatorProps {
  onClose: () => void;
  defaultPrice?: number;
  defaultStop?: number;
  defaultTarget?: number;
  ticker?: string;
}

export const RiskCalculator: React.FC<RiskCalculatorProps> = ({
  onClose,
  defaultPrice = 10.0,
  defaultStop = 9.5,
  defaultTarget = 11.5,
  ticker = 'سهمك المختار'
}) => {
  const [accountSize, setAccountSize] = useState<number>(10000);
  const [riskPercent, setRiskPercent] = useState<number>(1.5);
  const [entryPrice, setEntryPrice] = useState<number>(defaultPrice);
  const [stopLossPrice, setStopLossPrice] = useState<number>(defaultStop);
  const [targetPrice, setTargetPrice] = useState<number>(defaultTarget);

  // Calculations
  const safeAccountSize = Math.max(1, accountSize || 10000);
  const safeRiskPercent = Math.max(0.1, riskPercent || 1.5);
  const safeEntryPrice = Math.max(0.01, entryPrice || 10.0);
  const safeStopLossPrice = Math.max(0.001, stopLossPrice || 9.5);
  const safeTargetPrice = Math.max(0.01, targetPrice || 11.5);

  const maxRiskDollars = (safeAccountSize * safeRiskPercent) / 100;
  const riskPerShare = Math.max(0.01, safeEntryPrice - safeStopLossPrice);
  const calculatedShares = Math.floor(maxRiskDollars / riskPerShare);
  const totalPositionCost = calculatedShares * safeEntryPrice;
  const positionOfAccountPct = ((totalPositionCost / safeAccountSize) * 100).toFixed(1);

  const profitPerShare = Math.max(0, safeTargetPrice - safeEntryPrice);
  const totalProjectedProfit = calculatedShares * profitPerShare;
  const actualRiskReward = riskPerShare > 0 ? (profitPerShare / riskPerShare).toFixed(2) : '0';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" dir="rtl">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">حاسبة حجم الصفقة وإدارة المخاطر الحتمية</h2>
              <p className="text-xs text-slate-400">احسب بالضبط كم سهم تشتري دون أن تعرض حسابك للانهيار</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Inputs */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Account Size */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                حجم المحفظة الإجمالي ($)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={accountSize}
                  onChange={(e) => setAccountSize(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white font-mono focus:border-amber-500 focus:outline-none"
                />
                <span className="absolute left-3 top-2.5 text-slate-500 text-sm">$</span>
              </div>
            </div>

            {/* Risk % */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                أقصى نسبة خسارة مسموحة في الصفقة (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white font-mono focus:border-amber-500 focus:outline-none"
                />
                <span className="absolute left-3 top-2.5 text-slate-500 text-sm">%</span>
              </div>
              <span className="text-[10px] text-amber-400 mt-1 block">
                القاعدة الذهبية: لا تخاطر بأكثر من 1% إلى 2% من إجمالي المحفظة في صفقة واحدة!
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Entry Price */}
            <div>
              <label className="text-xs font-bold text-amber-300 block mb-1">
                سعر الدخول المقترح ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={entryPrice}
                onChange={(e) => setEntryPrice(Number(e.target.value))}
                className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-sm text-white font-mono focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Stop Loss */}
            <div>
              <label className="text-xs font-bold text-rose-300 block mb-1">
                وقف الخسارة الصارم ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={stopLossPrice}
                onChange={(e) => setStopLossPrice(Number(e.target.value))}
                className="w-full bg-slate-950 border border-rose-500/40 rounded-xl px-3 py-2 text-sm text-white font-mono focus:border-rose-400 focus:outline-none"
              />
            </div>

            {/* Target Price */}
            <div>
              <label className="text-xs font-bold text-emerald-300 block mb-1">
                الهدف الربحي ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={targetPrice}
                onChange={(e) => setTargetPrice(Number(e.target.value))}
                className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-sm text-white font-mono focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Results Display */}
          <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              نتيجة الحساب الرياضي الدقيق للصفقة:
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {/* Shares to buy */}
              <div className="p-3 bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 rounded-xl">
                <span className="text-xs text-amber-300 block mb-1 font-bold">عدد الأسهم للشراء</span>
                <span className="text-2xl font-black text-amber-400">{calculatedShares.toLocaleString()}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">سهم فقط</span>
              </div>

              {/* Total Position */}
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                <span className="text-xs text-slate-400 block mb-1">قيمة المركز الإجمالية</span>
                <span className="text-xl font-black text-white">${totalPositionCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">({positionOfAccountPct}% من المحفظة)</span>
              </div>

              {/* Max Risk Loss */}
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl">
                <span className="text-xs text-rose-300 block mb-1">أقصى خسارة لو ضرب الوقف</span>
                <span className="text-xl font-black text-rose-400">-${maxRiskDollars.toFixed(0)}</span>
                <span className="text-[10px] text-rose-300/80 block mt-0.5">({riskPercent}% المحفظة)</span>
              </div>

              {/* Projected Profit */}
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                <span className="text-xs text-emerald-300 block mb-1">الربح المتوقع عند الهدف</span>
                <span className="text-xl font-black text-emerald-400">+${totalProjectedProfit.toFixed(0)}</span>
                <span className="text-[10px] text-emerald-300/80 block mt-0.5">نسبة R:R = 1:{actualRiskReward}</span>
              </div>
            </div>

            {/* Slippage & Execution Reality Warning */}
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-slate-300 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>تنبيه الانزلاق السعري والفارق بين العرض والطلب (Slippage & Spread):</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                في الأسهم عالية التذبذب وسريعة الحركة (Momentum / Low Float)، قد تنفذ أوامر السوق أو أوامر وقف الخسارة بفارق سعري (Slippage) يتراوح بين 1% إلى 3% أسوأ من السعر المحدد. احرص دائماً على استخدام أوامر <strong>Stop-Limit</strong> عند الإمكان لضبط المخاطرة بدقة.
              </p>
            </div>

            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong>المنطق الرياضي:</strong> عندما تلتزم بشراء <strong>{calculatedShares} سهم</strong> فقط، حتى لو هبط السهم إلى نقطة الوقف <strong>${stopLossPrice}</strong>، فإن خسارتك الإجمالية لن تتجاوز <strong>${maxRiskDollars}</strong> (باستثناء الانزلاق السعري عند الفجوات)، مما يحميك من استنزاف رأس المال.
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition cursor-pointer"
          >
            فهمت، إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};

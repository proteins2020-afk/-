import React from 'react';
import { StockMetric } from '../types';
import { TrendingUp, TrendingDown, Zap, Lock, AlertTriangle, ChevronLeft, ShieldCheck, Target, Plus, BookOpen, Calculator } from 'lucide-react';

interface StockCardProps {
  stock: StockMetric;
  onSelect: (stock: StockMetric) => void;
  onAddToTradeLog?: (stock: StockMetric) => void;
}

export const StockCard: React.FC<StockCardProps> = ({ stock, onSelect, onAddToTradeLog }) => {
  const isPositive = stock.change >= 0;
  const isSupernova = stock.probabilityTier === 'SUPERNOVA' || stock.explosionScore >= 85;
  const isHighProb = stock.explosionScore >= 70 && !isSupernova;
  const isMediumProb = stock.explosionScore >= 50 && stock.explosionScore < 70;

  const getScoreColor = () => {
    if (isSupernova) return 'from-fuchsia-600 via-rose-600 to-amber-500 text-white shadow-rose-500/30 animate-pulse';
    if (isHighProb) return 'from-emerald-500 to-teal-600 text-white shadow-emerald-500/20';
    if (isMediumProb) return 'from-amber-500 to-orange-600 text-white shadow-orange-500/20';
    return 'from-slate-700 to-slate-800 text-slate-300';
  };

  const getTierBadge = () => {
    if (isSupernova) {
      return (
        <span className="bg-gradient-to-r from-fuchsia-500/20 to-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded text-[11px] font-black flex items-center gap-1 shadow-sm animate-pulse">
          <Zap className="w-3 h-3 text-rose-400 fill-rose-400" />
          صاروخ سوبرنوفا 🚀
        </span>
      );
    }
    if (isHighProb) {
      return (
        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
          <Zap className="w-3 h-3 text-emerald-400 fill-emerald-400" />
          جاهزية انفجار عالية
        </span>
      );
    }
    if (isMediumProb) {
      return (
        <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
          <Target className="w-3 h-3 text-amber-400" />
          مراقبة وتجميع
        </span>
      );
    }
    return (
      <span className="bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
        تذبذب اعتيادي
      </span>
    );
  };

  return (
    <div
      onClick={() => onSelect(stock)}
      className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4.5 transition-all duration-200 cursor-pointer shadow-lg hover:shadow-xl hover:-translate-y-1 relative group overflow-hidden flex flex-col justify-between"
      dir="rtl"
    >
      {/* Background subtle glow for top setups */}
      {isHighProb && (
        <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
      )}

      <div>
        {/* Header: Ticker, Name, and Explosion Score */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center font-black text-base text-white shadow-inner group-hover:border-amber-500/40 transition-colors">
              {stock.ticker}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-base tracking-wide">{stock.ticker}</span>
                {getTierBadge()}
              </div>
              <p className="text-xs text-slate-400 line-clamp-1 max-w-[150px]">{stock.name}</p>
            </div>
          </div>

          {/* Score Badge */}
          <div className="flex flex-col items-end">
            <div className={`px-2.5 py-1 rounded-xl bg-gradient-to-br ${getScoreColor()} shadow-md font-black text-sm flex items-center gap-1`}>
              <span>{stock.explosionScore}</span>
              <span className="text-[10px] opacity-80 font-normal">/100</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5">درجة الانفجار</span>
          </div>
        </div>

        {/* Price & Change */}
        <div className="flex items-baseline justify-between bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 mb-3.5">
          <div>
            <span className="text-xs text-slate-400 block mb-0.5">السعر الحالي</span>
            <span className="text-lg font-black text-white">${(stock.price ?? 0).toFixed(2)}</span>
          </div>
          <div className={`flex items-center gap-1 text-sm font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span dir="ltr">{isPositive ? '+' : ''}{(stock.changePercent ?? 0).toFixed(2)}%</span>
            <span className="text-xs text-slate-400 font-normal">({(stock.change ?? 0) >= 0 ? '+' : ''}${(stock.change ?? 0).toFixed(2)})</span>
          </div>
        </div>

        {/* Special Quant Indicators Badges Row */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {stock.lifecycleStage === 'EARLY_LAUNCHPAD' && (
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 shadow-sm">
              🎯 محطة انطلاق مبكرة (قبل الانفجار)
            </span>
          )}
          {stock.lifecycleStage === 'ACTIVE_BREAKOUT' && (
            <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1">
              ⚡ بداية اختراق مؤكد
            </span>
          )}
          {stock.lifecycleStage === 'CLIMAX_EXHAUSTION' && (
            <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded-md text-[10px] font-black flex items-center gap-1 animate-pulse">
              ⚠️ قمة ذروة (خطر تصريف متأخر)
            </span>
          )}
          {stock.vdrScore && stock.vdrScore >= 1.5 && (
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1">
              🎯 تجميع VDR: {stock.vdrScore}x
            </span>
          )}
          {stock.tripleAlignment ? (
            <span className="bg-gradient-to-r from-amber-500/25 via-rose-500/25 to-violet-500/25 text-amber-200 border border-amber-400/60 px-2 py-0.5 rounded-md text-[10px] font-black flex items-center gap-1 shadow-sm shadow-amber-500/20 animate-pulse">
              ⚡👑 تطابق ثلاثي مؤكد (3/3)
            </span>
          ) : stock.tripleAlignmentScore === 2 && (
            <span className="bg-blue-500/15 text-blue-300 border border-blue-500/40 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1">
              🔹 تطابق ثنائي (2/3)
            </span>
          )}
          {stock.minerviniScore >= 6 && (
            <span className="bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1">
              🏆 مينيرفيني {stock.minerviniScore}/8
            </span>
          )}
          {stock.pocketPivotDetected && (
            <span className="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1">
              🐋 بوكيت بيفوت {stock.pocketPivotVolumeRatio || ''}x
            </span>
          )}
          {stock.vwapBreakoutDetected && (
            <span className="bg-violet-500/15 text-violet-300 border border-violet-500/30 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1">
              ⚡ اختراق VWAP (ADX: {stock.adx14})
            </span>
          )}
        </div>

        {/* 5 Pillars Quick Visual Status */}
        <div className="grid grid-cols-2 gap-2 mb-3.5 text-xs">
          {/* Float */}
          <div className={`p-2 rounded-lg border ${
            stock.pillars.lowFloat.pass 
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
              : 'bg-slate-800/60 border-slate-700/50 text-slate-300'
          }`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>الأسهم الحرة (Float)</span>
              {stock.floatTurnoverRatio && stock.floatTurnoverRatio >= 0.8 ? (
                <span className="text-rose-400 text-[10px] font-bold">دوران {stock.floatTurnoverRatio}x 🔄</span>
              ) : (
                stock.pillars.lowFloat.pass && <span className="text-amber-400 text-[10px]">شحيح 🔥</span>
              )}
            </div>
            <div className="font-bold mt-0.5">{stock.pillars.lowFloat.value}</div>
          </div>

          {/* RVOL */}
          <div className={`p-2 rounded-lg border ${
            stock.pillars.unusualVolume.pass 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
              : 'bg-slate-800/60 border-slate-700/50 text-slate-300'
          }`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>الحجم النسبي (RVOL)</span>
              {stock.pillars.unusualVolume.pass && <span className="text-emerald-400 text-[10px]">غير معتاد ⚡</span>}
            </div>
            <div className="font-bold mt-0.5">{stock.pillars.unusualVolume.value}</div>
          </div>

          {/* Squeeze */}
          <div className={`p-2 rounded-lg border ${
            stock.pillars.volatilitySqueeze.pass 
              ? 'bg-orange-500/10 border-orange-500/30 text-orange-300' 
              : 'bg-slate-800/60 border-slate-700/50 text-slate-300'
          }`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>الانضغاط (Squeeze)</span>
              {stock.ttmSqueeze && <span className="text-orange-400 text-[10px]">محبوس 💥</span>}
            </div>
            <div className="font-bold mt-0.5">{stock.pillars.volatilitySqueeze.value}</div>
          </div>

          {/* Money Flow */}
          <div className={`p-2 rounded-lg border ${
            stock.pillars.institutionalFlow.pass 
              ? 'bg-teal-500/10 border-teal-500/30 text-teal-300' 
              : 'bg-slate-800/60 border-slate-700/50 text-slate-300'
          }`}>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>التجميع المؤسسي (CMF)</span>
              {stock.pillars.institutionalFlow.pass && <span className="text-teal-400 text-[10px]">إيجابي ✔</span>}
            </div>
            <div className="font-bold mt-0.5">{stock.pillars.institutionalFlow.value}</div>
          </div>
        </div>
      </div>

      {/* Footer: Setup Summary & Click Trigger */}
      <div>
        {/* Dilution Risk indicator if high */}
        {stock.setup.dilutionRisk === 'HIGH' && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] mb-2.5">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="line-clamp-1">مخاطرة تخفيف أسهم مرتفعة (التزم بوقف الخسارة)</span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className="text-slate-400">
              <span>دخول: </span>
              <strong className="text-white font-bold">${stock.setup.entryTrigger}</strong>
            </div>
            {onAddToTradeLog && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToTradeLog(stock);
                }}
                className="p-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition cursor-pointer"
                title="حفظ في سجل المضاربات"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const event = new CustomEvent('open-risk-calculator', { detail: stock });
                window.dispatchEvent(event);
              }}
              className="p-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition cursor-pointer"
              title="حساب حجم الصفقة والمخاطرة"
            >
              <Calculator className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-1 text-amber-400 font-bold group-hover:translate-x-[-2px] transition-transform">
            <span>الخطة</span>
            <ChevronLeft className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};

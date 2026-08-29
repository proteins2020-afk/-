import React from 'react';
import { StockMetric } from '../types';
import { TrendingUp, TrendingDown, Zap, AlertTriangle, ArrowUpDown, ChevronLeft, Plus, Calculator } from 'lucide-react';

interface ScannerTableProps {
  stocks: StockMetric[];
  onSelect: (stock: StockMetric) => void;
  onAddToTradeLog?: (stock: StockMetric) => void;
}

export const ScannerTable: React.FC<ScannerTableProps> = ({ stocks, onSelect, onAddToTradeLog }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl" dir="rtl">
      <div className="overflow-x-auto">
        <table className="w-full text-right text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-slate-400 font-bold border-b border-slate-800 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3.5 px-4">السهم / الشركة</th>
              <th className="py-3.5 px-3">السعر الحالي</th>
              <th className="py-3.5 px-3">التغير اليومي</th>
              <th className="py-3.5 px-3">درجة الانفجار</th>
              <th className="py-3.5 px-3">درع أمان SEC</th>
              <th className="py-3.5 px-3">الأسهم الحرة (Float)</th>
              <th className="py-3.5 px-3">الحجم النسبي (RVOL)</th>
              <th className="py-3.5 px-3">انضغاط السعر (Squeeze)</th>
              <th className="py-3.5 px-3">المعادلات الكمية (Quant)</th>
              <th className="py-3.5 px-3">التجميع (CMF)</th>
              <th className="py-3.5 px-3">نقطة الدخول</th>
              <th className="py-3.5 px-3">وقف الخسارة</th>
              <th className="py-3.5 px-4 text-center">الإجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            {stocks.map(stock => {
              const isPositive = stock.change >= 0;
              const isHigh = stock.explosionScore >= 70;
              const isMed = stock.explosionScore >= 50 && stock.explosionScore < 70;

              return (
                <tr
                  key={stock.ticker}
                  onClick={() => onSelect(stock)}
                  className="hover:bg-slate-800/60 transition-colors cursor-pointer group"
                >
                  {/* Ticker & Name */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 font-black text-xs text-white flex items-center justify-center group-hover:border-amber-400 transition-colors">
                        {stock.ticker}
                      </div>
                      <div>
                        <span className="font-bold text-white text-sm block">{stock.ticker}</span>
                        <span className="text-[11px] text-slate-400 max-w-[120px] truncate block">{stock.name}</span>
                      </div>
                    </div>
                  </td>

                  {/* Price */}
                  <td className="py-3.5 px-3 font-bold text-white text-sm">
                    ${(stock.price ?? 0).toFixed(2)}
                  </td>

                  {/* Change */}
                  <td className="py-3.5 px-3">
                    <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded font-bold ${
                      isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {isPositive ? '+' : ''}{(stock.changePercent ?? 0).toFixed(2)}%
                    </span>
                  </td>

                  {/* Explosion Score */}
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className={`px-2 py-0.5 rounded-lg font-black text-xs ${
                        stock.probabilityTier === 'SUPERNOVA' || stock.explosionScore >= 85
                          ? 'bg-gradient-to-r from-fuchsia-500 via-rose-500 to-amber-400 text-slate-950 shadow-sm shadow-rose-500/30 ring-1 ring-rose-400/50 animate-pulse'
                          : isHigh 
                          ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20' 
                          : isMed 
                          ? 'bg-amber-500 text-slate-950' 
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {stock.explosionScore} / 100
                      </div>
                      {(stock.probabilityTier === 'SUPERNOVA' || isHigh) && (
                        <Zap className={`w-3.5 h-3.5 ${stock.probabilityTier === 'SUPERNOVA' ? 'text-rose-400 fill-rose-400 animate-bounce' : 'text-emerald-400 fill-emerald-400 animate-pulse'}`} />
                      )}
                    </div>
                  </td>

                  {/* SEC Dilution Shield */}
                  <td className="py-3.5 px-3">
                    {(() => {
                      const tier = stock.secDilution?.tier || (stock.setup.dilutionRisk === 'HIGH' ? 'CRITICAL' : stock.setup.dilutionRisk === 'LOW' ? 'SAFE' : 'UNKNOWN');
                      if (tier === 'SAFE') {
                        return (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <span>🟢</span>
                            <span>آمن SEC</span>
                          </span>
                        );
                      }
                      if (tier === 'CRITICAL') {
                        return (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                            <span>🔴</span>
                            <span>خطر تخفيف</span>
                          </span>
                        );
                      }
                      if (tier === 'WARNING') {
                        return (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <span>⚠️</span>
                            <span>تحذير</span>
                          </span>
                        );
                      }
                      return (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                          <span>⚪</span>
                          <span>قيد الفحص</span>
                        </span>
                      );
                    })()}
                  </td>

                  {/* Float & Turnover */}
                  <td className="py-3.5 px-3">
                    <div className="flex flex-col gap-0.5">
                      <span className={`px-2 py-0.5 rounded text-[11px] w-fit ${
                        stock.pillars.lowFloat.pass ? 'bg-amber-500/10 text-amber-300 font-bold border border-amber-500/30' : 'text-slate-400'
                      }`}>
                        {stock.pillars.lowFloat.value}
                      </span>
                      {stock.floatTurnoverRatio && stock.floatTurnoverRatio >= 0.8 && (
                        <span className="text-[10px] text-rose-400 font-bold">
                          دوران {stock.floatTurnoverRatio}x 🔄
                        </span>
                      )}
                    </div>
                  </td>

                  {/* RVOL */}
                  <td className="py-3.5 px-3 font-bold">
                    <span className={`${stock.rvol >= 2.0 ? 'text-emerald-400' : 'text-slate-300'}`}>
                      {stock.rvol}x
                    </span>
                  </td>

                  {/* Squeeze */}
                  <td className="py-3.5 px-3">
                    {stock.ttmSqueeze ? (
                      <span className="bg-orange-500/10 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded text-[11px] font-bold">
                        مشتعل ({stock.squeezeLength}د) 💥
                      </span>
                    ) : stock.vcpDetected ? (
                      <span className="bg-teal-500/10 text-teal-300 border border-teal-500/30 px-2 py-0.5 rounded text-[11px]">
                        VCP ({stock.vcpContractionPercent}%)
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">لا يوجد</span>
                    )}
                  </td>

                  {/* Quant Indicators */}
                  <td className="py-3.5 px-3">
                    <div className="flex flex-col gap-1">
                      {stock.tripleAlignment ? (
                        <span className="bg-gradient-to-r from-amber-500/25 to-rose-500/25 text-amber-200 border border-amber-400/60 px-1.5 py-0.5 rounded text-[10px] font-black w-fit animate-pulse">
                          ⚡👑 تطابق ثلاثي (3/3)
                        </span>
                      ) : stock.tripleAlignmentScore === 2 ? (
                        <span className="bg-blue-500/15 text-blue-300 border border-blue-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold w-fit">
                          🔹 تطابق ثنائي (2/3)
                        </span>
                      ) : null}
                      {stock.minerviniScore >= 6 && (
                        <span className="bg-amber-500/15 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold w-fit">
                          🏆 مينيرفيني {stock.minerviniScore}/8
                        </span>
                      )}
                      {stock.pocketPivotDetected && (
                        <span className="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold w-fit">
                          🐋 Pocket Pivot
                        </span>
                      )}
                      {stock.vwapBreakoutDetected && (
                        <span className="bg-violet-500/15 text-violet-300 border border-violet-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold w-fit">
                          ⚡ VWAP+ADX ({stock.adx14})
                        </span>
                      )}
                      {stock.minerviniScore < 6 && !stock.pocketPivotDetected && !stock.vwapBreakoutDetected && (
                        <span className="text-slate-500 text-[10px]">نموذجي</span>
                      )}
                    </div>
                  </td>

                  {/* CMF */}
                  <td className="py-3.5 px-3 font-mono text-[11px]">
                    <span className={`${stock.cmf20 > 0 ? 'text-teal-400' : 'text-rose-400'}`}>
                      {stock.cmf20 > 0 ? '+' : ''}{stock.cmf20}
                    </span>
                  </td>

                  {/* Entry Trigger */}
                  <td className="py-3.5 px-3 font-bold text-amber-400">
                    ${stock.setup.entryTrigger}
                  </td>

                  {/* Stop Loss */}
                  <td className="py-3.5 px-3 font-mono text-rose-400">
                    ${stock.setup.stopLoss}
                  </td>

                  {/* Action */}
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {onAddToTradeLog && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToTradeLog(stock);
                          }}
                          className="p-1 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 rounded-lg transition cursor-pointer"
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
                        className="p-1 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 rounded-lg transition cursor-pointer border border-slate-700/60"
                        title="حساب حجم الصفقة والمخاطرة"
                      >
                        <Calculator className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(stock);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 rounded-lg text-xs font-bold transition-all cursor-pointer border border-slate-700"
                      >
                        <span>الخطة</span>
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

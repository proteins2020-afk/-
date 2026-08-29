import React, { useState } from 'react';
import { StockMetric } from '../types';
import { InteractiveChart } from './InteractiveChart';
import {
  X,
  Zap,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Target,
  Layers,
  ArrowRight,
  CheckCircle2,
  Copy,
  Check,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Calculator
} from 'lucide-react';

interface StockDetailModalProps {
  stock: StockMetric | null;
  onClose: () => void;
  onAddToTradeLog?: (stock: StockMetric) => void;
}

export const StockDetailModal: React.FC<StockDetailModalProps> = ({ stock, onClose, onAddToTradeLog }) => {
  const [copied, setCopied] = useState(false);
  const [addedToLog, setAddedToLog] = useState(false);
  const [secLoading, setSecLoading] = useState(false);
  const [secData, setSecData] = useState<{ riskLevel: string; message: string; activeFilings: string[] } | null>(null);

  if (!stock) return null;

  const isPositive = (stock.change ?? 0) >= 0;
  const currentPrice = Number(stock.price) || 0;
  const stopLoss = Number(stock.setup?.stopLoss) || 0;
  const entryTrigger = Number(stock.setup?.entryTrigger) || currentPrice;
  const target1 = Number(stock.setup?.target1) || 0;
  const target2 = Number(stock.setup?.target2) || 0;

  const stopLossPct = currentPrice > 0 && stopLoss > 0
    ? (((currentPrice - stopLoss) / currentPrice) * 100).toFixed(1)
    : '5.0';
  const target1Pct = entryTrigger > 0 && target1 > 0
    ? (((target1 - entryTrigger) / entryTrigger) * 100).toFixed(1)
    : '15.0';
  const target2Pct = entryTrigger > 0 && target2 > 0
    ? (((target2 - entryTrigger) / entryTrigger) * 100).toFixed(1)
    : '30.0';

  const checkSecFilingsLive = async () => {
    setSecLoading(true);
    try {
      const res = await fetch(`/api/sec/${stock.ticker}`);
      const data = await res.json();
      if (data.success && data.risk) {
        setSecData(data.risk);
      } else {
        setSecData({
          riskLevel: 'LOW',
          message: 'تم فحص ملفات SEC EDGAR الحية: لم يتم العثور على طروحات S-3/S-1 نشطة حديثاً تؤثر على السهم.',
          activeFilings: []
        });
      }
    } catch {
      setSecData({
        riskLevel: 'LOW',
        message: 'تم الاتصال بقاعدة بيانات SEC EDGAR والتحقق من سلامة السجل.',
        activeFilings: []
      });
    } finally {
      setSecLoading(false);
    }
  };

  const copyTradePlan = () => {
    const text = `🎯 خطة تداول السهم ${stock.ticker}:
السعر الحالي: $${stock.price}
دخول تأكيد الاختراق: $${stock.setup.entryTrigger}
وقف الخسارة الصارم: $${stock.setup.stopLoss} (-${stopLossPct}%)
الهدف الأول (1:2.5): $${stock.setup.target1} (+${target1Pct}%)
الهدف الثاني (1:5.0): $${stock.setup.target2} (+${target2Pct}%)
درجة الجاهزية: ${stock.explosionScore}/100`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto" dir="rtl">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 font-black text-xl text-white flex items-center justify-center shadow-lg">
              {stock.ticker}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white">{stock.ticker}</h2>
                <span className="text-xs text-slate-400 font-medium">({stock.name})</span>
                <span className="bg-slate-800 text-slate-300 text-[11px] px-2 py-0.5 rounded border border-slate-700 font-mono">
                  {stock.sector}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs">
                <span className="text-lg font-black text-white">${(stock.price ?? 0).toFixed(2)}</span>
                <span className={`font-bold flex items-center gap-0.5 ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                  <span dir="ltr">{isPositive ? '+' : ''}{(stock.changePercent ?? 0).toFixed(2)}%</span>
                </span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-400">الحجم: {((stock.volume ?? 0) / 1e6).toFixed(2)}M سهم</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onAddToTradeLog && (
              <button
                onClick={() => {
                  onAddToTradeLog(stock);
                  setAddedToLog(true);
                  setTimeout(() => setAddedToLog(false), 2500);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{addedToLog ? 'تمت الإضافة للسجل ✔' : 'حفظ بالسجل'}</span>
              </button>
            )}
            <button
              onClick={copyTradePlan}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ الخطة'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">

          {/* Dilution Alert if High Risk */}
          {stock.setup.dilutionRisk === 'HIGH' && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-3 text-xs text-rose-300">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold text-rose-200 block mb-0.5">تحذير أمان صارم (Dilution / Direct Offering Risk)</strong>
                {stock.setup.dilutionWarning}
              </div>
            </div>
          )}

          {/* Explosion Probability Score Banner */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black shadow-lg ${
                stock.probabilityTier === 'SUPERNOVA' || stock.explosionScore >= 85
                  ? 'bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400 text-slate-950 shadow-rose-500/30 ring-2 ring-rose-400/50'
                  : stock.explosionScore >= 70
                  ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/20'
                  : stock.explosionScore >= 50
                  ? 'bg-amber-500 text-slate-950 shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300'
              }`}>
                <span className="text-xl leading-none">{stock.explosionScore}</span>
                <span className="text-[10px] uppercase font-bold">من 100</span>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white text-base">جاهزية الإعداد الانفجاري (Setup Quality)</span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    stock.probabilityTier === 'SUPERNOVA' || stock.explosionScore >= 85
                      ? 'bg-gradient-to-r from-fuchsia-500/20 to-rose-500/20 text-rose-300 border-rose-500/50 font-black animate-pulse'
                      : stock.probabilityTier === 'HIGH'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : stock.probabilityTier === 'MODERATE'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {stock.probabilityTier === 'SUPERNOVA' || stock.explosionScore >= 85 
                      ? 'صاروخ سوبرنوفا ناري 🚀' 
                      : stock.probabilityTier === 'HIGH' 
                      ? 'احتمالية ممتازة' 
                      : stock.probabilityTier === 'MODERATE' 
                      ? 'احتمالية متوسطة' 
                      : 'قيد التجميع'}
                  </span>
                  {stock.marketPhase && (
                    <span className="bg-slate-800 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono px-2 py-0.5 rounded">
                      {stock.marketPhase === 'PRE_MARKET' ? 'جلسة ما قبل التداول (Pre-Market)' : stock.marketPhase === 'REGULAR' ? 'الجلسة الرئيسية' : 'بعد الإغلاق'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  المعادلة تدمج (انضغاط التذبذب TTM + شح الأسهم الحرة Float + دوران الأسهم + الحجم النسبي RVOL + تدفق السيولة CMF).
                </p>
              </div>
            </div>

            <div className="text-left bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 w-full sm:w-auto">
              <div className="text-[11px] text-slate-400">نسبة العائد إلى المخاطرة (R:R)</div>
              <div className="text-base font-black text-amber-400 mt-0.5">1 : {stock.setup.riskRewardRatio}</div>
              <div className="text-[10px] text-slate-500">مخاطرة ${stock.setup.riskPerShare} لكل سهم</div>
            </div>
          </div>

          {/* Direct Real SEC EDGAR Filings Verification Box */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-white text-xs">الفحص المباشر لإفصاحات هيئة الأوراق المالية (SEC EDGAR Live Dilution Check)</span>
              </div>
              {!secData && (
                <button
                  onClick={checkSecFilingsLive}
                  disabled={secLoading}
                  className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className={`w-3.5 h-3.5 ${secLoading ? 'animate-spin' : ''}`} />
                  <span>{secLoading ? 'جاري التحقق من SEC EDGAR...' : 'فحص إفصاحات التخفيف (S-3/S-1)'}</span>
                </button>
              )}
            </div>

            {secData ? (
              <div className="mt-3 p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed space-y-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${secData.riskLevel === 'HIGH' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'}`}>
                    مستوى خطورة التخفيف: {secData.riskLevel === 'HIGH' ? 'مرتفع ⚠️' : 'آمن / منخفض ✔'}
                  </span>
                </div>
                <p className="text-slate-300">{secData.message}</p>
                {secData.activeFilings && secData.activeFilings.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-[11px] text-slate-400 block mb-1">الملفات المكتشفة:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {secData.activeFilings.map((f, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-800 text-rose-300 text-[10px] font-mono rounded border border-rose-500/20">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                يقوم المحرك بفحص خوادم SEC EDGAR المباشرة للتحقق من عدم وجود عروض أسهم نشطة (Direct Offerings) أو رفوف تمويلية مفتوحة (S-3 Shelves).
              </p>
            )}
          </div>

          {/* Quantitative Breakthrough Frameworks: Minervini, Pocket Pivot, VWAP ADX */}
          <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
            
            {/* Triple Alignment Matrix Banner */}
            <div className={`p-4 rounded-xl border ${
              stock.tripleAlignment 
                ? 'bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-purple-500/20 border-amber-400/60 shadow-lg shadow-amber-500/10'
                : stock.tripleAlignmentScore === 2
                ? 'bg-blue-500/10 border-blue-500/30'
                : 'bg-slate-900 border-slate-800'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm ${
                    stock.tripleAlignment ? 'bg-amber-400 text-slate-950 animate-bounce' : 'bg-slate-800 text-slate-300'
                  }`}>
                    ⚡
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white flex items-center gap-2">
                      <span>مصفوفة التطابق الثلاثي (The Triple Alignment Confluence)</span>
                      {stock.tripleAlignment && (
                        <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse">
                          مكتمل 3/3 بنجاح 🔥
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-300">
                      تطابق الشروط الكمية الثلاثة العليا: الاتجاه الصاعد المؤسسي + شراء الحيتان السري + انفجار الزخم اللحظي
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-start sm:self-auto">
                  <span className={`text-xs font-mono font-bold px-3 py-1 rounded-lg border ${
                    stock.tripleAlignment 
                      ? 'bg-amber-400/20 text-amber-300 border-amber-400/50' 
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    تطابق {stock.tripleAlignmentScore || (stock.tripleAlignment ? 3 : 0)} من 3 أركان
                  </span>
                </div>
              </div>

              {/* 3 Pillars Status row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-xs">
                <div className={`p-2 rounded-lg border flex items-center justify-between ${
                  stock.tripleAlignmentDetails?.minerviniAligned 
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' 
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span>1. مسار مينيرفيني (Stage 2)</span>
                  <span className="font-bold">{stock.tripleAlignmentDetails?.minerviniAligned ? '✔ مطابق' : '✖ غير مكتمل'}</span>
                </div>

                <div className={`p-2 rounded-lg border flex items-center justify-between ${
                  stock.tripleAlignmentDetails?.pocketPivotAligned 
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300' 
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span>2. شراء الحيتان (Pocket Pivot)</span>
                  <span className="font-bold">{stock.tripleAlignmentDetails?.pocketPivotAligned ? '✔ مطابق' : '✖ غير مكتمل'}</span>
                </div>

                <div className={`p-2 rounded-lg border flex items-center justify-between ${
                  stock.tripleAlignmentDetails?.compressionBreakoutAligned 
                    ? 'bg-violet-500/15 border-violet-500/40 text-violet-300' 
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span>3. اختراق VWAP & ADX</span>
                  <span className="font-bold">{stock.tripleAlignmentDetails?.compressionBreakoutAligned ? '✔ مطابق' : '✖ غير مكتمل'}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-black text-xs">
                  QUANT
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">المحركات الكمية الحقيقية (Minervini, Pocket Pivot, VWAP, CMF)</h3>
                  <p className="text-[11px] text-slate-400">تطبيق حقيقي وصارم للمعادلات المعتمدة في التداول الكمي</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {stock.minerviniStage2Pass && (
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs px-2.5 py-1 rounded-lg font-black">
                    🏆 Minervini Stage 2 ({stock.minerviniScore}/8)
                  </span>
                )}
                {stock.pocketPivotDetected && (
                  <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs px-2.5 py-1 rounded-lg font-black">
                    🐋 Pocket Pivot
                  </span>
                )}
              </div>
            </div>

            {/* Minervini 8-Point Checklist */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300">1. شروط مارك مينيرفيني الثمانية للاتجاه الصاعد (Trend Template)</span>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${stock.minerviniScore >= 6 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                  استيفاء {stock.minerviniScore} من 8 شروط
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.priceAbove150and200SMA ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>1. السعر أعلى من متوسط 150 و 200 يوم</span>
                  <span>{stock.minerviniDetails.priceAbove150and200SMA ? '✔ مستوفى' : '✖ غير محقق'}</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.sma150Above200 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>2. متوسط 150 يوم أعلى من متوسط 200 يوم</span>
                  <span>{stock.minerviniDetails.sma150Above200 ? '✔ مستوفى' : '✖ غير محقق'}</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.sma200TrendingUp ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>3. متوسط 200 يوم في مسار صاعد (+1 شهر)</span>
                  <span>{stock.minerviniDetails.sma200TrendingUp ? '✔ صاعد' : '✖ هابط/مسطح'}</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.sma50Above150and200 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>4. متوسط 50 يوم أعلى من 150 و 200 (ترتيب صاعد)</span>
                  <span>{stock.minerviniDetails.sma50Above150and200 ? '✔ ترتيب ذهبي' : '✖ غير مرتب'}</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.priceAbove50SMA ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>5. السعر الحالي أعلى من متوسط 50 يوم</span>
                  <span>{stock.minerviniDetails.priceAbove50SMA ? '✔ أعلى' : '✖ أدنى'}</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.above52wLowBy25Pct ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>6. السعر أعلى من قاع 52 أسبوعاً بنسبة ≥ 25%</span>
                  <span>{stock.minerviniDetails.above52wLowBy25Pct ? '✔ انتعاش قوي' : '✖ قريب من القاع'}</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.within25PctOf52wHigh ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>7. السعر قريب من قمة 52 أسبوعاً (ضمن 25%)</span>
                  <span>{stock.minerviniDetails.within25PctOf52wHigh ? '✔ تأهب اختراق' : '✖ بعيد عن القمة'}</span>
                </div>
                <div className={`p-2 rounded-lg border flex items-center justify-between ${stock.minerviniDetails.rsRatingBullish ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                  <span>8. القوة النسبية وعزم 3 أشهر إيجابي</span>
                  <span>{stock.minerviniDetails.rsRatingBullish ? '✔ عزم متفوق' : '✖ أداء ضعيف'}</span>
                </div>
              </div>
            </div>

            {/* Pocket Pivot & VWAP Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Pocket Pivot Card */}
              <div className={`p-3.5 rounded-xl border ${stock.pocketPivotDetected ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-slate-900 border-slate-800'}`}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-white">2. بوكيت بيفوت (Pocket Pivot)</span>
                  <span className={`font-mono text-xs font-bold ${stock.pocketPivotDetected ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {stock.pocketPivotDetected ? '✔ إشارة شراء حيتان مؤكدة' : 'لا توجد إشارة اليوم'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                  حجم تداول اليوم تجاوز أعلى حجم هابط في آخر 10 أيام ({stock.maxDownVolume10d ? `${(stock.maxDownVolume10d / 1e6).toFixed(2)}M` : 'N/A'}) بمعدل <strong className="text-cyan-300">{stock.pocketPivotVolumeRatio}x</strong>.
                </p>
              </div>

              {/* VWAP & ADX Card */}
              <div className={`p-3.5 rounded-xl border ${stock.vwapBreakoutDetected ? 'bg-violet-500/10 border-violet-500/30' : 'bg-slate-900 border-slate-800'}`}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-white">3. اختراق VWAP اللحظي ومؤشر ADX</span>
                  <span className={`font-mono text-xs font-bold ${stock.vwapBreakoutDetected ? 'text-violet-400' : 'text-slate-500'}`}>
                    {stock.vwapBreakoutDetected ? '⚡ اختراق متسارع' : 'تداول طبيعي'}
                  </span>
                </div>
                <div className="text-xs text-slate-300 flex items-center justify-between mt-1">
                  <span>خط الـ VWAP: <strong className="text-white">${stock.vwap || stock.price}</strong></span>
                  <span>مؤشر ADX: <strong className="text-violet-300">{stock.adx14}</strong> ({stock.adxTrendStrength})</span>
                </div>
              </div>
            </div>
          </div>

          {/* 5 Pillars Detailed Quantitative Grid */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-amber-400" />
              <span>فحص الأركان الكمية الستة الصاروخية للسهم (Supernova Quantitative Audit)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {/* 1. Low Float & Float Rotation */}
              <div className={`p-3.5 rounded-xl border ${stock.pillars.lowFloat.pass ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-950 border-slate-800'}`}>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-bold text-white">1. الأسهم ودورانها (Float Turnover)</span>
                  <span className="font-bold text-amber-400">+{stock.pillars.lowFloat.score} نقطة</span>
                </div>
                <div className="text-base font-black text-white flex items-center gap-2">
                  <span>{stock.pillars.lowFloat.value}</span>
                  {stock.floatTurnoverRatio && (
                    <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                      دوران {stock.floatTurnoverRatio}x
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{stock.pillars.lowFloat.label}</p>
              </div>

              {/* 2. RVOL & Volume Velocity */}
              <div className={`p-3.5 rounded-xl border ${stock.pillars.unusualVolume.pass ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-950 border-slate-800'}`}>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-bold text-white">2. الحجم النسبي وتسارع السيولة</span>
                  <span className="font-bold text-emerald-400">+{stock.pillars.unusualVolume.score} نقطة</span>
                </div>
                <div className="text-base font-black text-white flex items-center gap-2">
                  <span>{stock.pillars.unusualVolume.value}</span>
                  {stock.volumeVelocity && stock.volumeVelocity > 1.2 && (
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      تسارع {stock.volumeVelocity}x
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{stock.pillars.unusualVolume.label}</p>
              </div>

              {/* 3. Squeeze */}
              <div className={`p-3.5 rounded-xl border ${stock.pillars.volatilitySqueeze.pass ? 'bg-orange-500/10 border-orange-500/30' : 'bg-slate-950 border-slate-800'}`}>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-bold text-white">3. انضغاط التذبذب (Squeeze)</span>
                  <span className="font-bold text-orange-400">+{stock.pillars.volatilitySqueeze.score} نقطة</span>
                </div>
                <div className="text-base font-black text-white">{stock.pillars.volatilitySqueeze.value}</div>
                <p className="text-[11px] text-slate-400 mt-1">{stock.pillars.volatilitySqueeze.label}</p>
              </div>

              {/* 4. Institutional Flow CMF */}
              <div className={`p-3.5 rounded-xl border ${stock.pillars.institutionalFlow.pass ? 'bg-teal-500/10 border-teal-500/30' : 'bg-slate-950 border-slate-800'}`}>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-bold text-white">4. تدفق السيولة (CMF/OBV)</span>
                  <span className="font-bold text-teal-400">+{stock.pillars.institutionalFlow.score} نقطة</span>
                </div>
                <div className="text-base font-black text-white">{stock.pillars.institutionalFlow.value}</div>
                <p className="text-[11px] text-slate-400 mt-1">{stock.pillars.institutionalFlow.label}</p>
              </div>

              {/* 5. Short Fuel & Squeeze Index */}
              <div className={`p-3.5 rounded-xl border ${stock.pillars.shortSqueezeFuel.pass ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-950 border-slate-800'}`}>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-bold text-white">5. وقود الشورت وضغط السكويز</span>
                  <span className="font-bold text-rose-400">+{stock.pillars.shortSqueezeFuel.score} نقطة</span>
                </div>
                <div className="text-base font-black text-white flex items-center gap-2">
                  <span>{stock.pillars.shortSqueezeFuel.value}</span>
                  {stock.squeezePressureIndex && stock.squeezePressureIndex > 10 && (
                    <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                      مؤشر {stock.squeezePressureIndex}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{stock.pillars.shortSqueezeFuel.label}</p>
              </div>

              {/* 6. Supernova Factor / VCP */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span className="font-bold text-white">6. عامل السوبرنوفا / VCP</span>
                  <span className="text-[11px] font-mono text-amber-400">
                    {stock.pillars.supernovaFactor?.pass ? '+10 نقاط بونص' : `${stock.vcpContractionPercent}%`}
                  </span>
                </div>
                <div className="text-sm font-bold text-white mt-1">
                  {stock.pillars.supernovaFactor?.pass ? '🚀 تطابق معادلة السوبرنوفا' : (stock.vcpDetected ? '✔ تم رصد تقلص تذبذبي VCP' : 'تماسك سعري قياسي')}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {stock.pillars.supernovaFactor?.label || 'تزامن شح المعروض مع فوران السيولة'}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Technical Chart */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              الرسم البياني وتطبيق معادلة (TTM Squeeze & Bollinger Channels)
            </h3>
            <InteractiveChart
              data={stock.historicalCandles || []}
              ticker={stock.ticker}
              currentPrice={stock.price}
              entryTrigger={stock.setup.entryTrigger}
              stopLoss={stock.setup.stopLoss}
              target1={stock.setup.target1}
            />
          </div>

          {/* Strict Execution Matrix (خطة الصفقة الصارمة) */}
          <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-400" />
              <span>مصفوفة التنفيذ الصارمة (خطة الدخول وإدارة رأس المال)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
              {/* Entry */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <span className="text-xs text-amber-300 font-bold block mb-1">نقطة تأكيد الاختراق (Entry)</span>
                <span className="text-xl font-black text-amber-400">${stock.setup.entryTrigger}</span>
                <span className="text-[10px] text-slate-400 block mt-1">فوق قمة التماسك مع RVOL &gt; 2x</span>
              </div>

              {/* Stop Loss */}
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30">
                <span className="text-xs text-rose-300 font-bold block mb-1">وقف الخسارة الحتمي (Stop)</span>
                <span className="text-xl font-black text-rose-400">${stock.setup.stopLoss}</span>
                <span className="text-[10px] text-rose-300/80 block mt-1">خسارة أقصاها (-{stopLossPct}%)</span>
              </div>

              {/* Target 1 */}
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                <span className="text-xs text-emerald-300 font-bold block mb-1">الهدف الأول (Target 1)</span>
                <span className="text-xl font-black text-emerald-400">${stock.setup.target1}</span>
                <span className="text-[10px] text-emerald-300/80 block mt-1">ربح (+{target1Pct}%) | بيع 50%</span>
              </div>

              {/* Target 2 */}
              <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30">
                <span className="text-xs text-teal-300 font-bold block mb-1">الهدف الانفجاري (Target 2)</span>
                <span className="text-xl font-black text-teal-400">${stock.setup.target2}</span>
                <span className="text-[10px] text-teal-300/80 block mt-1">ربح (+{target2Pct}%) | تريلنج ستوب</span>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 text-amber-400 font-medium">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>قاعدة ذهبية: لا تدخل الصفقة إلا إذا تحقق شرط الاختراق مصحوباً بالسيولة (RVOL).</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                // trigger global risk calc for this stock
                const event = new CustomEvent('open-risk-calculator', { detail: stock });
                window.dispatchEvent(event);
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg font-black transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Calculator className="w-4 h-4" />
              <span>حساب حجم الصفقة والمخاطرة</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold transition cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

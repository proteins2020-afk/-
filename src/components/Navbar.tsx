import React from 'react';
import { Flame, ShieldAlert, Code2, Calculator, BookOpen, RefreshCw, Radio, Zap, Activity } from 'lucide-react';
import { PresetCategory } from '../types';

export interface FastApiDiagnosticInfo {
  healthy: boolean;
  calculationFresh?: boolean;
  metricsVerified?: boolean;
  engineLatencyMs?: number;
  totalLatencyMs?: number;
  serverTimestamp?: string;
}

interface NavbarProps {
  activeCategory: PresetCategory;
  onSelectCategory: (cat: PresetCategory) => void;
  onRefresh: () => void;
  isLoading: boolean;
  onOpenPython: () => void;
  onOpenCalculator: () => void;
  onOpenTruthGuide: () => void;
  onOpenTradeLog: () => void;
  onOpenLatencyDiagnostics?: () => void;
  avgObserverLatency?: number;
  tradeCount?: number;
  lastUpdated?: string;
  focusLiteMode?: boolean;
  onToggleFocusLite?: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  fastApiHealthy?: boolean;
  fastApiDiagnostic?: FastApiDiagnosticInfo | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  onSelectCategory,
  onRefresh,
  isLoading,
  onOpenPython,
  onOpenCalculator,
  onOpenTruthGuide,
  onOpenTradeLog,
  onOpenLatencyDiagnostics,
  avgObserverLatency,
  tradeCount = 0,
  lastUpdated,
  focusLiteMode = false,
  onToggleFocusLite,
  fastApiHealthy = true,
  fastApiDiagnostic = null,
}) => {
  const categories: { id: PresetCategory; label: string; icon: string; badge: string }[] = [
    { id: 'pre_supernova_vdr', label: 'صواريخ تحت التجميع المسبق (Pre-Supernova VDR) 🎯🚀', icon: '🎯', badge: 'كشف قبل الانفجار' },
    { id: 'premarket_supernovas', label: 'جلسة ما قبل الافتتاح (Premarket Movers) 🌅', icon: '🌅', badge: 'سيولة الصباح' },
    { id: 'under_10_explosions', label: 'جلسة التداول الرسمية (أسهم تحت 10$) ⚡', icon: '💎', badge: 'أعلى زخم' },
    { id: 'triple_alignment_supernovas', label: 'مصفوفة التطابق الثلاثي (Triple Alignment) 👑', icon: '💎', badge: 'أعلى يقين مؤسسي' },
    { id: 'ttm_squeeze_explosions', label: 'انضغاط التذبذب (TTM Squeeze) 💥', icon: '💥', badge: 'طاقة محبوسة' },
    { id: 'pocket_pivot_whales', label: 'شراء الحيتان الخفي (Pocket Pivot) 🐋', icon: '🌊', badge: 'تجميع مؤسسي' },
    { id: 'low_float_runners', label: 'شح الأسهم الحرة (Low Float <= 10M) 🚀', icon: '🚀', badge: 'شح المعروض' },
    { id: 'minervini_stage2', label: 'معادلة مينيرفيني الصاروخية 🏆', icon: '👑', badge: 'Stage 2 Uptrend' },
    { id: 'short_squeeze_candidates', label: 'شورت سكويز (Short Squeeze Fuel) 🔥', icon: '🔥', badge: 'وقود صاعد' },
    { id: 'vwap_adx_breakout', label: 'اختراقات الـ VWAP و ADX ⚡', icon: '🎯', badge: 'زخم لحظي' },
    { id: 'market_gainers', label: 'كاشف متصدري الارتفاع اليومي 📈', icon: '📈', badge: 'مسح يومي' },
    { id: 'most_active_runners', label: 'كاشف أنشط أسهم السيولة ⚡', icon: '⚡', badge: 'حجم استثنائي' },
    { id: 'all_500_universe', label: 'المسح الموسع الشامل 🌐', icon: '🌐', badge: 'عينة كبرى' },
    { id: 'custom', label: 'قائمة مخصصة 🎯', icon: '🎯', badge: 'رموزك' }
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-xl" dir="rtl">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-blue-500/10 border-b border-slate-800/80 px-4 py-2 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-semibold text-emerald-400">رادار مسح الزخم الأمريكي (شموع يومية وتحديث دوري)</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">بيانات مجانية ومفتوحة عبر Yahoo Finance (قد تتضمن تأخيراً 15 دقيقة) ومعادلات كمية صافية</span>
        </div>
        <div className="flex items-center gap-3 text-slate-400 text-xs">
          <div 
            title={
              fastApiDiagnostic 
                ? `محرك بايثون الكمي: ${fastApiDiagnostic.healthy ? 'متصل' : 'غير متصل'}\nتأكيد العمليات الرياضية (pandas-ta): ${fastApiDiagnostic.metricsVerified ? 'نعم (100% دقيق)' : 'جاري الفحص'}\nزمن الاستجابة: ${fastApiDiagnostic.engineLatencyMs ?? fastApiDiagnostic.totalLatencyMs ?? 0}ms\nالختم الزمني: ${fastApiDiagnostic.serverTimestamp || 'لحظي'}`
                : 'محرك بايثون الرياضي'
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] border transition-colors shadow-sm ${
              fastApiHealthy && (!fastApiDiagnostic || fastApiDiagnostic.metricsVerified)
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${fastApiHealthy ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
            <span className="font-black">
              {fastApiHealthy 
                ? `⚡ Python pandas-ta Live ${fastApiDiagnostic?.engineLatencyMs ? `(${fastApiDiagnostic.engineLatencyMs}ms)` : ''}` 
                : 'FastAPI Offline (Fallback Active)'}
            </span>
            {fastApiHealthy && fastApiDiagnostic?.calculationFresh && (
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-bold">
                طازج 100%
              </span>
            )}
          </div>
          {lastUpdated && (
            <span>آخر مسح: <strong className="text-slate-200">{lastUpdated}</strong></span>
          )}
          <button
            onClick={onOpenTruthGuide}
            className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors font-medium bg-amber-500/10 hover:bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>ميثاق الحقيقة والمخاطرة</span>
          </button>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 ring-1 ring-white/20">
            <Flame className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white">ExplosionRadar</h1>
              <span className="bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-bold text-[10px] uppercase px-2 py-0.5 rounded-full shadow-sm">
                Quantitative US Momentum
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              كاشف الزخم الصاروخي والانضغاط السعري المسبق للأسهم الأمريكية
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Mode Switcher Button (Focus Lite vs Comprehensive Mode) */}
          {onToggleFocusLite && (
            <button
              onClick={onToggleFocusLite}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-black rounded-lg transition-all shadow-md cursor-pointer border ${
                focusLiteMode
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 border-emerald-400 shadow-emerald-500/20 scale-[1.02]'
                  : 'bg-slate-800 text-amber-300 border-amber-500/40 hover:bg-slate-700 hover:text-amber-200 shadow-slate-900/50'
              }`}
              title={focusLiteMode ? 'التحويل إلى الوضع الشامل' : 'التحويل إلى وضع التركيز الخفيف فائق السرعة'}
            >
              <Zap className={`w-4 h-4 ${focusLiteMode ? 'fill-slate-950 text-slate-950 animate-bounce' : 'text-amber-400'}`} />
              <span>{focusLiteMode ? '⚡ وضع التركيز الخفيف (مفعل)' : '⚡ تفعيل وضع التركيز الخفيف'}</span>
            </button>
          )}

          {onOpenLatencyDiagnostics && (
            <button
              onClick={onOpenLatencyDiagnostics}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 rounded-lg border border-cyan-500/30 transition shadow-sm cursor-pointer"
              title="فتح لوحة تشخيص زمن استجابة قنوات المسح الـ 20 وكشف الحلقات المعلقة"
            >
              <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>تشخيص السرعة</span>
              {avgObserverLatency !== undefined && avgObserverLatency > 0 && (
                <span className="bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded">
                  {avgObserverLatency}ms
                </span>
              )}
            </button>
          )}

          <button
            onClick={onOpenTradeLog}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg border border-amber-500/30 transition shadow-sm cursor-pointer relative"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>سجل المضاربات</span>
            {tradeCount > 0 && (
              <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                {tradeCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenPython}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg border border-slate-700 transition shadow-sm cursor-pointer"
          >
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span>كود بايثون المجاني</span>
          </button>

          <button
            onClick={onOpenCalculator}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg border border-slate-700 transition shadow-sm cursor-pointer"
          >
            <Calculator className="w-4 h-4 text-amber-400" />
            <span>حاسبة إدارة المخاطر</span>
          </button>

          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 rounded-lg shadow-md shadow-orange-500/20 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'جاري المسح...' : 'تحديث المسح اللحظي'}</span>
          </button>
        </div>
      </div>

      {/* Preset Categories Selector */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2 min-w-max">
          {categories.map(cat => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20 scale-[1.02]'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700/60 hover:bg-slate-700/90 hover:text-white'
                }`}
              >
                <span className="text-sm">{cat.icon}</span>
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                  isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-900 text-slate-400'
                }`}>
                  {cat.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

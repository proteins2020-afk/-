import React, { useState, useMemo } from 'react';
import { TradeLogItem } from '../types';
import {
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  Clock,
  Save,
  X,
  Target,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  BarChart3,
  Scale,
  Zap,
  Split,
  AlertTriangle,
  Award,
  PieChart,
  Layers,
  HelpCircle,
  Calendar,
  Check
} from 'lucide-react';

interface TradeLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  trades: TradeLogItem[];
  onAddTrade: (trade: Omit<TradeLogItem, 'id'>) => void;
  onUpdateTrade: (trade: TradeLogItem) => void;
  onDeleteTrade: (id: string) => void;
  onRefreshPrices?: () => void;
  isRefreshing?: boolean;
  onClearAllTrades?: () => void;
  onLoadDemoTrades?: () => void;
}

export const TradeLogModal: React.FC<TradeLogModalProps> = ({
  isOpen,
  onClose,
  trades,
  onAddTrade,
  onUpdateTrade,
  onDeleteTrade,
  onRefreshPrices,
  isRefreshing,
  onClearAllTrades,
  onLoadDemoTrades
}) => {
  // Modal view tabs: 'JOURNAL' vs 'STATISTICS'
  const [activeTab, setActiveTab] = useState<'JOURNAL' | 'STATISTICS'>('JOURNAL');

  // Filter within journal
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'OPEN' | 'CLOSED'>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTrade, setEditingTrade] = useState<TradeLogItem | null>(null);

  // Form State for new/edit trade
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [entryPrice, setEntryPrice] = useState<string>('');
  const [currentPrice, setCurrentPrice] = useState<string>('');
  const [shares, setShares] = useState<string>('100');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [target1, setTarget1] = useState<string>('');
  const [target2, setTarget2] = useState<string>('');
  const [notes, setNotes] = useState('');

  // Closing trade modal state
  const [closingTrade, setClosingTrade] = useState<TradeLogItem | null>(null);
  const [closeExitPrice, setCloseExitPrice] = useState<string>('');

  // Stock split adjustment state
  const [splittingTrade, setSplittingTrade] = useState<TradeLogItem | null>(null);
  const [splitRatioFrom, setSplitRatioFrom] = useState<string>('1');
  const [splitRatioTo, setSplitRatioTo] = useState<string>('10');
  const [isReverseSplit, setIsReverseSplit] = useState<boolean>(true);

  // Stats tab sorting
  const [statsSortBy, setStatsSortBy] = useState<'pnl' | 'percent' | 'date'>('pnl');

  if (!isOpen) return null;

  // Filtered views for Journal
  const filteredTrades = trades.filter(t => {
    if (filterStatus === 'ALL') return true;
    return t.status === filterStatus;
  });

  const openTrades = trades.filter(t => t.status === 'OPEN');
  const closedTrades = trades.filter(t => t.status === 'CLOSED');

  // Total Open Unrealized PnL
  const openPnL = openTrades.reduce((acc, t) => {
    const diff = t.currentPrice - t.entryPrice;
    return acc + (diff * t.shares);
  }, 0);

  // Total Portfolio Capital Invested currently in open trades
  const totalOpenCapital = openTrades.reduce((acc, t) => acc + (t.entryPrice * t.shares), 0);

  // =========================================================================
  // Detailed Strategy Performance Metrics on CLOSED Trades (from localStorage)
  // =========================================================================
  const closedCalculations = useMemo(() => {
    return closedTrades.map(t => {
      const exit = t.exitPrice !== undefined ? t.exitPrice : t.currentPrice;
      const diff = exit - t.entryPrice;
      const pnlDollars = diff * t.shares;
      const pnlPercent = t.entryPrice > 0 ? (diff / t.entryPrice) * 100 : 0;
      const hitTarget1 = t.target1 && exit >= t.target1;
      const hitTarget2 = t.target2 && exit >= t.target2;
      const stoppedOut = t.stopLoss && exit <= t.stopLoss;

      return {
        trade: t,
        exit,
        pnlDollars,
        pnlPercent,
        isWin: pnlDollars > 0,
        isLoss: pnlDollars < 0,
        isBreakeven: pnlDollars === 0,
        hitTarget1,
        hitTarget2,
        stoppedOut
      };
    });
  }, [closedTrades]);

  // Total Realized PnL
  const realizedPnL = closedCalculations.reduce((acc, c) => acc + c.pnlDollars, 0);

  // Wins vs Losses vs Breakeven
  const winningTrades = closedCalculations.filter(c => c.isWin);
  const losingTrades = closedCalculations.filter(c => c.isLoss);
  const breakevenTrades = closedCalculations.filter(c => c.isBreakeven);
  const totalClosedCount = closedTrades.length;

  // 1. Win Rate (%)
  const winRateNum = totalClosedCount > 0 ? (winningTrades.length / totalClosedCount) * 100 : 0;
  const lossRateNum = totalClosedCount > 0 ? (losingTrades.length / totalClosedCount) * 100 : 0;
  const breakevenRateNum = totalClosedCount > 0 ? (breakevenTrades.length / totalClosedCount) * 100 : 0;
  const winRate = winRateNum.toFixed(1);

  // 2. Average Profit on Winning Trades ($ and %)
  const totalGainDollars = winningTrades.reduce((acc, c) => acc + c.pnlDollars, 0);
  const avgWinDollars = winningTrades.length > 0 ? totalGainDollars / winningTrades.length : 0;
  const avgWinPercent = winningTrades.length > 0
    ? winningTrades.reduce((acc, c) => acc + c.pnlPercent, 0) / winningTrades.length
    : 0;

  // 3. Average Loss on Losing Trades ($ and %)
  const totalLossDollars = losingTrades.reduce((acc, c) => acc + Math.abs(c.pnlDollars), 0);
  const avgLossDollars = losingTrades.length > 0 ? totalLossDollars / losingTrades.length : 0;
  const avgLossPercent = losingTrades.length > 0
    ? Math.abs(losingTrades.reduce((acc, c) => acc + c.pnlPercent, 0) / losingTrades.length)
    : 0;

  // 4. Max Realized Profit & Max Realized Loss
  const maxWinTrade = winningTrades.length > 0
    ? winningTrades.reduce((prev, curr) => curr.pnlDollars > prev.pnlDollars ? curr : prev, winningTrades[0])
    : null;

  const maxLossTrade = losingTrades.length > 0
    ? losingTrades.reduce((prev, curr) => curr.pnlDollars < prev.pnlDollars ? curr : prev, losingTrades[0])
    : null;

  // 5. Profit Factor (Gross Profits / Gross Losses)
  const profitFactor = totalLossDollars > 0 
    ? (totalGainDollars / totalLossDollars).toFixed(2)
    : (totalGainDollars > 0 ? '∞' : '0.00');

  // 6. Payoff Ratio (Avg Win / Avg Loss)
  const payoffRatio = avgLossDollars > 0 ? (avgWinDollars / avgLossDollars).toFixed(2) : (avgWinDollars > 0 ? '∞' : '0.00');

  // 7. Expectancy per Trade ($) = (WinRate * AvgWin) - (LossRate * AvgLoss)
  const expectancy = totalClosedCount > 0 ? (realizedPnL / totalClosedCount).toFixed(2) : '0.00';

  // 8. Target Hit Rates
  const target1Hits = closedCalculations.filter(c => c.hitTarget1).length;
  const target1HitRate = totalClosedCount > 0 ? ((target1Hits / totalClosedCount) * 100).toFixed(0) : '0';

  // Sorted closed trades for stats table
  const sortedClosedForStats = useMemo(() => {
    const arr = [...closedCalculations];
    if (statsSortBy === 'pnl') return arr.sort((a, b) => b.pnlDollars - a.pnlDollars);
    if (statsSortBy === 'percent') return arr.sort((a, b) => b.pnlPercent - a.pnlPercent);
    if (statsSortBy === 'date') {
      return arr.sort((a, b) => (b.trade.exitDate || '').localeCompare(a.trade.exitDate || ''));
    }
    return arr;
  }, [closedCalculations, statsSortBy]);

  const resetForm = () => {
    setTicker('');
    setName('');
    setEntryPrice('');
    setCurrentPrice('');
    setShares('100');
    setStopLoss('');
    setTarget1('');
    setTarget2('');
    setNotes('');
    setEditingTrade(null);
    setShowAddForm(false);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const ep = parseFloat(entryPrice);
    const cp = parseFloat(currentPrice) || ep;
    const sh = parseInt(shares) || 100;
    const sl = parseFloat(stopLoss) || Number((ep * 0.95).toFixed(2));
    const t1 = parseFloat(target1) || Number((ep * 1.15).toFixed(2));
    const t2 = parseFloat(target2) || Number((ep * 1.30).toFixed(2));

    if (!ticker.trim() || isNaN(ep) || ep <= 0) {
      alert('يرجى كتابة رمز السهم وتحديد سعر دخول صحيح.');
      return;
    }

    if (editingTrade) {
      onUpdateTrade({
        ...editingTrade,
        ticker: ticker.toUpperCase().trim(),
        name: name || ticker.toUpperCase().trim(),
        entryPrice: ep,
        currentPrice: cp,
        shares: sh,
        stopLoss: sl,
        target1: t1,
        target2: t2,
        notes
      });
    } else {
      onAddTrade({
        ticker: ticker.toUpperCase().trim(),
        name: name || ticker.toUpperCase().trim(),
        entryPrice: ep,
        currentPrice: cp,
        shares: sh,
        stopLoss: sl,
        target1: t1,
        target2: t2,
        status: 'OPEN',
        entryDate: new Date().toISOString().split('T')[0],
        notes
      });
    }
    resetForm();
  };

  const startEdit = (t: TradeLogItem) => {
    setEditingTrade(t);
    setTicker(t.ticker);
    setName(t.name);
    setEntryPrice(t.entryPrice.toString());
    setCurrentPrice(t.currentPrice.toString());
    setShares(t.shares.toString());
    setStopLoss(t.stopLoss.toString());
    setTarget1(t.target1.toString());
    setTarget2(t.target2.toString());
    setNotes(t.notes || '');
    setShowAddForm(true);
    setActiveTab('JOURNAL');
  };

  const handleCloseTradeSubmit = () => {
    if (!closingTrade) return;
    const exit = parseFloat(closeExitPrice);
    if (isNaN(exit) || exit <= 0) {
      alert('يرجى تحديد سعر خروج صحيح.');
      return;
    }
    onUpdateTrade({
      ...closingTrade,
      status: 'CLOSED',
      exitPrice: exit,
      exitDate: new Date().toISOString().split('T')[0]
    });
    setClosingTrade(null);
    setCloseExitPrice('');
  };

  const handleApplyStockSplit = () => {
    if (!splittingTrade) return;
    const fromVal = parseFloat(splitRatioFrom);
    const toVal = parseFloat(splitRatioTo);
    if (isNaN(fromVal) || isNaN(toVal) || fromVal <= 0 || toVal <= 0) {
      alert('يرجى إدخال نسبة تجزئة صحيحة.');
      return;
    }

    let multiplier = 1;
    if (isReverseSplit) {
      // Reverse Split: e.g. 1-for-10 -> Shares divide by 10, Prices multiply by 10
      multiplier = toVal / fromVal;
      const newShares = Math.max(1, Math.floor(splittingTrade.shares / multiplier));
      const newEntry = Number((splittingTrade.entryPrice * multiplier).toFixed(2));
      const newCurrent = Number((splittingTrade.currentPrice * multiplier).toFixed(2));
      const newStop = Number((splittingTrade.stopLoss * multiplier).toFixed(2));
      const newT1 = Number((splittingTrade.target1 * multiplier).toFixed(2));
      const newT2 = Number((splittingTrade.target2 * multiplier).toFixed(2));

      onUpdateTrade({
        ...splittingTrade,
        shares: newShares,
        entryPrice: newEntry,
        currentPrice: newCurrent,
        stopLoss: newStop,
        target1: newT1,
        target2: newT2,
        notes: `${splittingTrade.notes || ''} [تم تعديل تجزئة عكسية 1:${multiplier}]`.trim()
      });
    } else {
      // Forward Split: e.g. 2-for-1 -> Shares multiply by 2, Prices divide by 2
      multiplier = toVal / fromVal;
      const newShares = Math.floor(splittingTrade.shares * multiplier);
      const newEntry = Number((splittingTrade.entryPrice / multiplier).toFixed(2));
      const newCurrent = Number((splittingTrade.currentPrice / multiplier).toFixed(2));
      const newStop = Number((splittingTrade.stopLoss / multiplier).toFixed(2));
      const newT1 = Number((splittingTrade.target1 / multiplier).toFixed(2));
      const newT2 = Number((splittingTrade.target2 / multiplier).toFixed(2));

      onUpdateTrade({
        ...splittingTrade,
        shares: newShares,
        entryPrice: newEntry,
        currentPrice: newCurrent,
        stopLoss: newStop,
        target1: newT1,
        target2: newT2,
        notes: `${splittingTrade.notes || ''} [تم تعديل تجزئة أمامية ${multiplier}:1]`.trim()
      });
    }

    setSplittingTrade(null);
  };

  const handleReopenTrade = (t: TradeLogItem) => {
    onUpdateTrade({
      ...t,
      status: 'OPEN',
      exitPrice: undefined,
      exitDate: undefined
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto" dir="rtl">
      <div className="bg-slate-900 border border-slate-700/90 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 shadow-lg shadow-orange-500/20 font-bold">
              <BookOpen className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white">سجل الصفقات والإحصائيات الكمية</h2>
                <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded">
                  Trade Journal & Quant Analytics
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                تتبع نتائج الصفقات المحفوظة محلياً، وحساب معدل الفوز (Win Rate) ومتوسط الربح مقابل الخسارة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onRefreshPrices && (
              <button
                onClick={onRefreshPrices}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition cursor-pointer"
                title="تحديث الأسعار اللحظية للصفقات المفتوحة"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">تحديث الأسعار</span>
              </button>
            )}
            <button
              onClick={() => {
                resetForm();
                setShowAddForm(true);
                setActiveTab('JOURNAL');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة صفقة</span>
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <div className="bg-slate-950 px-4 sm:px-6 pt-3 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('JOURNAL')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === 'JOURNAL'
                  ? 'bg-slate-900 text-amber-400 border-amber-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>سجل الصفقات (Journal)</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                activeTab === 'JOURNAL' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
              }`}>
                {trades.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('STATISTICS')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === 'STATISTICS'
                  ? 'bg-slate-900 text-purple-400 border-purple-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900/50'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-purple-400" />
              <span>إحصائيات الأداء ومعدل النجاح (Analytics)</span>
              {totalClosedCount > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  winRateNum >= 50 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-purple-500/20 text-purple-300'
                }`}>
                  {winRate}% فوز
                </span>
              )}
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-slate-400 pb-2">
            <span>تخزين محلي: <strong className="text-slate-200 font-mono">localStorage</strong></span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: STATISTICS & PERFORMANCE ANALYTICS (تبويب الإحصائيات) */}
        {/* ========================================================================= */}
        {activeTab === 'STATISTICS' && (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 scrollbar-thin">
            
            {/* Top Stat Banner */}
            <div className="bg-gradient-to-r from-purple-950/40 via-slate-900 to-slate-900 border border-purple-500/30 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <span>تقرير الأداء الإحصائي المتكامل للصفقات المغلقة</span>
                    <span className="text-xs px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded border border-purple-500/30 font-mono">
                      Quant Evaluator
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    حسابات رياضية دقيقة مستخرجة لحظياً من قاعدة بيانات السجل المحلي (<strong className="text-slate-300">localStorage</strong>)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">الصفقات المغلقة المفحوصة:</span>
                  <span className="text-base font-black text-white font-mono">{totalClosedCount} صفقة</span>
                </div>
                <div className="h-7 w-px bg-slate-800" />
                <div>
                  <span className="text-slate-400 block text-[10px]">المراكز المفتوحة حالياً:</span>
                  <span className="text-base font-black text-amber-400 font-mono">{openTrades.length} صفقة</span>
                </div>
              </div>
            </div>

            {/* Core 4 Big Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* 1. Win Rate Card */}
              <div className="bg-slate-950/90 border border-purple-500/30 p-4 rounded-2xl relative overflow-hidden shadow-sm">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span className="font-bold flex items-center gap-1.5 text-purple-300">
                    <Percent className="w-4 h-4" />
                    <span>معدل نجاح الصفقات (Win Rate)</span>
                  </span>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className={`text-3xl font-black font-mono ${
                    winRateNum >= 50 ? 'text-emerald-400' : 'text-purple-300'
                  }`}>
                    {winRate}%
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    ({winningTrades.length} فوز / {totalClosedCount} مغلقة)
                  </span>
                </div>

                {/* Progress bar breakdown */}
                <div className="mt-3 space-y-1.5">
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-500" 
                      style={{ width: `${winRateNum}%` }} 
                      title={`صفقات رابحة: ${winningTrades.length}`}
                    />
                    <div 
                      className="bg-slate-600 h-full transition-all duration-500" 
                      style={{ width: `${breakevenRateNum}%` }} 
                      title={`صفقات متعادلة: ${breakevenTrades.length}`}
                    />
                    <div 
                      className="bg-rose-500 h-full transition-all duration-500" 
                      style={{ width: `${lossRateNum}%` }} 
                      title={`صفقات خاسرة: ${losingTrades.length}`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span className="text-emerald-400 font-bold">{winningTrades.length} رابحة</span>
                    {breakevenTrades.length > 0 && <span className="text-slate-400">{breakevenTrades.length} تعادل</span>}
                    <span className="text-rose-400 font-bold">{losingTrades.length} خاسرة</span>
                  </div>
                </div>
              </div>

              {/* 2. Avg Win vs Avg Loss Card */}
              <div className="bg-slate-950/90 border border-slate-800 p-4 rounded-2xl shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span className="font-bold flex items-center gap-1.5 text-amber-300">
                    <Scale className="w-4 h-4" />
                    <span>متوسط الربح مقابل الخسارة</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="bg-emerald-950/30 border border-emerald-500/20 p-2 rounded-xl">
                    <span className="text-[10px] text-emerald-400 font-semibold block">متوسط الربح (Avg Win)</span>
                    <span className="text-sm font-black text-emerald-300 font-mono block mt-0.5">
                      +${avgWinDollars.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-emerald-400/80 font-bold font-mono">
                      (+{avgWinPercent.toFixed(1)}%)
                    </span>
                  </div>

                  <div className="bg-rose-950/30 border border-rose-500/20 p-2 rounded-xl">
                    <span className="text-[10px] text-rose-400 font-semibold block">متوسط الخسارة (Avg Loss)</span>
                    <span className="text-sm font-black text-rose-300 font-mono block mt-0.5">
                      -${avgLossDollars.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-rose-400/80 font-bold font-mono">
                      (-{avgLossPercent.toFixed(1)}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>نسبة العائد للمخاطرة (Payoff):</span>
                  <strong className="text-amber-400 font-mono text-xs">{payoffRatio}:1</strong>
                </div>
              </div>

              {/* 3. Profit Factor Card */}
              <div className="bg-slate-950/90 border border-slate-800 p-4 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span className="font-bold flex items-center gap-1.5 text-emerald-300">
                    <TrendingUp className="w-4 h-4" />
                    <span>عامل الربحية (Profit Factor)</span>
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mt-2">
                  <span className={`text-3xl font-black font-mono ${
                    parseFloat(profitFactor) >= 1.5 || profitFactor === '∞' ? 'text-emerald-400' : parseFloat(profitFactor) >= 1.0 ? 'text-amber-400' : 'text-rose-400'
                  }`}>
                    {profitFactor}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 bg-slate-800 rounded text-slate-300">
                    {parseFloat(profitFactor) >= 2.0 || profitFactor === '∞' ? 'استراتيجية ممتازة' : parseFloat(profitFactor) >= 1.0 ? 'استراتيجية رابحة' : 'تحتاج ضبط إدارة المخاطر'}
                  </span>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                  <div className="flex justify-between">
                    <span>إجمالي الأرباح المحققة:</span>
                    <span className="text-emerald-400 font-mono font-bold">+${totalGainDollars.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>إجمالي الخسائر المحققة:</span>
                    <span className="text-rose-400 font-mono font-bold">-${totalLossDollars.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* 4. Expectancy per Trade */}
              <div className="bg-slate-950/90 border border-slate-800 p-4 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span className="font-bold flex items-center gap-1.5 text-blue-300">
                    <Zap className="w-4 h-4" />
                    <span>القيمة الرياضية المتوقعة للصفقة</span>
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mt-2">
                  <span className={`text-3xl font-black font-mono ${
                    parseFloat(expectancy) >= 0 ? 'text-blue-400' : 'text-rose-400'
                  }`}>
                    {parseFloat(expectancy) >= 0 ? '+' : ''}${expectancy}
                  </span>
                  <span className="text-[10px] text-slate-400">/ صفقة</span>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                  <span>المعادلة الرياضية: <code className="text-slate-300">(Win% × AvgWin) - (Loss% × AvgLoss)</code></span>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {parseFloat(expectancy) > 0 ? '✅ التوقع إيجابي؛ الحساب ينمو إحصائياً مع زيادة عدد الصفقات.' : '⚠️ التوقع سلبي؛ راجع وقف الخسارة.'}
                  </p>
                </div>
              </div>

            </div>

            {/* Financial Overview & Best/Worst Trades */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              
              {/* Net PnL & Capital Summary */}
              <div className="bg-slate-950/90 border border-slate-800 p-4 rounded-2xl space-y-3">
                <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-amber-400" />
                  <span>ملخص رأس المال والأرباح</span>
                </h4>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                    <span className="text-slate-400">صافي الربح المحقق (Realized PnL):</span>
                    <span className={`text-sm font-black font-mono ${realizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {realizedPnL >= 0 ? '+' : ''}${realizedPnL.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                    <span className="text-slate-400">الأرباح العائمة (Open Unrealized):</span>
                    <span className={`text-sm font-black font-mono ${openPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {openPnL >= 0 ? '+' : ''}${openPnL.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                    <span className="text-slate-400">السيولة المقيدة حالياً (Open Capital):</span>
                    <span className="text-sm font-black text-white font-mono">
                      ${totalOpenCapital.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                    <span className="text-slate-400">معدل تحقيق الهدف الأول (Target 1):</span>
                    <span className="text-sm font-bold text-teal-400 font-mono">{target1HitRate}% ({target1Hits}/{totalClosedCount})</span>
                  </div>
                </div>
              </div>

              {/* Best Executed Trade */}
              <div className="bg-slate-950/90 border border-emerald-500/30 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-400" />
                    <span>أفضل صفقة منفذة (Best Winning Trade)</span>
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-bold">Top Winner</span>
                </div>

                {maxWinTrade ? (
                  <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-black text-white font-mono">${maxWinTrade.trade.ticker}</span>
                      <span className="text-base font-black text-emerald-400 font-mono">
                        +${maxWinTrade.pnlDollars.toFixed(2)} (+{maxWinTrade.pnlPercent.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                      <div>الدخول: <strong className="text-slate-200 font-mono">${maxWinTrade.trade.entryPrice}</strong></div>
                      <div>الخروج: <strong className="text-emerald-300 font-mono">${maxWinTrade.exit}</strong></div>
                      <div>الأسهم: <strong className="text-slate-200 font-mono">{maxWinTrade.trade.shares}</strong></div>
                      <div>الإغلاق: <strong className="text-slate-200">{maxWinTrade.trade.exitDate || 'N/A'}</strong></div>
                    </div>
                    {maxWinTrade.trade.notes && (
                      <p className="text-[11px] text-slate-400 italic bg-slate-900 p-1.5 rounded line-clamp-2">
                        {maxWinTrade.trade.notes}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="py-6 text-center text-slate-500 text-xs">لا توجد صفقات رابحة مغلقة مسجلة حتى الآن</div>
                )}
              </div>

              {/* Worst / Max Loss Trade */}
              <div className="bg-slate-950/90 border border-rose-500/30 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-rose-400 uppercase tracking-wider flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span>أكبر تراجع محقق (Max Drawdown Trade)</span>
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 bg-rose-500/20 text-rose-300 rounded font-bold">Max Loss</span>
                </div>

                {maxLossTrade ? (
                  <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-black text-white font-mono">${maxLossTrade.trade.ticker}</span>
                      <span className="text-base font-black text-rose-400 font-mono">
                        -${Math.abs(maxLossTrade.pnlDollars).toFixed(2)} (-{Math.abs(maxLossTrade.pnlPercent).toFixed(1)}%)
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                      <div>الدخول: <strong className="text-slate-200 font-mono">${maxLossTrade.trade.entryPrice}</strong></div>
                      <div>الخروج: <strong className="text-rose-300 font-mono">${maxLossTrade.exit}</strong></div>
                      <div>الأسهم: <strong className="text-slate-200 font-mono">{maxLossTrade.trade.shares}</strong></div>
                      <div>الإغلاق: <strong className="text-slate-200">{maxLossTrade.trade.exitDate || 'N/A'}</strong></div>
                    </div>
                    {maxLossTrade.trade.notes && (
                      <p className="text-[11px] text-slate-400 italic bg-slate-900 p-1.5 rounded line-clamp-2">
                        {maxLossTrade.trade.notes}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="py-6 text-center text-slate-500 text-xs">لا توجد صفقات خاسرة مغلقة مسجلة</div>
                )}
              </div>

            </div>

            {/* Closed Trades Analytical Ledger */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-400" />
                    <span>سجل الصفقات المغلقة المصنفة حسب الأداء</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    مراجعة كافة الصفقات التي تم إغلاقها لتحديد نقاط القوة والضعف في التنفيذ
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">ترتيب حسب:</span>
                  <button
                    onClick={() => setStatsSortBy('pnl')}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      statsSortBy === 'pnl' ? 'bg-purple-500 text-slate-950' : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    الربح بالدولار
                  </button>
                  <button
                    onClick={() => setStatsSortBy('percent')}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      statsSortBy === 'percent' ? 'bg-purple-500 text-slate-950' : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    النسبة المئوية
                  </button>
                  <button
                    onClick={() => setStatsSortBy('date')}
                    className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                      statsSortBy === 'date' ? 'bg-purple-500 text-slate-950' : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    التاريخ
                  </button>
                </div>
              </div>

              {sortedClosedForStats.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs space-y-2">
                  <p>لا توجد صفقات مغلقة حالياً لاحتساب الإحصائيات.</p>
                  {onLoadDemoTrades && (
                    <button
                      onClick={onLoadDemoTrades}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition shadow cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>تحميل صفقات تجريبية نموذجية لفحص الإحصائيات</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-800 text-[11px]">
                        <th className="py-2.5 px-3">السهم</th>
                        <th className="py-2.5 px-3">الكمية</th>
                        <th className="py-2.5 px-3">سعر الدخول</th>
                        <th className="py-2.5 px-3">سعر الخروج</th>
                        <th className="py-2.5 px-3">تاريخ الإغلاق</th>
                        <th className="py-2.5 px-3">النتيجة ($)</th>
                        <th className="py-2.5 px-3">النتيجة (%)</th>
                        <th className="py-2.5 px-3">التقييم</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {sortedClosedForStats.map(({ trade, exit, pnlDollars, pnlPercent, isWin, isLoss }) => (
                        <tr key={trade.id} className="hover:bg-slate-900/50 transition">
                          <td className="py-2.5 px-3 font-bold text-white">${trade.ticker}</td>
                          <td className="py-2.5 px-3 text-slate-300">{trade.shares}</td>
                          <td className="py-2.5 px-3 text-slate-300">${trade.entryPrice.toFixed(2)}</td>
                          <td className="py-2.5 px-3 text-slate-300">${exit.toFixed(2)}</td>
                          <td className="py-2.5 px-3 text-slate-400 font-sans text-[11px]">{trade.exitDate || trade.entryDate}</td>
                          <td className={`py-2.5 px-3 font-black ${isWin ? 'text-emerald-400' : isLoss ? 'text-rose-400' : 'text-slate-400'}`}>
                            {isWin ? '+' : ''}{pnlDollars.toFixed(2)}
                          </td>
                          <td className={`py-2.5 px-3 font-black ${isWin ? 'text-emerald-400' : isLoss ? 'text-rose-400' : 'text-slate-400'}`} dir="ltr">
                            {isWin ? '+' : ''}{pnlPercent.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-3 font-sans">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isWin ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              isLoss ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {isWin ? 'صفقة رابحة' : isLoss ? 'صفقة خاسرة' : 'تعادل'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: TRADES JOURNAL LIST & ENTRY FORM (سجل الصفقات) */}
        {/* ========================================================================= */}
        {activeTab === 'JOURNAL' && (
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 scrollbar-thin">
            
            {/* Quick Metrics Bar at top of Journal */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">معدل الفوز (Win Rate):</span>
                  <span className="text-lg font-black text-purple-400 font-mono">{winRate}%</span>
                </div>
                <Percent className="w-4 h-4 text-purple-400" />
              </div>

              <div className="flex items-center justify-between border-r border-slate-800 pr-3">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">متوسط الربح / الخسارة:</span>
                  <span className="text-xs font-black font-mono block text-amber-300">
                    +${avgWinDollars.toFixed(1)} / -${avgLossDollars.toFixed(1)}
                  </span>
                </div>
                <Scale className="w-4 h-4 text-amber-400" />
              </div>

              <div className="flex items-center justify-between border-r border-slate-800 pr-3">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">صافي الأرباح المحققة:</span>
                  <span className={`text-base font-black font-mono ${realizedPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {realizedPnL >= 0 ? '+' : ''}${realizedPnL.toFixed(2)}
                  </span>
                </div>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>

              <div className="flex items-center justify-between border-r border-slate-800 pr-3">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">الأرباح العائمة (المفتوحة):</span>
                  <span className={`text-base font-black font-mono ${openPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {openPnL >= 0 ? '+' : ''}${openPnL.toFixed(2)} ({openTrades.length})
                  </span>
                </div>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
            </div>

            {/* Add / Edit Trade Form */}
            {showAddForm && (
              <form onSubmit={handleSaveForm} className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-amber-500/40 shadow-xl space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                    <Edit2 className="w-4 h-4" />
                    <span>{editingTrade ? `تعديل بيانات صفقة: ${editingTrade.ticker}` : 'تسجيل صفقة مضاربة جديدة'}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-slate-400 hover:text-white text-xs cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {/* Ticker */}
                  <div>
                    <label className="text-slate-300 font-bold block mb-1">رمز السهم (Ticker) *</label>
                    <input
                      type="text"
                      required
                      value={ticker}
                      onChange={(e) => setTicker(e.target.value.toUpperCase())}
                      placeholder="مثال: SOUN, HOLO"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono uppercase focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {/* Company Name */}
                  <div>
                    <label className="text-slate-300 font-bold block mb-1">اسم الشركة (اختياري)</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: SoundHound AI"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {/* Entry Price */}
                  <div>
                    <label className="text-slate-300 font-bold block mb-1">سعر الدخول ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={entryPrice}
                      onChange={(e) => setEntryPrice(e.target.value)}
                      placeholder="5.20"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {/* Number of Shares */}
                  <div>
                    <label className="text-slate-300 font-bold block mb-1">عدد الأسهم (Shares) *</label>
                    <input
                      type="number"
                      required
                      value={shares}
                      onChange={(e) => setShares(e.target.value)}
                      placeholder="100"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {/* Current Price */}
                  <div>
                    <label className="text-slate-300 font-bold block mb-1">السعر الحالي ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={currentPrice}
                      onChange={(e) => setCurrentPrice(e.target.value)}
                      placeholder="نفس سعر الدخول إن لم يتغير"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {/* Stop Loss */}
                  <div>
                    <label className="text-rose-400 font-bold block mb-1">وقف الخسارة ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={stopLoss}
                      onChange={(e) => setStopLoss(e.target.value)}
                      placeholder="4.90"
                      className="w-full bg-slate-900 border border-rose-500/40 rounded-lg px-3 py-2 text-rose-300 font-mono focus:border-rose-500 focus:outline-none"
                    />
                  </div>

                  {/* Target 1 */}
                  <div>
                    <label className="text-emerald-400 font-bold block mb-1">الهدف الأول ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={target1}
                      onChange={(e) => setTarget1(e.target.value)}
                      placeholder="6.00"
                      className="w-full bg-slate-900 border border-emerald-500/40 rounded-lg px-3 py-2 text-emerald-300 font-mono focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Target 2 */}
                  <div>
                    <label className="text-teal-400 font-bold block mb-1">الهدف الثاني ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={target2}
                      onChange={(e) => setTarget2(e.target.value)}
                      placeholder="7.50"
                      className="w-full bg-slate-900 border border-teal-500/40 rounded-lg px-3 py-2 text-teal-300 font-mono focus:border-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-slate-300 font-bold block mb-1 text-xs">ملاحظات الصفقة واستراتيجية الدخول</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="سبب الدخول: انضغاط تذبذب TTM Squeeze مع اختراق شمعة 5 دقائق بحجم RVOL 3.5x"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{editingTrade ? 'حفظ التعديلات' : 'حفظ الصفقة في السجل'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Close Trade Sub-Modal Prompt */}
            {closingTrade && (
              <div className="p-4 bg-slate-950 border border-emerald-500/50 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>إغلاق وجني أرباح/خسارة صفقة {closingTrade.ticker}</span>
                  </h4>
                  <button onClick={() => setClosingTrade(null)} className="text-slate-400 hover:text-white text-xs">
                    إلغاء
                  </button>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex-1">
                    <label className="text-slate-300 font-bold block mb-1">حدد سعر الخروج النهائي ($):</label>
                    <input
                      type="number"
                      step="0.01"
                      autoFocus
                      value={closeExitPrice}
                      onChange={(e) => setCloseExitPrice(e.target.value)}
                      placeholder={closingTrade.currentPrice.toString()}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleCloseTradeSubmit}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg transition shadow cursor-pointer"
                    >
                      تأكيد إغلاق الصفقة
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Stock Split / Reverse Split Sub-Modal */}
            {splittingTrade && (
              <div className="p-4 bg-slate-950 border border-amber-500/50 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
                    <Split className="w-4 h-4" />
                    <span>تعديل تجزئة الأسهم (Stock Split) لصفقة {splittingTrade.ticker}</span>
                  </h4>
                  <button onClick={() => setSplittingTrade(null)} className="text-slate-400 hover:text-white text-xs">
                    إلغاء
                  </button>
                </div>
                
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>حماية من الأرباح/الخسائر الوهمية: يتم تعديل عدد الأسهم وسعر الدخول والأهداف وفق النسبة الرسمية.</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-slate-300 font-bold block mb-1">نوع التجزئة:</label>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => setIsReverseSplit(true)}
                        className={`px-2 py-1.5 text-xs font-bold rounded border transition ${
                          isReverseSplit ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-900 text-slate-400 border-slate-700'
                        }`}
                      >
                        عكسية (1:X)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsReverseSplit(false)}
                        className={`px-2 py-1.5 text-xs font-bold rounded border transition ${
                          !isReverseSplit ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-900 text-slate-400 border-slate-700'
                        }`}
                      >
                        أمامية (X:1)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-300 font-bold block mb-1">نسبة التجزئة (Ratio To):</label>
                    <input
                      type="number"
                      value={splitRatioTo}
                      onChange={(e) => setSplitRatioTo(e.target.value)}
                      placeholder="10"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={handleApplyStockSplit}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition shadow cursor-pointer"
                    >
                      تطبيق تعديل التجزئة
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setFilterStatus('ALL')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    filterStatus === 'ALL'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  الكل ({trades.length})
                </button>
                <button
                  onClick={() => setFilterStatus('OPEN')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    filterStatus === 'OPEN'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  الصفقات المفتوحة ({openTrades.length})
                </button>
                <button
                  onClick={() => setFilterStatus('CLOSED')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    filterStatus === 'CLOSED'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  الصفقات المغلقة ({closedTrades.length})
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                {trades.length > 0 && onClearAllTrades && (
                  <button
                    onClick={onClearAllTrades}
                    className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 px-2.5 py-1 rounded border border-rose-500/20 text-xs transition cursor-pointer flex items-center gap-1"
                    title="مسح كافة الصفقات لبدء سجل جديد فارغ"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>مسح السجل</span>
                  </button>
                )}
                {trades.length === 0 && onLoadDemoTrades && (
                  <button
                    onClick={onLoadDemoTrades}
                    className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 px-2.5 py-1 rounded border border-purple-500/30 text-xs transition cursor-pointer flex items-center gap-1"
                    title="تحميل صفقات نموذجية لتجربة وفحص لوحة التقييم"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>تحميل صفقات تجريبية (Demo)</span>
                  </button>
                )}
                <span className="text-slate-400">
                  المعروض: <strong className="text-white">{filteredTrades.length}</strong>
                </span>
              </div>
            </div>

            {/* Trades List / Table */}
            {filteredTrades.length === 0 ? (
              <div className="py-12 text-center bg-slate-950/40 border border-slate-800 rounded-xl space-y-3">
                <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
                <h4 className="text-sm font-bold text-white">لا توجد صفقات مسجلة في هذا القسم</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  يمكنك حفظ أي سهم تراه من شاشة الرادار مباشرة بالضغط على "حفظ بالسجل"، أو النقر على "إضافة صفقة" بالأعلى.
                </p>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    onClick={() => {
                      resetForm();
                      setShowAddForm(true);
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition cursor-pointer"
                  >
                    إضافة صفقة يدوية
                  </button>
                  {onLoadDemoTrades && (
                    <button
                      onClick={onLoadDemoTrades}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-purple-400 text-xs font-bold rounded-lg border border-slate-700 transition cursor-pointer"
                    >
                      تجربة صفقات نموذجية
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTrades.map(trade => {
                  const isOpen = trade.status === 'OPEN';
                  const effectivePrice = isOpen ? trade.currentPrice : (trade.exitPrice ?? trade.currentPrice);
                  const pnlPerShare = effectivePrice - trade.entryPrice;
                  const totalPnL = pnlPerShare * trade.shares;
                  const pnlPercent = ((pnlPerShare / trade.entryPrice) * 100);
                  const isProfitable = totalPnL >= 0;

                  return (
                    <div
                      key={trade.id}
                      className={`p-4 rounded-xl border transition-all ${
                        isOpen
                          ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                          : 'bg-slate-950/70 border-slate-850 opacity-90'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        
                        {/* Left: Ticker & Main Stats */}
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 font-black text-sm text-white flex items-center justify-center">
                            {trade.ticker}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-white text-base">{trade.ticker}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                isOpen
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                  : 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}>
                                {isOpen ? 'مركز مفتوح' : 'صفقة مغلقة'}
                              </span>
                              <span className="text-xs text-slate-400">{trade.shares} سهم</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                              <span>الدخول: <strong className="text-slate-200 font-mono">${(trade.entryPrice ?? 0).toFixed(2)}</strong></span>
                              <span>|</span>
                              <span>{isOpen ? 'الحالي: ' : 'الخروج: '} <strong className="text-slate-200 font-mono">${(effectivePrice ?? 0).toFixed(2)}</strong></span>
                              <span>|</span>
                              <span>تاريخ الدخول: {trade.entryDate}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Profit/Loss Display & Actions */}
                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <div className="text-right">
                            <div className={`text-base font-black flex items-center justify-end gap-1 ${
                              isProfitable ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {isProfitable ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                              <span>{isProfitable ? '+' : ''}{(totalPnL ?? 0).toFixed(2)}</span>
                              <span className="text-xs font-bold" dir="ltr">({isProfitable ? '+' : ''}{(pnlPercent ?? 0).toFixed(2)}%)</span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {isOpen ? 'ربح/خسارة لحظية' : `مغلقة بتاريخ ${trade.exitDate || ''}`}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1.5">
                            {isOpen ? (
                              <button
                                onClick={() => {
                                  setClosingTrade(trade);
                                  setCloseExitPrice(trade.currentPrice.toString());
                                }}
                                className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-bold transition cursor-pointer"
                                title="إغلاق الصفقة وجني النتيجة"
                              >
                                إغلاق الصفقة
                              </button>
                            ) : (
                              <button
                                onClick={() => handleReopenTrade(trade)}
                                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition cursor-pointer"
                                title="إعادة فتح الصفقة"
                              >
                                إعادة فتح
                              </button>
                            )}

                            <button
                              onClick={() => {
                                setSplittingTrade(trade);
                                setIsReverseSplit(true);
                                setSplitRatioFrom('1');
                                setSplitRatioTo('10');
                              }}
                              className="p-1.5 text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg transition cursor-pointer"
                              title="تعديل التجزئة (Split / Reverse Split)"
                            >
                              <Split className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => startEdit(trade)}
                              className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition cursor-pointer"
                              title="تعديل الصفقة"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                if (confirm(`هل أنت متأكد من حذف صفقة ${trade.ticker} من السجل؟`)) {
                                onDeleteTrade(trade.id);
                                }
                              }}
                              className="p-1.5 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition cursor-pointer"
                              title="حذف الصفقة"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                        </div>

                      </div>

                      {/* Setup Levels Summary */}
                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3 text-rose-400" />
                            <span>الوقف: <strong className="text-rose-300 font-mono">${trade.stopLoss}</strong></span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Target className="w-3 h-3 text-emerald-400" />
                            <span>الهدف 1: <strong className="text-emerald-300 font-mono">${trade.target1}</strong></span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Target className="w-3 h-3 text-teal-400" />
                            <span>الهدف 2: <strong className="text-teal-300 font-mono">${trade.target2}</strong></span>
                          </span>
                        </div>

                        {trade.notes && (
                          <span className="text-slate-400 italic bg-slate-950 px-2 py-0.5 rounded border border-slate-800 line-clamp-1 max-w-md">
                            ملاحظة: {trade.notes}
                          </span>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>يتم حفظ وتحديث كافة بيانات الصفقات والإحصائيات تلقائياً في <strong className="text-slate-300 font-mono">localStorage</strong>.</span>
          </div>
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

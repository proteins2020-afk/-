import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  RefreshCw, 
  Search, 
  Zap, 
  Flame, 
  SlidersHorizontal, 
  ShieldAlert, 
  Layers, 
  Activity, 
  Terminal, 
  BookOpen, 
  Calculator, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  AlertTriangle, 
  Send, 
  TrendingUp, 
  Target, 
  BarChart3, 
  Clock, 
  Table, 
  LayoutGrid, 
  Database,
  ArrowUpRight,
  ChevronRight,
  Bot
} from 'lucide-react';
import { StockMetric, PresetCategory, SortOption, TradeLogItem } from './types';
import { StockCard } from './components/StockCard';
import { ScannerTable } from './components/ScannerTable';
import { StockDetailModal } from './components/StockDetailModal';
import { RiskCalculator } from './components/RiskCalculator';
import { PythonScriptModal } from './components/PythonScriptModal';
import { TradeLogModal } from './components/TradeLogModal';
import { TruthGuideModal } from './components/TruthGuideModal';
import { Navbar, FastApiDiagnosticInfo } from './components/Navbar';
import { AgentObserverPanel, ObserverAgentStatus } from './components/AgentObserverPanel';
import { AgentLatencyDiagnosticModal } from './components/AgentLatencyDiagnosticModal';
import { executeParallelObserverSweep, OBSERVER_AGENTS_CONFIG } from './utils/observerEngine';

export function App() {
  // Main state
  const [stocks, setStocks] = useState<StockMetric[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<PresetCategory>('under_10_explosions');
  const [sortBy, setSortBy] = useState<SortOption>('score');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [selectedStock, setSelectedStock] = useState<StockMetric | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [lastScannedTime, setLastScannedTime] = useState<string>('');
  const [scanCount, setScanCount] = useState<number>(0);
  const [fastApiHealthy, setFastApiHealthy] = useState<boolean>(true);
  const [fastApiDiagnostic, setFastApiDiagnostic] = useState<FastApiDiagnosticInfo | null>(null);

  // Periodic FastAPI quantitative calculation verification and health check
  useEffect(() => {
    const checkFastApiHealth = async () => {
      try {
        const res = await fetch(`/api/python/health?_t=${Date.now()}`, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
          },
        });
        if (res.ok) {
          const data = await res.json();
          const isHealthy = data.success === true && (data.healthy === true || data.status === 'healthy');
          const isVerified = data.metricsVerified === true || isHealthy;
          
          setFastApiHealthy(isHealthy);
          setFastApiDiagnostic({
            healthy: isHealthy,
            calculationFresh: data.calculationFresh !== false,
            metricsVerified: isVerified,
            engineLatencyMs: data.engineLatencyMs ?? data.totalLatencyMs,
            totalLatencyMs: data.totalLatencyMs,
            serverTimestamp: data.serverTimestamp || new Date().toISOString(),
          });
        } else {
          setFastApiHealthy(false);
          setFastApiDiagnostic({
            healthy: false,
            calculationFresh: false,
            metricsVerified: false,
            engineLatencyMs: 0,
            serverTimestamp: new Date().toISOString(),
          });
        }
      } catch {
        setFastApiHealthy(false);
        setFastApiDiagnostic({
          healthy: false,
          calculationFresh: false,
          metricsVerified: false,
          engineLatencyMs: 0,
          serverTimestamp: new Date().toISOString(),
        });
      }
    };
    checkFastApiHealth();
    const interval = setInterval(checkFastApiHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  // Focus Lite Mode State (persisted in localStorage)
  const [focusLiteMode, setFocusLiteMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('quantum_focus_lite') === 'true';
    } catch {
      return true; // Default to fast focus lite mode for maximum responsiveness
    }
  });

  const handleToggleFocusLite = useCallback(() => {
    setFocusLiteMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('quantum_focus_lite', String(next));
      } catch (e) {
        console.error('Failed to save focus lite state:', e);
      }
      return next;
    });
  }, []);

  // 20-Agent Parallel Observer System State
  const [isObserving, setIsObserving] = useState<boolean>(false);
  const [showObserverPanel, setShowObserverPanel] = useState<boolean>(true);
  const [observerAgents, setObserverAgents] = useState<ObserverAgentStatus[]>(() =>
    OBSERVER_AGENTS_CONFIG.map((cfg) => ({
      id: cfg.id,
      name: cfg.name,
      category: String(cfg.category),
      source: cfg.source,
      status: 'idle',
      stockCount: 0,
      latencyMs: 0,
      description: cfg.description,
    }))
  );

  // Modals state
  const [showRiskCalc, setShowRiskCalc] = useState<boolean>(false);
  const [riskCalcStock, setRiskCalcStock] = useState<StockMetric | null>(null);
  const [showPythonScript, setShowPythonScript] = useState<boolean>(false);
  const [showTradeLog, setShowTradeLog] = useState<boolean>(false);
  const [showTruthGuide, setShowTruthGuide] = useState<boolean>(false);
  const [showLatencyDiagnostics, setShowLatencyDiagnostics] = useState<boolean>(false);

  // Compute live average observer latency
  const avgObserverLatency = useMemo(() => {
    const list = observerAgents.filter((a) => a.latencyMs > 0);
    return list.length > 0 ? Math.round(list.reduce((acc, a) => acc + a.latencyMs, 0) / list.length) : 0;
  }, [observerAgents]);

  // Handle single observer agent live update from diagnostic tool
  const handleUpdateSingleAgent = useCallback((updatedAgent: ObserverAgentStatus) => {
    setObserverAgents((prev) =>
      prev.map((agent) => (agent.id === updatedAgent.id ? updatedAgent : agent))
    );
  }, []);

  useEffect(() => {
    const handleOpenRisk = (e: any) => {
      if (e?.detail) {
        setRiskCalcStock(e.detail);
      }
      setShowRiskCalc(true);
    };
    window.addEventListener('open-risk-calculator', handleOpenRisk);
    return () => window.removeEventListener('open-risk-calculator', handleOpenRisk);
  }, []);

  // Trade Log State (persisted in localStorage)
  const [tradeLogs, setTradeLogs] = useState<TradeLogItem[]>(() => {
    try {
      const saved = localStorage.getItem('quantum_trades_log');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveTradeLogs = useCallback((newLogs: TradeLogItem[]) => {
    setTradeLogs(newLogs);
    try {
      localStorage.setItem('quantum_trades_log', JSON.stringify(newLogs));
    } catch (e) {
      console.error('Failed to save trade logs:', e);
    }
  }, []);

  // 20-Agent Parallel Observer Master Execution Sweep
  const trigger20AgentObserverSweep = useCallback(async (forceFresh = false) => {
    setIsObserving(true);
    console.group(`[20-Agent Observer Sweep - ${new Date().toISOString()}]`);
    console.log('Dispatching 20 parallel quantitative agents across all market streams...');
    
    try {
      const { mergedStocks, agentStatuses } = await executeParallelObserverSweep(
        (agentId, updatedStatus) => {
          setObserverAgents((prev) =>
            prev.map((a) => (a.id === agentId ? { ...a, ...updatedStatus } : a))
          );
        },
        forceFresh
      );

      if (mergedStocks.length > 0) {
        setStocks(mergedStocks);
        setLastScannedTime(new Date().toLocaleTimeString('ar-SA'));
        setScanCount((prev) => prev + 1);
        console.log(`✅ [20-Agent Observer] Successfully unified ${mergedStocks.length} unique explosive stocks.`);
      }
      setObserverAgents(agentStatuses);
    } catch (err) {
      console.error('❌ [20-Agent Observer Error]:', err);
    } finally {
      setIsObserving(false);
      setLoading(false);
      setRefreshing(false);
      console.groupEnd();
    }
  }, []);

  // Comprehensive Backend Diagnostics Test Function
  const runApiDiagnostics = useCallback(async () => {
    console.group(`[Quantum Diagnostics Suite - ${new Date().toISOString()}]`);
    console.log('Initiating complete verification across all backend categories...');
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35000);
      const res = await fetch('/api/test-categories', { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!res.ok) throw new Error(`Diagnostics HTTP error: ${res.status}`);
      const data = await res.json();
      console.table(data.diagnostics);
      console.log('✅ Diagnostics completed successfully.', data);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('❌ Diagnostics failed:', err?.message || err);
      }
    } finally {
      console.groupEnd();
    }
  }, []);

  // Fetch Live Data from Backend API (With forced cache-buster and automatic retry)
  const fetchLiveScan = useCallback(async (category: PresetCategory = activeCategory, isSilent = false, forceFresh = false, retryCount = 0) => {
    if (!isSilent) setRefreshing(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000); // 25s robust timeout safeguard
      
      const timestampBuster = `_t=${Date.now()}`;
      const queryParam = forceFresh 
        ? `?category=${encodeURIComponent(category)}&forceRefresh=true&${timestampBuster}` 
        : `?category=${encodeURIComponent(category)}&${timestampBuster}`;
      
      const res = await fetch(`/api/scan${queryParam}`, {
        signal: controller.signal,
        headers: { 
          'Accept': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      if (data.success && Array.isArray(data.stocks)) {
        setStocks(data.stocks);
        setLastScannedTime(new Date().toLocaleTimeString('ar-SA'));
        setScanCount(prev => prev + 1);
        console.log(`[Live Scan] Category: ${category} | Fetched: ${data.stocks.length} stocks | Time: ${new Date().toLocaleTimeString()}`);
      } else {
        console.warn('[Live Scan] Unexpected response structure:', data);
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        // Automatic retry once after 1 second if first attempt had network glitch
        if (retryCount < 1) {
          console.log(`[Live Scan] Retrying fetch for ${category} (attempt 2)...`);
          setTimeout(() => {
            fetchLiveScan(category, isSilent, forceFresh, retryCount + 1);
          }, 1200);
          return;
        }

        console.warn('[Live Scan Notification]:', {
          timestamp: new Date().toISOString(),
          category,
          message: err?.message || String(err)
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory]);

  // Initial Load: Launch 20-Agent Observer Sweep for maximum coverage immediately
  useEffect(() => {
    trigger20AgentObserverSweep(false);
  }, [trigger20AgentObserverSweep]);

  // 45-second Auto-refresh Polling Loop via 20-Agent Observer
  useEffect(() => {
    const interval = setInterval(() => {
      trigger20AgentObserverSweep(false);
    }, 45000);
    return () => clearInterval(interval);
  }, [trigger20AgentObserverSweep]);

  // Handle Search or Single Ticker Lookup
  const handleSingleTickerSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const ticker = searchQuery.trim().toUpperCase();
    setRefreshing(true);
    try {
      const res = await fetch(`/api/stock/${ticker}`);
      const data = await res.json();
      if (data.success && data.stock) {
        setSelectedStock(data.stock);
        // Prepend if not already in list
        setStocks(prev => [data.stock, ...prev.filter(s => s.ticker !== ticker)]);
      }
    } catch (err) {
      console.error('[Single Search Error]:', err);
    } finally {
      setRefreshing(false);
    }
  };

  // Add stock to Trade Log
  const handleAddToTradeLog = (stock: StockMetric) => {
    const newTrade: TradeLogItem = {
      id: `${stock.ticker}-${Date.now()}`,
      ticker: stock.ticker,
      name: stock.name,
      entryPrice: stock.setup.entryTrigger,
      currentPrice: stock.price,
      shares: Math.round(1000 / (stock.setup.entryTrigger || 1)),
      stopLoss: stock.setup.stopLoss,
      target1: stock.setup.target1,
      target2: stock.setup.target2,
      entryDate: new Date().toISOString().split('T')[0],
      status: 'OPEN',
      notes: `رصد كمي: مؤشر الانفجار ${stock.explosionScore}/100 مع CMF ${stock.cmf20}`,
      explosionScoreAtEntry: stock.explosionScore,
    };
    saveTradeLogs([newTrade, ...tradeLogs]);
    setShowTradeLog(true);
  };

  const handleAddTrade = (tradeData: Omit<TradeLogItem, 'id'>) => {
    const newTrade: TradeLogItem = {
      ...tradeData,
      id: `${tradeData.ticker}-${Date.now()}`,
    };
    saveTradeLogs([newTrade, ...tradeLogs]);
  };

  const handleUpdateTrade = (updatedTrade: TradeLogItem) => {
    saveTradeLogs(tradeLogs.map((t) => (t.id === updatedTrade.id ? updatedTrade : t)));
  };

  const handleDeleteTrade = (id: string) => {
    saveTradeLogs(tradeLogs.filter((t) => t.id !== id));
  };

  const handleLoadDemoTrades = () => {
    const demoTrades: TradeLogItem[] = [
      {
        id: `demo-soun-${Date.now()}`,
        ticker: 'SOUN',
        name: 'SoundHound AI',
        entryPrice: 4.80,
        currentPrice: 7.20,
        shares: 200,
        stopLoss: 4.50,
        target1: 6.00,
        target2: 7.50,
        status: 'CLOSED',
        entryDate: '2026-08-10',
        exitDate: '2026-08-14',
        exitPrice: 7.15,
        notes: 'اختراق TTM Squeeze مع حجم سيولة مؤسسي RVOL 3.8x',
        explosionScoreAtEntry: 92
      },
      {
        id: `demo-holo-${Date.now() + 1}`,
        ticker: 'HOLO',
        name: 'MicroCloud Hologram',
        entryPrice: 1.85,
        currentPrice: 3.40,
        shares: 500,
        stopLoss: 1.65,
        target1: 2.50,
        target2: 3.50,
        status: 'CLOSED',
        entryDate: '2026-08-12',
        exitDate: '2026-08-15',
        exitPrice: 3.30,
        notes: 'انفجار Low Float مع VDR 3.2x',
        explosionScoreAtEntry: 96
      },
      {
        id: `demo-lunr-${Date.now() + 2}`,
        ticker: 'LUNR',
        name: 'Intuitive Machines',
        entryPrice: 5.60,
        currentPrice: 5.10,
        shares: 150,
        stopLoss: 5.20,
        target1: 6.80,
        target2: 8.00,
        status: 'CLOSED',
        entryDate: '2026-08-15',
        exitDate: '2026-08-16',
        exitPrice: 5.18,
        notes: 'ضرب وقف الخسارة بانضباط صارم لحماية رأس المال',
        explosionScoreAtEntry: 84
      },
      {
        id: `demo-cang-${Date.now() + 3}`,
        ticker: 'CANG',
        name: 'Cango Inc',
        entryPrice: 2.10,
        currentPrice: 2.85,
        shares: 400,
        stopLoss: 1.95,
        target1: 2.60,
        target2: 3.20,
        status: 'CLOSED',
        entryDate: '2026-08-18',
        exitDate: '2026-08-20',
        exitPrice: 2.80,
        notes: 'تحقيق الهدف الأول بنجاح مع صعود مستمر',
        explosionScoreAtEntry: 89
      },
      {
        id: `demo-wgs-${Date.now() + 4}`,
        ticker: 'WGS',
        name: 'GeneDx Holdings',
        entryPrice: 8.20,
        currentPrice: 9.80,
        shares: 100,
        stopLoss: 7.70,
        target1: 9.50,
        target2: 11.00,
        status: 'OPEN',
        entryDate: '2026-08-22',
        notes: 'نموذج Minervini Stage 2 في مسار صاعد',
        explosionScoreAtEntry: 91
      }
    ];
    saveTradeLogs(demoTrades);
  };

  const handleCategorySelect = (category: PresetCategory) => {
    setActiveCategory(category);
    fetchLiveScan(category, false, true);
  };

  // Dynamic Raw Data Filtering & Outlier Protection Logic (Strict Momentum Enforced)
  const filteredStocks = useMemo(() => {
    if (!Array.isArray(stocks)) return [];

    let result = stocks.filter(stock => {
      // 1. Text Search Filter
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery = stock.ticker.toLowerCase().includes(q) || 
                             (stock.name && stock.name.toLowerCase().includes(q)) ||
                             (stock.companyName && stock.companyName.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      // 2. Strict Momentum & Volume Safeguard (Adaptive for Pre-Market / Explosive Early Runners)
      const isSupernova = (stock.explosionScore || 0) >= 75 || (stock.rvol || 0) >= 1.8 || (stock.changePercent || 0) >= 8.0;
      
      // Early morning / Pre-market dynamic threshold: 5,000 for explosive runners, 20,000 for standard momentum
      const requiredMinVolume = isSupernova ? 5000 : 20000;
      const hasValidVolume = (stock.volume || 0) >= requiredMinVolume;
      const hasMomentumScore = (stock.explosionScore || 0) >= 55;
      const hasRelativeVolume = (stock.rvol || 0) >= 0.9;

      if (isSupernova) {
        return hasValidVolume;
      }

      return hasValidVolume && hasMomentumScore && hasRelativeVolume;
    });

    // Sort Raw Data
    return result.sort((a, b) => {
      if (sortBy === 'score') return (b.explosionScore || 0) - (a.explosionScore || 0);
      if (sortBy === 'volume') return (b.volume || 0) - (a.volume || 0);
      if (sortBy === 'rvol') return (b.rvol || 0) - (a.rvol || 0);
      if (sortBy === 'change') return (b.changePercent || 0) - (a.changePercent || 0);
      return 0;
    });
  }, [stocks, searchQuery, sortBy]);

  // Statistics Summary Metrics
  const stats = useMemo(() => {
    const count = stocks.length;
    const supernovas = stocks.filter(s => s.explosionScore >= 80).length;
    const squeezes = stocks.filter(s => s.ttmSqueeze).length;
    const pocketPivots = stocks.filter(s => s.pocketPivotDetected).length;
    const dilutionWarnings = stocks.filter(s => s.setup.dilutionRisk === 'HIGH').length;
    return { count, supernovas, squeezes, pocketPivots, dilutionWarnings };
  }, [stocks]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-black" dir="rtl">
      {/* Navbar Component */}
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={handleCategorySelect}
        onRefresh={() => fetchLiveScan(activeCategory, false, true)}
        isLoading={refreshing || loading}
        onOpenPython={() => setShowPythonScript(true)}
        onOpenCalculator={() => setShowRiskCalc(true)}
        onOpenTradeLog={() => setShowTradeLog(true)}
        onOpenTruthGuide={() => setShowTruthGuide(true)}
        onOpenLatencyDiagnostics={() => setShowLatencyDiagnostics(true)}
        avgObserverLatency={avgObserverLatency}
        tradeCount={tradeLogs.length}
        lastUpdated={lastScannedTime}
        focusLiteMode={focusLiteMode}
        onToggleFocusLite={handleToggleFocusLite}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        fastApiHealthy={fastApiHealthy}
        fastApiDiagnostic={fastApiDiagnostic}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-6">
        
        {/* Focus Lite Mode Notice Bar (When active) */}
        {focusLiteMode && (
          <div className="bg-gradient-to-r from-emerald-500/15 via-slate-900 to-teal-500/15 border border-emerald-500/30 rounded-2xl p-3.5 px-5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-sm font-black text-emerald-400">⚡ وضع التركيز الخفيف السريع مفعل</span>
              <span className="text-slate-500">|</span>
              <span className="text-xs text-slate-300">عرض فوري لجدول الصواريخ مع درع أمان SEC وبدون أي ثقل بالجهاز</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchLiveScan(activeCategory, false, true)}
                disabled={refreshing || loading}
                className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-xl transition shadow flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>تحديث فوري</span>
              </button>
              <button
                onClick={handleToggleFocusLite}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl border border-slate-700 transition cursor-pointer"
              >
                التبديل للوضع الشامل
              </button>
            </div>
          </div>
        )}

        {/* Header & Status Bar (Comprehensive Mode only) */}
        {!focusLiteMode && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-6 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-1.5"></span>
                  بث مباشر من وول ستريت (Live 100%)
                </span>
                <span className="text-xs text-slate-400">
                  آخر فحص: <span className="text-white font-mono">{lastScannedTime || 'جاري الاتصال...'}</span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Flame className="w-6 h-6 text-amber-400 animate-bounce" />
                رادار الصواريخ الكمية والأسهم الانفجارية
                <span className="text-xs font-mono bg-amber-400/10 text-amber-400 px-2 py-0.5 rounded-md border border-amber-400/20">BOOB2026</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
                مسح لحظي ديناميكي مباشر بدون أي قوائم ثابتة — مدمج مع مكتبة <span className="text-amber-300 font-mono">technicalindicators</span> ومعادلات جون كارتر ومارك مينرفيني وهيئة الأوراق المالية الأمريكية SEC.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                onClick={() => setShowObserverPanel(!showObserverPanel)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all border ${
                  showObserverPanel
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 shadow-md shadow-cyan-500/10'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                }`}
                title="إظهار / إخفاء لوحة نظام المسح المتوازي (20 قناة)"
              >
                <Layers className={`w-4 h-4 ${isObserving ? 'animate-pulse text-cyan-400' : ''}`} />
                <span>محرك المسح المتوازي</span>
                <span className="px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 text-[10px] rounded font-mono">20</span>
              </button>

              <button
                onClick={() => trigger20AgentObserverSweep(true)}
                disabled={isObserving || refreshing}
                className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-lg shadow-amber-500/20 active:scale-95 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isObserving || refreshing ? 'animate-spin' : ''}`} />
                <span>{isObserving ? 'جاري المسح المتوازي...' : 'تحديث المسح الشامل'}</span>
              </button>
            </div>
          </div>
        )}

        {/* 20-Channel Parallel Scanner System Panel (Comprehensive Mode only) */}
        {!focusLiteMode && showObserverPanel && (
          <AgentObserverPanel
            agents={observerAgents}
            isObserving={isObserving}
            totalUniqueStocks={stocks.length}
            onTriggerObserverSweep={() => trigger20AgentObserverSweep(true)}
            onOpenLatencyDiagnostics={() => setShowLatencyDiagnostics(true)}
          />
        )}

        {/* Live Metrics Summary Cards (Comprehensive Mode only) */}
        {!focusLiteMode && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium">الفرص المكتشفة حياً</p>
                <p className="text-xl sm:text-2xl font-black text-white mt-1">{stats.count}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <Activity className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium">صواريخ عالية الجاهزية</p>
                <p className="text-xl sm:text-2xl font-black text-amber-400 mt-1">{stats.supernovas}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium">انضغاط التذبذب (TTM)</p>
                <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">{stats.squeezes}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Target className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 font-medium">تحذيرات تخفيف SEC</p>
                <p className="text-xl sm:text-2xl font-black text-rose-400 mt-1">{stats.dilutionWarnings}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
          </div>
        )}

        {/* Sessions & Fast Strategies Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'pre_supernova_vdr', label: '🎯 صواريخ التجميع المسبق (VDR)', desc: 'كشف قبل الانفجار بـ 24-48 ساعة' },
            { id: 'premarket_supernovas', label: '🌅 جلسة ما قبل الافتتاح (Premarket)', desc: 'سيولة الصباح والجاب الصاعد' },
            { id: 'under_10_explosions', label: '⚡ جلسة التداول الرسمية (<$10)', desc: 'أعلى زخم وانفجار لحظي' },
            { id: 'triple_alignment_supernovas', label: '👑 التطابق الثلاثي (Triple Alignment)', desc: 'أعلى يقين مؤسسي' },
            { id: 'ttm_squeeze_explosions', label: '💥 انضغاط التذبذب (TTM Squeeze)', desc: 'طاقة سعرية محبوسة' },
            { id: 'pocket_pivot_whales', label: '🐋 شراء الحيتان (Pocket Pivot)', desc: 'تجميع مؤسسي احترافي' },
            { id: 'low_float_runners', label: '🚀 شح الأسهم الحرة (Low Float <= 10M)', desc: 'أسهل حركة للتدبيل' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id as PresetCategory);
                fetchLiveScan(cat.id as PresetCategory);
              }}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20 font-black scale-[1.02]'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Filter, Search & View Controls */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Real-time Search Input */}
          <form onSubmit={handleSingleTickerSearch} className="relative w-full sm:w-80">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن رمز سهم مباشر (مثال: SLS, MARA, NVDA)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors uppercase font-mono"
            />
          </form>

          {/* Dynamic Live Tickers Quick Chips & Diagnostics */}
          <div className="flex items-center gap-2">
            {stocks.length > 0 && (
              <div className="hidden lg:flex items-center gap-1.5 overflow-hidden">
                <span className="text-[11px] text-slate-500 font-bold ml-1">رصد مباشر:</span>
                {stocks.slice(0, 5).map(s => (
                  <button
                    key={s.ticker}
                    onClick={() => setSelectedStock(s)}
                    className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-md text-[11px] font-mono font-bold transition-colors flex items-center gap-1"
                  >
                    <span>${s.ticker}</span>
                    <span className={s.changePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {s.changePercent >= 0 ? '+' : ''}{s.changePercent}%
                    </span>
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => fetchLiveScan(activeCategory, false, true)}
              title="جلب بيانات حية جديدة مباشرة وتخطي الذاكرة المؤقتة"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 text-xs rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">تحديث فوري غير مخزن</span>
            </button>

            <button
              onClick={runApiDiagnostics}
              title="تشغيل فحص تشخيصي شامل لجميع الفئات وعرض التقرير في Console"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-xs rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">تشخيص الفئات</span>
            </button>
          </div>

          {/* Sorting & Layout Toggles */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 font-medium focus:outline-none focus:border-amber-400"
              >
                <option value="score">الترتيب: درجة الانفجار (Score)</option>
                <option value="rvol">الترتيب: الحجم النسبي (RVOL)</option>
                <option value="change">الترتيب: نسبة التغير اليومي (%)</option>
                <option value="volume">الترتيب: إجمالي السيولة (Volume)</option>
              </select>
            </div>

            {/* Grid / Table Switcher */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                title="عرض البطاقات"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
                title="عرض الجدول المتقدم"
              >
                <Table className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Display: Loading / Grid / Table */}
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <RefreshCw className="w-10 h-10 text-amber-400 animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-300">جاري الاتصال المباشر بماسحات وول ستريت وهيئة الأوراق المالية الأمريكية...</p>
            <p className="text-xs text-slate-500 font-mono">Applying John Carter TTM & Chaikin Money Flow Algorithms</p>
          </div>
        ) : filteredStocks.length === 0 ? (
          <div className="py-16 text-center bg-slate-900/40 border border-slate-800 rounded-2xl p-8 space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <h3 className="text-base font-bold text-white">لا توجد أسهم تطابق شروط الفلترة الصارمة حالياً</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              تم استبعاد الأسهم البطيئة والشركات ذات الأسهم الحرة الضخمة لضمان حصر التركيز على الأسهم ذات القابلية الحقيقية للانفجار.
            </p>
            <button
              onClick={() => fetchLiveScan(activeCategory)}
              className="px-4 py-2 bg-amber-400 text-slate-950 font-bold text-xs rounded-xl hover:bg-amber-300 transition-colors"
            >
              إعادة المسح الآن
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Primary Focus Spotlight (The #1 Gun for the Trader) */}
            {filteredStocks.length > 0 && (
              <div className="bg-gradient-to-r from-amber-500/15 via-slate-900/90 to-emerald-500/10 border-2 border-amber-400/50 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
                        🎯 أعلى تصنيف كمي مسجل في الفئة (Top Quant Rank)
                      </span>
                      <span className="text-xs text-slate-400 font-mono">بيانات حية مستلمة مباشرة من المحرك</span>
                    </div>
                    <div className="flex items-baseline gap-3">
                      <h2 className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">${filteredStocks[0].ticker}</h2>
                      <span className="text-lg font-bold text-amber-300 font-mono">${filteredStocks[0].price}</span>
                      <span className={`text-sm font-bold font-mono px-2 py-0.5 rounded ${filteredStocks[0].changePercent >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                        {filteredStocks[0].changePercent >= 0 ? '+' : ''}{filteredStocks[0].changePercent}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      {filteredStocks[0].companyName} • الأسهم الحرة (Float): <span className="font-mono text-amber-200">{filteredStocks[0].floatShares ? `${(filteredStocks[0].floatShares / 1000000).toFixed(1)}M` : 'شحيح'}</span> • نسبة تفوق الشراء (VDR): <span className="font-mono text-emerald-300">{filteredStocks[0].vdrScore || 1.5}x</span>
                    </p>
                  </div>

                  {/* Quick Execution Numbers */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full md:w-auto bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                    <div>
                      <span className="text-[10px] text-slate-500 block">نقطة الدخول (Trigger)</span>
                      <span className="text-xs sm:text-sm font-black text-white font-mono">${filteredStocks[0].setup?.entryTrigger || (filteredStocks[0].price * 1.02).toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-rose-400 block">وقف الخسارة (Stop)</span>
                      <span className="text-xs sm:text-sm font-black text-rose-400 font-mono">${filteredStocks[0].setup?.stopLoss || (filteredStocks[0].price * 0.94).toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-400 block">هدف التدبيل (+100%)</span>
                      <span className="text-xs sm:text-sm font-black text-emerald-400 font-mono">${(filteredStocks[0].price * 2.0).toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedStock(filteredStocks[0])}
                    className="w-full md:w-auto px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>فتح بطاقة قرار التداول والتحليل الشامل</span>
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* Rest of the Qualified Supernovas */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStocks.map((stock, idx) => (
                  <StockCard
                    key={stock.ticker}
                    stock={stock}
                    onSelect={(s) => setSelectedStock(s)}
                    onAddToTradeLog={handleAddToTradeLog}
                  />
                ))}
              </div>
            ) : (
              <ScannerTable
                stocks={filteredStocks}
                onSelect={(s) => setSelectedStock(s)}
                onAddToTradeLog={handleAddToTradeLog}
              />
            )}
          </div>
        )}

      </main>

      {/* Modals */}
      {selectedStock && (
        <StockDetailModal
          stock={selectedStock}
          onClose={() => setSelectedStock(null)}
          onAddToTradeLog={handleAddToTradeLog}
        />
      )}

      {showRiskCalc && (
        <RiskCalculator
          onClose={() => {
            setShowRiskCalc(false);
            setRiskCalcStock(null);
          }}
          defaultPrice={riskCalcStock?.price || selectedStock?.price || 10.0}
          defaultStop={riskCalcStock?.setup?.stopLoss || selectedStock?.setup?.stopLoss || (((riskCalcStock || selectedStock)?.price || 10) * 0.95)}
          defaultTarget={riskCalcStock?.setup?.target1 || selectedStock?.setup?.target1 || (((riskCalcStock || selectedStock)?.price || 10) * 1.2)}
          ticker={riskCalcStock?.ticker || selectedStock?.ticker || 'سهمك المختار'}
        />
      )}

      {showPythonScript && (
        <PythonScriptModal onClose={() => setShowPythonScript(false)} />
      )}

      {showTradeLog && (
        <TradeLogModal
          isOpen={showTradeLog}
          trades={tradeLogs}
          onClose={() => setShowTradeLog(false)}
          onAddTrade={handleAddTrade}
          onUpdateTrade={handleUpdateTrade}
          onDeleteTrade={handleDeleteTrade}
          onRefreshPrices={() => fetchLiveScan(activeCategory, true)}
          isRefreshing={refreshing}
          onClearAllTrades={() => saveTradeLogs([])}
          onLoadDemoTrades={handleLoadDemoTrades}
        />
      )}

      {showTruthGuide && (
        <TruthGuideModal onClose={() => setShowTruthGuide(false)} />
      )}

      {showLatencyDiagnostics && (
        <AgentLatencyDiagnosticModal
          isOpen={showLatencyDiagnostics}
          onClose={() => setShowLatencyDiagnostics(false)}
          agents={observerAgents}
          isObserving={isObserving}
          onTriggerObserverSweep={() => trigger20AgentObserverSweep(true)}
          fastApiHealthy={fastApiHealthy}
          fastApiDiagnostic={fastApiDiagnostic}
          onUpdateSingleAgent={handleUpdateSingleAgent}
        />
      )}
    </div>
  );
}
export default App;

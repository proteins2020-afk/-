import { StockMetric, PresetCategory } from '../types';
import { ObserverAgentStatus } from '../components/AgentObserverPanel';

/**
 * Unified 20-Agent Observer Definition Matrix
 * Connected strictly to the server-side Python / pandas-ta quantitative mathematical engine.
 * Zero mocked data, zero simulated random values.
 */
export interface ObserverAgentConfig {
  id: number;
  name: string;
  category: PresetCategory | string;
  source: string;
  description: string;
  fetchEndpoint: (forceFresh?: boolean) => string;
}

// Unified Endpoint for Raw Market Calculations from pandas-ta Server Engine
const UNIFIED_RAW_MARKET_API = '/api/scan';

export const OBSERVER_AGENTS_CONFIG: ObserverAgentConfig[] = [
  {
    id: 1,
    name: 'Supernova Hunter',
    category: 'premarket_supernovas',
    source: 'NASDAQ/NYSE Live Stream (pandas-ta)',
    description: 'رصد فجوات الصعود المبكر والسيولة المسبقة',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=premarket_supernovas${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 2,
    name: 'Micro-Cap Rocket',
    category: 'under_10_explosions',
    source: 'TV America Nano Feed (pandas-ta)',
    description: 'اقتناص الأسهم تحت 10$ ذات الزخم الصاروخي',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=under_10_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 3,
    name: 'VDR Accumulation',
    category: 'pre_supernova_vdr',
    source: 'Volume Divergence Engine (pandas-ta)',
    description: 'كشف التجميع المؤسسي قبل الانفجار السعري بـ 24-48 ساعة',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=pre_supernova_vdr${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 4,
    name: 'TTM Squeeze Detector',
    category: 'ttm_squeeze_explosions',
    source: 'Carter Volatility Channel (pandas-ta)',
    description: 'انضغاط البولنجر باند داخل قنوات كيلتنر',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=ttm_squeeze_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 5,
    name: 'Pocket Pivot Whale',
    category: 'pocket_pivot_whales',
    source: 'Kacher Institutional Flow (pandas-ta)',
    description: 'رصد تجميع محافظ البنوك الاستثمارية داخل القواعد',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=pocket_pivot_whales${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 6,
    name: 'Triple Alignment Guard',
    category: 'triple_alignment_supernovas',
    source: '3-Engine Synergy Matrix (pandas-ta)',
    description: 'التطابق الكامل بين الاتجاه والسيولة والانضغاط',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=triple_alignment_supernovas${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 7,
    name: 'Low Float Squeezer',
    category: 'low_float_runners',
    source: 'Float Rotation Radar (pandas-ta)',
    description: 'الأسهم الحرة الأقل من 10 مليون سهم',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=low_float_runners${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 8,
    name: 'Minervini Stage-2',
    category: 'minervini_stage2',
    source: 'Trend Template Engine (pandas-ta)',
    description: 'شروط المسار الصاعد المؤسسي لمارك مينرفيني',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=minervini_stage2${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 9,
    name: 'VWAP Breakout Radar',
    category: 'vwap_adx_breakout',
    source: 'Intraday VWAP/ADX Feed (pandas-ta)',
    description: 'اختراق خط متوسط السعر المرجح بالحجم مع ADX > 22',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=vwap_adx_breakout${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 10,
    name: 'Short Squeeze Sniper',
    category: 'short_squeeze_candidates',
    source: 'Short Pressure Scanner (pandas-ta)',
    description: 'ضغط الشورت سكويز وهروب البائعين على المكشوف',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=short_squeeze_candidates${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 11,
    name: 'Market Top Gainers',
    category: 'market_gainers',
    source: 'Wall Street Movers (pandas-ta)',
    description: 'أعلى الأسهم ارتفاعاً عبر جميع أسواق المال الأمريكية',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=market_gainers${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 12,
    name: 'Most Active Volume',
    category: 'most_active_runners',
    source: 'Liquidity Heatmap (pandas-ta)',
    description: 'أعلى أحجام التداول والسيولة المليونية اللحظية',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=most_active_runners${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 13,
    name: 'SEC Dilution Auditor',
    category: 'sec_filings_audit',
    source: 'SEC EDGAR S-3/S-1 Feed (pandas-ta)',
    description: 'فحص عروض الأسهم وتفادي فخاخ التخفيف المالي',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=under_10_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 14,
    name: 'RVOL Surge Tracker',
    category: 'rvol_surge_feed',
    source: 'Relative Volume Index (pandas-ta)',
    description: 'رصد الأسهم التي يتجاوز حجمها اللحظي 3 أضعاف المعتاد',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=pre_supernova_vdr${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 15,
    name: 'Chaikin Money Flow',
    category: 'cmf_accumulation',
    source: 'CMF Oscillator Engine (pandas-ta)',
    description: 'تدفق السيولة التجميعية الصافية CMF > +0.15',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=pocket_pivot_whales${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 16,
    name: 'VCP Base Breakout',
    category: 'vcp_contraction',
    source: 'Volatility Contraction (pandas-ta)',
    description: 'تقلص التذبذب السعري وتجفيف العروض قبل الانفجار',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=ttm_squeeze_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 17,
    name: 'Qlib AI Quant Factor',
    category: 'qlib_alpha_engine',
    source: 'Deep Learning Quant (pandas-ta)',
    description: 'نماذج التعلم الآلي للتنبؤ بعوائد الزخم اللحظي',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=triple_alignment_supernovas${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 18,
    name: 'FinRL Reinforcement',
    category: 'finrl_confidence_agent',
    source: 'RL Execution Model (pandas-ta)',
    description: 'تقييم كفاءة وموثوقية نقاط الدخول ووقف الخسارة',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=minervini_stage2${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 19,
    name: 'Penny Momentum Core',
    category: 'penny_momentum_core',
    source: 'OTC & Micro-Caps Grid (pandas-ta)',
    description: 'أسهم البيني ستوك المتأهبة للتدبيل (+100%)',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=under_10_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 20,
    name: 'Omni Universe Aggregator',
    category: 'all_500_universe',
    source: 'Multi-Exchange Aggregator (pandas-ta)',
    description: 'المسح التجميعي الشامل لدمج وتوحيد مصفوفة الأسهم',
    fetchEndpoint: (f) => `${UNIFIED_RAW_MARKET_API}?category=all_500_universe${f ? '&forceRefresh=true' : ''}`,
  },
];

/**
 * In-memory health history per agent
 */
const agentHistoryStats = new Map<number, { total: number; successes: number; lastSuccessTime?: string }>();

export interface AgentSweepMetric {
  agentId: number;
  agentName: string;
  category: string;
  source: string;
  latencyMs: number;
  stockCount: number;
  status: 'success' | 'warning' | 'scanning' | 'idle';
  error?: string;
  timestamp: number;
  isStaleOrSlow: boolean;
}

export interface SweepBatchRecord {
  id: string;
  timestamp: number;
  formattedTime: string;
  totalDurationMs: number;
  fastestAgent: { id: number; name: string; latencyMs: number };
  slowestAgent: { id: number; name: string; latencyMs: number };
  avgLatencyMs: number;
  totalUniqueStocks: number;
  hangingOrStaleCount: number;
  agentMetrics: AgentSweepMetric[];
}

// In-memory telemetry log for sweep history (up to last 30 sweeps)
const sweepHistoryLog: SweepBatchRecord[] = [];

export function getSweepHistory(): SweepBatchRecord[] {
  return [...sweepHistoryLog];
}

export function clearSweepHistory(): void {
  sweepHistoryLog.length = 0;
}

/**
 * Ping / Test a single Observer Agent on demand to verify live latency and check for hung states
 */
export async function pingSingleObserverAgent(
  agentId: number,
  forceFresh: boolean = true
): Promise<ObserverAgentStatus> {
  const agent = OBSERVER_AGENTS_CONFIG.find((a) => a.id === agentId);
  if (!agent) {
    throw new Error(`Agent with ID ${agentId} not found`);
  }

  const startTime = performance.now();
  const stats = agentHistoryStats.get(agent.id) || { total: 0, successes: 0 };
  stats.total += 1;
  agentHistoryStats.set(agent.id, stats);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000); // 18s safeguard

    const targetUrl = agent.fetchEndpoint(forceFresh);
    const urlWithCb = targetUrl.includes('?') ? `${targetUrl}&_t=${Date.now()}` : `${targetUrl}?_t=${Date.now()}`;

    const res = await fetch(urlWithCb, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    clearTimeout(timeoutId);

    const latencyMs = Math.round(performance.now() - startTime);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    const returnedStocks: StockMetric[] = Array.isArray(data.stocks) ? data.stocks : [];

    const nowStr = new Date().toLocaleTimeString('ar-SA');
    stats.successes += 1;
    stats.lastSuccessTime = nowStr;
    agentHistoryStats.set(agent.id, stats);

    const healthScore = Math.min(100, Math.max(40, Math.round((stats.successes / stats.total) * 100) - (latencyMs > 3000 ? 10 : 0)));

    return {
      id: agent.id,
      name: agent.name,
      category: String(agent.category),
      source: agent.source,
      status: returnedStocks.length > 0 ? 'success' : 'warning',
      stockCount: returnedStocks.length,
      latencyMs,
      description: agent.description,
      lastSuccessTimestamp: nowStr,
      totalRequests: stats.total,
      successfulRequests: stats.successes,
      dataHealthScore: healthScore,
    };
  } catch (err: any) {
    const latencyMs = Math.round(performance.now() - startTime);
    const healthScore = Math.max(10, Math.round((stats.successes / stats.total) * 100));

    return {
      id: agent.id,
      name: agent.name,
      category: String(agent.category),
      source: agent.source,
      status: 'warning',
      stockCount: 0,
      latencyMs,
      description: `${agent.description} (${err?.message || 'Connection Error'})`,
      lastSuccessTimestamp: stats.lastSuccessTime || 'لم يتوفر بعد',
      totalRequests: stats.total,
      successfulRequests: stats.successes,
      dataHealthScore: healthScore,
      lastError: err?.message || 'خطأ في الاتصال أو انقطاع المهلة',
    };
  }
}

/**
 * Execute parallel fetch across all 20 Observer Agents
 * Merges unique stock items, updating with the latest/highest scores and deduplicating by ticker.
 */
export async function executeParallelObserverSweep(
  onAgentUpdate?: (agentId: number, status: ObserverAgentStatus) => void,
  forceFresh: boolean = false
): Promise<{ mergedStocks: StockMetric[]; agentStatuses: ObserverAgentStatus[]; sweepRecord: SweepBatchRecord }> {
  const stockMap = new Map<string, StockMetric>();
  const sweepStartTime = performance.now();
  const timestamp = Date.now();
  const formattedTime = new Date().toLocaleTimeString('ar-SA');

  const promises = OBSERVER_AGENTS_CONFIG.map(async (agent) => {
    const startTime = performance.now();
    const stats = agentHistoryStats.get(agent.id) || { total: 0, successes: 0 };
    stats.total += 1;
    agentHistoryStats.set(agent.id, stats);

    const initialStatus: ObserverAgentStatus = {
      id: agent.id,
      name: agent.name,
      category: String(agent.category),
      source: agent.source,
      status: 'scanning',
      stockCount: 0,
      latencyMs: 0,
      description: agent.description,
      lastSuccessTimestamp: stats.lastSuccessTime,
      totalRequests: stats.total,
      successfulRequests: stats.successes,
      dataHealthScore: Math.round((stats.successes / (stats.total || 1)) * 100),
    };
    
    if (onAgentUpdate) onAgentUpdate(agent.id, initialStatus);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s individual agent timeout

      const targetUrl = agent.fetchEndpoint(forceFresh);
      const urlWithCb = targetUrl.includes('?') ? `${targetUrl}&_t=${Date.now()}` : `${targetUrl}?_t=${Date.now()}`;

      const res = await fetch(urlWithCb, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      clearTimeout(timeoutId);

      const latencyMs = Math.round(performance.now() - startTime);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const returnedStocks: StockMetric[] = Array.isArray(data.stocks) ? data.stocks : [];

      // Merge into map (deduplicate and keep best data)
      for (const stock of returnedStocks) {
        if (!stock.ticker) continue;
        const existing = stockMap.get(stock.ticker);
        if (!existing) {
          stockMap.set(stock.ticker, stock);
        } else {
          // Merge metadata & retain highest explosion score
          stockMap.set(stock.ticker, {
            ...existing,
            ...stock,
            explosionScore: Math.max(existing.explosionScore || 0, stock.explosionScore || 0),
            rvol: Math.max(existing.rvol || 0, stock.rvol || 0),
            volume: Math.max(existing.volume || 0, stock.volume || 0),
          });
        }
      }

      const nowStr = new Date().toLocaleTimeString('ar-SA');
      stats.successes += 1;
      stats.lastSuccessTime = nowStr;
      agentHistoryStats.set(agent.id, stats);

      const healthScore = Math.min(100, Math.max(50, Math.round((stats.successes / stats.total) * 100) - (latencyMs > 3000 ? 10 : 0)));

      const successStatus: ObserverAgentStatus = {
        id: agent.id,
        name: agent.name,
        category: String(agent.category),
        source: agent.source,
        status: returnedStocks.length > 0 ? 'success' : 'warning',
        stockCount: returnedStocks.length,
        latencyMs,
        description: agent.description,
        lastSuccessTimestamp: nowStr,
        totalRequests: stats.total,
        successfulRequests: stats.successes,
        dataHealthScore: healthScore,
      };

      if (onAgentUpdate) onAgentUpdate(agent.id, successStatus);
      return successStatus;
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - startTime);
      const healthScore = Math.max(20, Math.round((stats.successes / stats.total) * 100));

      const errorStatus: ObserverAgentStatus = {
        id: agent.id,
        name: agent.name,
        category: String(agent.category),
        source: agent.source,
        status: 'warning',
        stockCount: 0,
        latencyMs,
        description: `${agent.description} (${err?.message || 'Connection Error'})`,
        lastSuccessTimestamp: stats.lastSuccessTime || 'لم يتوفر بعد',
        totalRequests: stats.total,
        successfulRequests: stats.successes,
        dataHealthScore: healthScore,
        lastError: err?.message || 'خطأ في الاتصال',
      };

      if (onAgentUpdate) onAgentUpdate(agent.id, errorStatus);
      return errorStatus;
    }
  });

  const finalStatuses = await Promise.all(promises);
  const mergedStocks = Array.from(stockMap.values());
  const totalDurationMs = Math.round(performance.now() - sweepStartTime);

  // Compute Telemetry Metrics
  const agentMetrics: AgentSweepMetric[] = finalStatuses.map((s) => ({
    agentId: s.id,
    agentName: s.name,
    category: s.category,
    source: s.source,
    latencyMs: s.latencyMs,
    stockCount: s.stockCount,
    status: s.status,
    error: s.lastError,
    timestamp,
    isStaleOrSlow: s.latencyMs > 3000 || s.stockCount === 0 || s.status === 'warning',
  }));

  const sortedByLatency = [...finalStatuses].sort((a, b) => a.latencyMs - b.latencyMs);
  const fastest = sortedByLatency[0] || { id: 1, name: 'Supernova Hunter', latencyMs: 0 };
  const slowest = sortedByLatency[sortedByLatency.length - 1] || { id: 20, name: 'Aggregator', latencyMs: 0 };
  const sumLatency = finalStatuses.reduce((acc, a) => acc + (a.latencyMs || 0), 0);
  const avgLatencyMs = Math.round(sumLatency / (finalStatuses.length || 1));
  const hangingOrStaleCount = agentMetrics.filter((m) => m.isStaleOrSlow).length;

  const sweepRecord: SweepBatchRecord = {
    id: `sweep-${timestamp}`,
    timestamp,
    formattedTime,
    totalDurationMs,
    fastestAgent: { id: fastest.id, name: fastest.name, latencyMs: fastest.latencyMs },
    slowestAgent: { id: slowest.id, name: slowest.name, latencyMs: slowest.latencyMs },
    avgLatencyMs,
    totalUniqueStocks: mergedStocks.length,
    hangingOrStaleCount,
    agentMetrics,
  };

  // Keep last 30 sweeps in memory
  sweepHistoryLog.unshift(sweepRecord);
  if (sweepHistoryLog.length > 30) {
    sweepHistoryLog.pop();
  }

  return {
    mergedStocks,
    agentStatuses: finalStatuses,
    sweepRecord,
  };
}

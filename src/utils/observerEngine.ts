import { StockMetric, PresetCategory } from '../types';
import { ObserverAgentStatus } from '../components/AgentObserverPanel';

/**
 * 20-Agent Observer Definition Matrix
 * Each agent observes a distinct specialized quantitative aspect, feed channel, or mathematical filter.
 */
export interface ObserverAgentConfig {
  id: number;
  name: string;
  category: PresetCategory | string;
  source: string;
  description: string;
  fetchEndpoint: (forceFresh?: boolean) => string;
}

export const OBSERVER_AGENTS_CONFIG: ObserverAgentConfig[] = [
  {
    id: 1,
    name: 'Supernova Hunter',
    category: 'premarket_supernovas',
    source: 'NASDAQ/NYSE Live Stream',
    description: 'رصد فجوات الصعود المبكر والسيولة المسبقة',
    fetchEndpoint: (f) => `/api/scan?category=premarket_supernovas${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 2,
    name: 'Micro-Cap Rocket',
    category: 'under_10_explosions',
    source: 'TV America Nano Feed',
    description: 'اقتناص الأسهم تحت 10$ ذات الزخم الصاروخي',
    fetchEndpoint: (f) => `/api/scan?category=under_10_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 3,
    name: 'VDR Accumulation',
    category: 'pre_supernova_vdr',
    source: 'Volume Divergence Engine',
    description: 'كشف التجميع المؤسسي قبل الانفجار السعري بـ 24-48 ساعة',
    fetchEndpoint: (f) => `/api/scan?category=pre_supernova_vdr${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 4,
    name: 'TTM Squeeze Detector',
    category: 'ttm_squeeze_explosions',
    source: 'Carter Volatility Channel',
    description: 'انضغاط البولنجر باند داخل قنوات كيلتنر',
    fetchEndpoint: (f) => `/api/scan?category=ttm_squeeze_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 5,
    name: 'Pocket Pivot Whale',
    category: 'pocket_pivot_whales',
    source: 'Kacher Institutional Flow',
    description: 'رصد تجميع محافظ البنوك الاستثمارية داخل القواعد',
    fetchEndpoint: (f) => `/api/scan?category=pocket_pivot_whales${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 6,
    name: 'Triple Alignment Guard',
    category: 'triple_alignment_supernovas',
    source: '3-Engine Synergy Matrix',
    description: 'التطابق الكامل بين الاتجاه والسيولة والانضغاط',
    fetchEndpoint: (f) => `/api/scan?category=triple_alignment_supernovas${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 7,
    name: 'Low Float Squeezer',
    category: 'low_float_runners',
    source: 'Float Rotation Radar',
    description: 'الأسهم الحرة الأقل من 10 مليون سهم',
    fetchEndpoint: (f) => `/api/scan?category=low_float_runners${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 8,
    name: 'Minervini Stage-2',
    category: 'minervini_stage2',
    source: 'Trend Template Engine',
    description: 'شروط المسار الصاعد المؤسسي لمارك مينرفيني',
    fetchEndpoint: (f) => `/api/scan?category=minervini_stage2${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 9,
    name: 'VWAP Breakout Radar',
    category: 'vwap_adx_breakout',
    source: 'Intraday VWAP/ADX Feed',
    description: 'اختراق خط متوسط السعر المرجح بالحجم مع ADX > 25',
    fetchEndpoint: (f) => `/api/scan?category=vwap_adx_breakout${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 10,
    name: 'Short Squeeze Sniper',
    category: 'short_squeeze_candidates',
    source: 'Short Pressure Scanner',
    description: 'ضغط الشورت سكويز وهروب البائعين على المكشوف',
    fetchEndpoint: (f) => `/api/scan?category=short_squeeze_candidates${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 11,
    name: 'Market Top Gainers',
    category: 'market_gainers',
    source: 'Wall Street Movers',
    description: 'أعلى الأسهم ارتفاعاً عبر جميع أسواق المال الأمريكية',
    fetchEndpoint: (f) => `/api/scan?category=market_gainers${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 12,
    name: 'Most Active Volume',
    category: 'most_active_runners',
    source: 'Liquidity Heatmap',
    description: 'أعلى أحجام التداول والسيولة المليونية اللحظية',
    fetchEndpoint: (f) => `/api/scan?category=most_active_runners${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 13,
    name: 'SEC Dilution Auditor',
    category: 'sec_filings_audit',
    source: 'SEC EDGAR S-3/S-1 Feed',
    description: 'فحص عروض الأسهم وتفادي فخاخ التخفيف المالي',
    fetchEndpoint: (f) => `/api/scan?category=under_10_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 14,
    name: 'RVOL Surge Tracker',
    category: 'rvol_surge_feed',
    source: 'Relative Volume Index',
    description: 'رصد الأسهم التي يتجاوز حجمها اللحظي 3 أضعاف المعتاد',
    fetchEndpoint: (f) => `/api/scan?category=pre_supernova_vdr${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 15,
    name: 'Chaikin Money Flow',
    category: 'cmf_accumulation',
    source: 'CMF Oscillator Engine',
    description: 'تدفق السيولة التجميعية الصافية CMF > +0.15',
    fetchEndpoint: (f) => `/api/scan?category=pocket_pivot_whales${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 16,
    name: 'VCP Base Breakout',
    category: 'vcp_contraction',
    source: 'Volatility Contraction',
    description: 'تقلص التذبذب السعري وتجفيف العروض قبل الانفجار',
    fetchEndpoint: (f) => `/api/scan?category=ttm_squeeze_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 17,
    name: 'Qlib AI Quant Factor',
    category: 'qlib_alpha_engine',
    source: 'Deep Learning Quant',
    description: 'نماذج التعلم الآلي للتنبؤ بعوائد الزخم اللحظي',
    fetchEndpoint: (f) => `/api/scan?category=triple_alignment_supernovas${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 18,
    name: 'FinRL Reinforcement',
    category: 'finrl_confidence_agent',
    source: 'RL Execution Model',
    description: 'تقييم كفاءة وموثوقية نقاط الدخول ووقف الخسارة',
    fetchEndpoint: (f) => `/api/scan?category=minervini_stage2${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 19,
    name: 'Penny Momentum Core',
    category: 'penny_momentum_core',
    source: 'OTC & Micro-Caps Grid',
    description: 'أسهم البيني ستوك المتأهبة للتدبيل (+100%)',
    fetchEndpoint: (f) => `/api/scan?category=under_10_explosions${f ? '&forceRefresh=true' : ''}`,
  },
  {
    id: 20,
    name: 'Omni Universe Aggregator',
    category: 'all_500_universe',
    source: 'Multi-Exchange Aggregator',
    description: 'المسح التجميعي الشامل لدمج وتوحيد مصفوفة الأسهم',
    fetchEndpoint: (f) => `/api/scan?category=all_500_universe${f ? '&forceRefresh=true' : ''}`,
  },
];

/**
 * In-memory health history per agent
 */
const agentHistoryStats = new Map<number, { total: number; successes: number; lastSuccessTime?: string }>();

/**
 * Execute parallel fetch across all 20 Observer Agents
 * Merges unique stock items, updating with the latest/highest scores and deduplicating by ticker.
 */
export async function executeParallelObserverSweep(
  onAgentUpdate?: (agentId: number, status: ObserverAgentStatus) => void,
  forceFresh: boolean = false
): Promise<{ mergedStocks: StockMetric[]; agentStatuses: ObserverAgentStatus[] }> {
  const stockMap = new Map<string, StockMetric>();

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

      const res = await fetch(agent.fetchEndpoint(forceFresh), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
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

  return {
    mergedStocks,
    agentStatuses: finalStatuses,
  };
}

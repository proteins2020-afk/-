export interface StockMetric {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  avgVolume20: number;
  rvol: number;
  floatShares?: number;
  sharesOutstanding?: number;
  shortPercent?: number;
  shortShares?: number;
  marketCap?: number;
  sector?: string;
  industry?: string;

  // Quantitative Indicators
  ttmSqueeze: boolean;
  squeezeLength: number; // days in squeeze
  momentum: number; // linear regression / delta slope
  momentumDirection: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  cmf20: number; // Chaikin Money Flow
  obvBullish: boolean;
  vcpDetected: boolean;
  vcpContractionPercent: number;

  // Advanced Supernova & Momentum Rocket Metrics
  floatTurnoverRatio?: number; // Volume / Float (Float Rotation)
  volumeVelocity?: number; // Intraday volume surge multiplier
  squeezePressureIndex?: number; // Short % * RVOL fuel
  marketPhase?: 'PRE_MARKET' | 'REGULAR' | 'POST_MARKET' | 'CLOSED';
  vdrScore?: number; // Volume Divergence Ratio (Up-volume vs Down-volume)
  vcpScore?: number; // Volatility Contraction Index (%)
  preMarketPrice?: number;
  preMarketChangePercent?: number;
  preMarketVolume?: number;

  // 1. Mark Minervini 8-Point Trend Template (Stage 2 Uptrend)
  minerviniScore: number; // 0 to 8
  minerviniStage2Pass: boolean; // true if score >= 6/8
  minerviniDetails: {
    priceAbove150and200SMA: boolean;
    sma150Above200: boolean;
    sma200TrendingUp: boolean;
    sma50Above150and200: boolean;
    priceAbove50SMA: boolean;
    above52wLowBy25Pct: boolean;
    within25PctOf52wHigh: boolean;
    rsRatingBullish: boolean;
  };
  sma50?: number;
  sma150?: number;
  sma200?: number;
  high52w?: number;
  low52w?: number;

  // 2. Pocket Pivot Institutional Signal (Dr. Chris Kacher & Gil Morales)
  pocketPivotDetected: boolean;
  pocketPivotVolumeRatio?: number; // Volume / Max Down Volume of last 10 days
  maxDownVolume10d?: number;

  // 3. Intraday VWAP Breakout & True ADX (PKScreener & Real-Time Engine)
  vwap?: number;
  isAboveVWAP: boolean;
  vwapBreakoutDetected: boolean;
  adx14?: number;
  plusDI14?: number;
  minusDI14?: number;
  adxTrendStrength?: 'SUPER_TREND' | 'STRONG' | 'MODERATE' | 'WEAK';

  // 4. Microsoft Qlib & FinRL Quant Factors
  qlibAlphaScore?: number; // 0 - 100
  qlibFactors?: {
    volatility20d: number;
    returnMom5d: number;
    returnMom20d: number;
    volumeAcceleration: number;
    trendSlope: number;
  };
  finrlConfidence?: number; // 0 - 100

  // 5. Triple Alignment Matrix (مصفوفة التطابق الثلاثي)
  tripleAlignment: boolean; // True if minervini + pocket pivot + compression/breakout are all aligned
  tripleAlignmentScore: number; // 0, 1, 2, or 3
  tripleAlignmentDetails: {
    minerviniAligned: boolean;
    pocketPivotAligned: boolean;
    compressionBreakoutAligned: boolean;
  };

  // Composite Scores
  explosionScore: number; // 0 - 100
  probabilityTier: 'SUPERNOVA' | 'HIGH' | 'MODERATE' | 'LOW';
  lifecycleStage?: 'EARLY_LAUNCHPAD' | 'ACTIVE_BREAKOUT' | 'EXTENDED_RUNNER' | 'CLIMAX_EXHAUSTION';
  climaxWarning?: string;
  
  // Pillars breakdown
  pillars: {
    lowFloat: { pass: boolean; score: number; label: string; value: string };
    unusualVolume: { pass: boolean; score: number; label: string; value: string };
    volatilitySqueeze: { pass: boolean; score: number; label: string; value: string };
    institutionalFlow: { pass: boolean; score: number; label: string; value: string };
    shortSqueezeFuel: { pass: boolean; score: number; label: string; value: string };
    supernovaFactor?: { pass: boolean; score: number; label: string; value: string };
  };

  // Trade Setup & Risk Management
  setup: {
    entryTrigger: number;
    stopLoss: number;
    target1: number;
    target2: number;
    riskRewardRatio: number;
    riskPerShare: number;
    dilutionRisk: 'HIGH' | 'MEDIUM' | 'LOW';
    dilutionWarning?: string;
  };

  secDilution?: {
    isDilutionRisk: boolean;
    tier: 'CRITICAL' | 'WARNING' | 'SAFE' | 'UNKNOWN';
    filings: string[];
    reason: string;
    verifiedAt: string;
  };

  historicalCandles?: {
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    bbUpper: number;
    bbLower: number;
    kcUpper: number;
    kcLower: number;
    sma20: number;
    squeezeOn: boolean;
    momentum: number;
  }[];

  lastUpdated: string;
}

export type PresetCategory = 
  | 'pre_supernova_vdr'
  | 'premarket_supernovas'
  | 'under_10_explosions'
  | 'triple_alignment_supernovas'
  | 'minervini_stage2'
  | 'pocket_pivot_whales'
  | 'vwap_adx_breakout'
  | 'low_float_runners' 
  | 'ttm_squeeze_explosions' 
  | 'short_squeeze_candidates' 
  | 'market_gainers'
  | 'most_active_runners'
  | 'all_500_universe'
  | 'custom';

export type SortOption = 'score' | 'volume' | 'rvol' | 'volatility' | 'change';

export type TradeStatus = 'OPEN' | 'CLOSED';

export interface TradeLogItem {
  id: string;
  ticker: string;
  name: string;
  entryPrice: number;
  currentPrice: number;
  exitPrice?: number;
  shares: number;
  stopLoss: number;
  target1: number;
  target2: number;
  status: TradeStatus;
  entryDate: string;
  exitDate?: string;
  notes?: string;
  explosionScoreAtEntry?: number;
}

export interface ScanFilterParams {
  minExplosionScore: number;
  maxFloatMillions: number;
  minRvol: number;
  requireSqueeze: boolean;
  requireAccumulation: boolean;
  minPrice: number;
  maxPrice: number;
}

export interface AuditLogEntry {
  id: string;
  ticker: string;
  name: string;
  price: number;
  changePercent: number;
  explosionScore: number;
  rvol: number;
  volume: number;
  floatShares?: number;
  category: string;
  source: string;
  timestamp: number;
  formattedTime: string;
  alertSent: boolean;
  alertReason?: string;
  secRiskTier?: 'CRITICAL' | 'WARNING' | 'SAFE' | 'UNKNOWN';
}


import express from 'express';
import path from 'path';
import { spawn } from 'child_process';
import { createServer as createViteServer } from 'vite';
import { scanUniverse, analyzeLiveStockReal, fetchLiveScreenerQuotes, getSignalAuditLog } from './server/scanner';
import { checkSecDilutionRisk } from './server/sec_edgar';

// Launch FastAPI Python Quantitative Engine Daemon
function startFastApiEngine() {
  try {
    const pyProcess = spawn('python3', ['server/python_engine.py', '--server'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false,
    });

    pyProcess.stdout?.on('data', (data) => {
      console.log(`[FastAPI Python Engine]: ${data.toString().trim()}`);
    });

    pyProcess.stderr?.on('data', (data) => {
      console.error(`[FastAPI Python Engine Log]: ${data.toString().trim()}`);
    });

    pyProcess.on('error', (err) => {
      console.error('[FastAPI Process Spawn Error]:', err.message);
    });

    pyProcess.on('exit', (code) => {
      console.log(`[FastAPI Python Engine Exit]: Exited with code ${code}`);
    });
  } catch (err: any) {
    console.error('[FastAPI Startup Exception]:', err?.message);
  }
}

async function startServer() {
  startFastApiEngine();

  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(express.json());

  // Global Anti-Cache Middleware for all API routes (Enforces dynamic live calculations)
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      engine: 'Quantum Multi-Agent Live Screener 2026',
      fastapi_port: 8000,
      library: 'FastAPI + Pandas + TA + TechnicalIndicators (John Carter TTM / Wilder RSI / Chaikin CMF / Minervini Stage 2)',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  // Python Engine Health Check & Deep Mathematical Diagnostic Endpoint
  app.get('/api/python/health', async (req, res) => {
    const startTime = Date.now();
    try {
      const resp = await fetch('http://127.0.0.1:8000/health', { signal: AbortSignal.timeout(2500) });
      const durationMs = Date.now() - startTime;
      if (resp.ok) {
        const data = await resp.json();
        return res.json({
          success: true,
          healthy: data.status === 'healthy',
          calculationFresh: data.calculation_fresh === true,
          metricsVerified: data.metrics_verified === true,
          engineLatencyMs: data.latency_ms || durationMs,
          totalLatencyMs: durationMs,
          serverTimestamp: data.server_timestamp || new Date().toISOString(),
          sampleMetrics: data.sample_metrics,
          engine: data.engine || 'FastAPI + Pandas + TA + NumPy',
        });
      }
      return res.status(503).json({ success: false, healthy: false, message: 'FastAPI returned non-200 status' });
    } catch (err: any) {
      return res.status(503).json({
        success: false,
        healthy: false,
        calculationFresh: false,
        metricsVerified: false,
        error: err.message,
        status: 'FastAPI offline or initializing'
      });
    }
  });

  // 100% Real Live Scan Endpoint (No Hardcoded Lists)
  app.get('/api/scan', async (req, res) => {
    try {
      const category = (req.query.category as string) || 'under_10_explosions';
      const forceRefresh = req.query.forceRefresh === 'true';
      const stocks = await scanUniverse(category, forceRefresh);

      res.json({
        success: true,
        category,
        count: stocks.length,
        timestamp: new Date().toISOString(),
        stocks,
      });
    } catch (error: any) {
      console.error('[Scan API Error]:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Comprehensive Backend Category Validation Diagnostics Endpoint
  app.get('/api/test-categories', async (req, res) => {
    const categories = [
      'under_10_explosions',
      'pre_supernova_vdr',
      'ttm_squeeze_explosions',
      'pocket_pivot_whales',
      'low_float_runners',
      'triple_alignment_supernovas',
      'minervini_stage2',
      'short_squeeze_candidates',
      'vwap_adx_breakout',
      'market_gainers',
      'most_active_runners',
    ];

    const results: Record<string, { status: string; count: number; durationMs: number; error?: string }> = {};

    for (const cat of categories) {
      const startTime = Date.now();
      try {
        const stocks = await scanUniverse(cat, true);
        results[cat] = {
          status: 'ok',
          count: stocks.length,
          durationMs: Date.now() - startTime,
        };
      } catch (err: any) {
        results[cat] = {
          status: 'error',
          count: 0,
          durationMs: Date.now() - startTime,
          error: err?.message || String(err),
        };
      }
    }

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      diagnostics: results,
    });
  });

  // Real-time Single Ticker Analysis Endpoint
  app.get('/api/stock/:ticker', async (req, res) => {
    try {
      const ticker = req.params.ticker.toUpperCase();
      const stock = await analyzeLiveStockReal(ticker);
      if (!stock) {
        return res.status(404).json({ success: false, message: 'Stock not found or insufficient trading history' });
      }
      res.json({ success: true, stock });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Real SEC EDGAR Filings Direct Verification Endpoint
  app.get('/api/sec/:ticker', async (req, res) => {
    try {
      const ticker = req.params.ticker.toUpperCase();
      const risk = await checkSecDilutionRisk(ticker);
      res.json({ success: true, ticker, risk });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Signal Discovery & Telegram Audit Log Endpoint
  app.get('/api/audit-log', (req, res) => {
    try {
      const limit = Number(req.query.limit) || 100;
      const logs = getSignalAuditLog(limit);
      res.json({
        success: true,
        count: logs.length,
        timestamp: new Date().toISOString(),
        logs,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Test Telegram Alert Endpoint
  app.post('/api/telegram/test', async (req, res) => {
    try {
      const { text } = req.body;
      const resp = await fetch('http://127.0.0.1:8000/telegram_test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text || '🔔 <b>[QUANT RADAR]</b> اختبار اتصال التيليجرام الحقيقي بنجاح!'
        })
      });
      const data = await resp.json();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Autonomous Background Market Scanner Loop (Runs multi-channel sweep with strict Python bot cooldown & filters)
  function startAutonomousEngine() {
    console.log('🚀 [AUTONOMOUS ENGINE] Background Multi-Channel Live Market Screener Started...');
    let isRunning = false;

    setInterval(async () => {
      if (isRunning) return;
      isRunning = true;

      try {
        const categories = ['under_10_explosions', 'pre_supernova_vdr', 'low_float_runners', 'premarket_supernovas'];
        for (const cat of categories) {
          const stocks = await scanUniverse(cat, true);
          // Find candidates that pass strict launchpad criteria (Score >= 78, positive gain, early price range <= 35%)
          const qualified = stocks
            .filter((s) => s && s.explosionScore >= 78 && s.changePercent >= 2.0 && s.changePercent <= 35.0 && s.price >= 0.30 && s.price <= 15.0)
            .sort((a, b) => b.explosionScore - a.explosionScore);

          // Evaluate candidate alerts via Python Telegram Engine (with 4-hour cooldown, SEC audit, rate limit)
          for (const top of qualified.slice(0, 2)) {
            try {
              await fetch('http://127.0.0.1:8000/evaluate_telegram_alert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stock: top, category: `auto_${cat}` })
              });
            } catch (err: any) {
              console.error('[Telegram Python Engine Broadcast Error]:', err.message);
            }
          }
        }
      } catch (err) {
        console.error('[Autonomous Background Loop Error]:', err);
      } finally {
        isRunning = false;
      }
    }, 90000);
  }

  startAutonomousEngine();

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ Quantum Radar Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

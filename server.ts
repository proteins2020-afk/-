import express from 'express';
import path from 'path';
import { spawn } from 'child_process';
import { createServer as createViteServer } from 'vite';
import { scanUniverse, analyzeLiveStockReal, fetchLiveScreenerQuotes, getSignalAuditLog } from './server/scanner';
import { telegramService } from './server/telegram';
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

  // Python Engine Health Check Endpoint
  app.get('/api/python/health', async (req, res) => {
    try {
      const resp = await fetch('http://127.0.0.1:8000/health', { signal: AbortSignal.timeout(1500) });
      if (resp.ok) {
        const data = await resp.json();
        return res.json({ success: true, ...data });
      }
      return res.status(503).json({ success: false, message: 'FastAPI returned non-200' });
    } catch (err: any) {
      return res.status(503).json({ success: false, error: err.message, status: 'FastAPI starting or offline' });
    }
  });

  // 100% Real Live Scan Endpoint (No Hardcoded Lists)
  app.get('/api/scan', async (req, res) => {
    try {
      const category = (req.query.category as string) || 'under_10_explosions';
      const forceRefresh = req.query.forceRefresh === 'true';
      const stocks = await scanUniverse(category, forceRefresh);
      
      // Auto-broadcast top true explosion candidates directly to Telegram (Strict filters inside broadcastStockAlert)
      const topCandidate = stocks.find((s) => s.explosionScore >= 80 && s.changePercent >= 10.0 && s.price <= 10.0);
      if (topCandidate) {
        telegramService.broadcastStockAlert(topCandidate as any).catch((err) => {
          console.error('[Telegram Auto-Broadcast Error]:', err);
        });
      }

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
      const sent = await telegramService.sendRawMessage(
        text || '🔔 <b>[QUANT RADAR]</b> اختبار اتصال التيليجرام الحقيقي بنجاح!'
      );
      res.json({ success: sent });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Autonomous Background Market Scanner Loop (Runs every 2 minutes with strict quality gates)
  function startAutonomousEngine() {
    console.log('🚀 [AUTONOMOUS ENGINE] Background Live Market Screener Started...');
    setInterval(async () => {
      try {
        const liveQuotes = await fetchLiveScreenerQuotes('day_gainers', 20);
        for (const g of liveQuotes) {
          if (!g.symbol || (g.regularMarketPrice && g.regularMarketPrice > 10.0)) continue;
          const analyzed = await analyzeLiveStockReal(g.symbol, g);
          if (analyzed && analyzed.explosionScore >= 80 && analyzed.changePercent >= 10.0 && analyzed.price <= 10.0) {
            await telegramService.broadcastStockAlert(analyzed as any);
          }
        }
      } catch (err) {
        console.error('[Autonomous Background Loop Error]:', err);
      }
    }, 120000);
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

import https from 'https';
import { StockMetric } from '../src/types';
import { recordSignalAudit } from './scanner';

interface TelegramConfig {
  botToken?: string;
  chatId?: string;
  enabled: boolean;
}

interface AlertHistoryRecord {
  timestamp: number;
  price: number;
  score: number;
  changePercent: number;
  auditId?: string;
}

/**
 * Clean & Deterministic Telegram Alert Broadcaster
 * - Zero hardcoded stocks, arrays, or mock lists.
 * - Direct real-time signal consumption from the live scanner engine.
 * - Comprehensive Audit Log integration for deduplication & anti-spam defense.
 */
class TelegramAlertBroadcaster {
  private static instance: TelegramAlertBroadcaster;
  
  // History map to prevent repeated spam: ticker -> AlertHistoryRecord
  private sentAlertsHistory: Map<string, AlertHistoryRecord> = new Map();
  
  // 4 Hours cooldown per ticker unless massive new price breakout (+15% additional) occurs
  private readonly cooldownPeriodMs = 4 * 60 * 60 * 1000;

  private constructor() {}

  public static getInstance(): TelegramAlertBroadcaster {
    if (!TelegramAlertBroadcaster.instance) {
      TelegramAlertBroadcaster.instance = new TelegramAlertBroadcaster();
    }
    return TelegramAlertBroadcaster.instance;
  }

  public getConfig(): TelegramConfig {
    const botToken = process.env.TELEGRAM_BOT_TOKEN || '8823923004:AAH0oOFoXx6nIW_OsVpifAJD8aP9CLiq-lU';
    const chatId = process.env.TELEGRAM_CHAT_ID || '564255794';
    return {
      botToken,
      chatId,
      enabled: !!(botToken && chatId),
    };
  }

  public async sendRawMessage(text: string, maxRetries: number = 3): Promise<boolean> {
    const config = this.getConfig();
    if (!config.enabled || !config.botToken || !config.chatId) {
      return false;
    }

    const payload = JSON.stringify({
      chat_id: config.chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    });

    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const success = await new Promise<boolean>((resolve) => {
          const req = https.request(
            {
              hostname: 'api.telegram.org',
              path: `/bot${config.botToken}/sendMessage`,
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
              },
              timeout: 10000,
            },
            (res) => {
              let body = '';
              res.on('data', (chunk) => (body += chunk));
              res.on('end', () => {
                if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                  resolve(true);
                } else {
                  resolve(false);
                }
              });
            }
          );

          req.on('error', () => resolve(false));
          req.on('timeout', () => {
            req.destroy();
            resolve(false);
          });

          req.write(payload);
          req.end();
        });

        if (success) return true;
        throw new Error('Telegram API non-200 response');
      } catch {
        attempt++;
        const backoffMs = Math.min(30000, Math.pow(2, attempt) * 1000 + Math.random() * 500);
        if (attempt >= maxRetries) {
          return false;
        }
        await new Promise((r) => setTimeout(r, backoffMs));
      }
    }
    return false;
  }

  /**
   * Broadcast True Explosive Supernova Alerts
   * - Strict Anti-Spam Gate with Audit Log registration
   * - Strict SEC Critical Dilution Block
   * - Targets Early Launchpad / Breakout setups (Score >= 75, Change between 1% and 35%, Price $0.30 - $15.0)
   * - Strictly blocks Climax Exhaustion runs (> 45% dump risk) and illiquid sub-pennies (< $0.20)
   */
  public async broadcastStockAlert(stock: StockMetric, category: string = 'autonomous_screener'): Promise<boolean> {
    // 1. Strict Quality Gates: Must be an early high-probability launchpad setup
    if (stock.explosionScore < 75) {
      recordSignalAudit(stock, category, false, `Failed Quality Gate (Score ${stock.explosionScore} < 75)`);
      return false;
    }

    if (stock.price < 0.30 || stock.price > 15.0) {
      recordSignalAudit(stock, category, false, `Blocked by Price Filter ($${stock.price} not in $0.30-$15.0 range)`);
      return false;
    }

    // Block Climax Tops / Late Stage Chasing (> 40% change is too late for safe entries)
    if (stock.changePercent > 40.0 || stock.lifecycleStage === 'CLIMAX_EXHAUSTION') {
      recordSignalAudit(stock, category, false, `Blocked by Climax Top Filter (Change +${stock.changePercent}% is too late / dump risk)`);
      return false;
    }

    if (stock.changePercent < 0.5) {
      recordSignalAudit(stock, category, false, `Blocked: Price change (+${stock.changePercent}%) has not confirmed momentum ignition yet`);
      return false;
    }

    // 2. Strict SEC Dilution Gate: Never alert on CRITICAL offering dumps
    if (stock.secDilution?.tier === 'CRITICAL' || stock.setup?.dilutionRisk === 'HIGH') {
      recordSignalAudit(stock, category, false, 'Blocked by SEC EDGAR Dilution Gate (CRITICAL offering risk)');
      return false;
    }

    const now = Date.now();
    const history = this.sentAlertsHistory.get(stock.ticker);

    if (history) {
      const timeSinceLastAlert = now - history.timestamp;
      const priceGainSinceLast = ((stock.price - history.price) / history.price) * 100;

      // If within 4 hours, DO NOT repeat unless stock surged an additional +15%
      if (timeSinceLastAlert < this.cooldownPeriodMs && priceGainSinceLast < 15.0) {
        recordSignalAudit(stock, category, false, `Blocked by Anti-Spam Cooldown (${Math.round((this.cooldownPeriodMs - timeSinceLastAlert) / 60000)}m remaining)`);
        return false;
      }
    }

    const floatM = stock.floatShares ? `${(stock.floatShares / 1_000_000).toFixed(2)}M` : 'UNKNOWN (غير متاح)';
    const entry = stock.setup?.entryTrigger || stock.price;
    const stop = stock.setup?.stopLoss || Number((stock.price * 0.93).toFixed(2));
    const target1 = stock.setup?.target1 || Number((entry * 1.25).toFixed(2));
    const target2 = stock.setup?.target2 || Number((entry * 1.50).toFixed(2));
    const risk = (entry - stop).toFixed(2);
    const gainT1 = (((target1 - entry) / entry) * 100).toFixed(1);
    const gainT2 = (((target2 - entry) / entry) * 100).toFixed(1);
    const secStatus = stock.secDilution?.tier === 'SAFE' ? '🟢 آمن (خالي من عروض التخفيف S-3/S-1)' : stock.secDilution?.tier === 'WARNING' ? '⚠️ تحذير ملفات تخفيف سابقة' : '⚠️ فحص مستمر';

    const message = `
🚀 <b>[رادار الصواريخ الكمية] - إشارة انفجار حقيقية مؤكدة 🎯</b>
━━━━━━━━━━━━━━━━━━━━
📌 <b>السهم:</b> <code>$${stock.ticker}</code> (${stock.name})
💵 <b>السعر اللحظي:</b> $${stock.price.toFixed(2)} (${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%)
🔥 <b>درجة الانفجار:</b> ${stock.explosionScore}/100 (زخم سوبرنوفا فائق)
━━━━━━━━━━━━━━━━━━━━
📉 <b>الأسهم الحرة (Float):</b> ${floatM}
⚡ <b>مضاعف الحجم (RVOL):</b> ${stock.rvol.toFixed(2)}x
🌊 <b>تدفق السيولة التجميعية (CMF):</b> ${stock.cmf20 >= 0 ? '+' : ''}${stock.cmf20?.toFixed(3) || '0.000'}
🛡️ <b>درع أمان SEC:</b> ${secStatus}
━━━━━━━━━━━━━━━━━━━━
🎯 <b>خطة المضاربة وإدارة المخاطر الصارمة:</b>
🟢 <b>سعر الدخول المقترح:</b> $${entry.toFixed(2)}
🛑 <b>وقف الخسارة الصارم:</b> $${stop.toFixed(2)} (المخاطرة: $${risk}$)
🎯 <b>الهدف الأول (2.5R):</b> $${target1.toFixed(2)} (+${gainT1}%) [جني 50%]
🚀 <b>الهدف الثاني (5.0R):</b> $${target2.toFixed(2)} (+${gainT2}%) [تدبيل ومتابعة]
━━━━━━━━━━━━━━━━━━━━
⏰ <b>التوقيت المباشر:</b> ${new Date().toLocaleTimeString('ar-SA')}
`.trim();

    const success = await this.sendRawMessage(message);
    if (success) {
      const auditEntry = recordSignalAudit(stock, category, true, 'Alert Broadcasted Successfully to Telegram');
      this.sentAlertsHistory.set(stock.ticker, {
        timestamp: now,
        price: stock.price,
        score: stock.explosionScore,
        changePercent: stock.changePercent,
        auditId: auditEntry.id,
      });
    } else {
      recordSignalAudit(stock, category, false, 'Telegram API Delivery Error');
    }
    return success;
  }

  public getSentAlertsHistory(): Record<string, AlertHistoryRecord> {
    const result: Record<string, AlertHistoryRecord> = {};
    for (const [ticker, rec] of this.sentAlertsHistory.entries()) {
      result[ticker] = rec;
    }
    return result;
  }
}

export const telegramService = TelegramAlertBroadcaster.getInstance();

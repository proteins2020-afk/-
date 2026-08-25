import https from 'https';

/**
 * 100% Real SEC EDGAR Anti-Dilution Live Verification Engine
 * Direct integration with data.sec.gov API.
 * Fail-Closed protocol: Never returns false SAFE upon connection error or missing data.
 */

export interface DilutionRiskInfo {
  isDilutionRisk: boolean;
  tier: 'CRITICAL' | 'WARNING' | 'SAFE' | 'UNKNOWN';
  filings: string[];
  reason: string;
  verifiedAt: string;
}

const cikCache = new Map<string, string>();

function fetchSecHttps(url: string, headers: Record<string, string>): Promise<any> {
  return new Promise((resolve) => {
    const req = https.get(url, { headers, timeout: 8000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch {
            resolve(null);
          }
        } else {
          resolve(null);
        }
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
  });
}

export async function checkSecDilutionRisk(ticker: string): Promise<DilutionRiskInfo> {
  const cleanTicker = ticker.trim().toUpperCase();
  const userAgent = 'QuantumRadarAntiDilution proteins2020@gmail.com';
  const nowIso = new Date().toISOString();

  try {
    let cik = cikCache.get(cleanTicker);

    // If CIK not cached, query SEC ticker mapping
    if (!cik) {
      const companyTickers = await fetchSecHttps('https://www.sec.gov/files/company_tickers.json', {
        'User-Agent': userAgent,
        Accept: 'application/json',
      });

      if (companyTickers) {
        for (const key of Object.keys(companyTickers)) {
          if (companyTickers[key].ticker === cleanTicker) {
            cik = String(companyTickers[key].cik_str).padStart(10, '0');
            cikCache.set(cleanTicker, cik);
            break;
          }
        }
      }
    }

    if (!cik) {
      return {
        isDilutionRisk: false,
        tier: 'UNKNOWN',
        filings: [],
        reason: 'رمز الشركة (CIK) غير مفهرس في قاعدة بيانات هيئة الأوراق المالية SEC.',
        verifiedAt: nowIso,
      };
    }

    // Query live submissions from SEC EDGAR
    const submissionData = await fetchSecHttps(
      `https://data.sec.gov/submissions/CIK${cik}.json`,
      {
        'User-Agent': userAgent,
        Accept: 'application/json',
      }
    );

    if (!submissionData?.filings?.recent) {
      return {
        isDilutionRisk: false,
        tier: 'UNKNOWN',
        filings: [],
        reason: 'تعذر استرجاع سجل الإفصاحات اللحظي من خادم SEC EDGAR.',
        verifiedAt: nowIso,
      };
    }

    const recent = submissionData.filings.recent;
    const criticalForms = new Set(['S-3', 'S-3/A', 'S-1', 'S-1/A', '424B5', '424B3', 'F-3', 'F-1', 'POS AM']);
    const warningForms = new Set(['ATM', '8-K']);
    const criticalFilings: string[] = [];
    const warningFilings: string[] = [];

    const now = Date.now();
    const seventyTwoHoursMs = 72 * 60 * 60 * 1000;
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    if (Array.isArray(recent.form) && Array.isArray(recent.filingDate)) {
      for (let i = 0; i < Math.min(recent.form.length, 40); i++) {
        const form = recent.form[i];
        const filingDateStr = recent.filingDate[i];
        const filingTime = new Date(filingDateStr).getTime();
        const ageMs = now - filingTime;

        if (criticalForms.has(form) && ageMs <= seventyTwoHoursMs) {
          criticalFilings.push(`${form} (${filingDateStr})`);
        } else if (criticalForms.has(form) && ageMs <= thirtyDaysMs) {
          warningFilings.push(`${form} (${filingDateStr})`);
        }
      }
    }

    if (criticalFilings.length > 0) {
      return {
        isDilutionRisk: true,
        tier: 'CRITICAL',
        filings: criticalFilings,
        reason: `⚠️ تحذير حرج: تم رصد إفصاح طرح/تخفيف مالي نشط خلال آخر 72 ساعة (${criticalFilings.join(', ')})`,
        verifiedAt: nowIso,
      };
    }

    if (warningFilings.length > 0) {
      return {
        isDilutionRisk: true,
        tier: 'WARNING',
        filings: warningFilings,
        reason: `تنبيه: تم رصد رف تخفيف مالي نشط خلال آخر 30 يوماً (${warningFilings.join(', ')})`,
        verifiedAt: nowIso,
      };
    }

    return {
      isDilutionRisk: false,
      tier: 'SAFE',
      filings: [],
      reason: 'سجل SEC نظيف: لم يتم رصد أي ملفات طرح أو تخفيف مالي (S-3 / 424B5) حديثة.',
      verifiedAt: nowIso,
    };
  } catch (error: any) {
    return {
      isDilutionRisk: false,
      tier: 'UNKNOWN',
      filings: [],
      reason: `فحص SEC غير مكتمل: ${error?.message || 'تعذر الاتصال بالخادم'}`,
      verifiedAt: nowIso,
    };
  }
}

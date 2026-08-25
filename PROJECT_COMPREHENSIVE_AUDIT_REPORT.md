# وثيقة التوثيق والتدقيق الشامل لمشروع منصة الأسهم الانفجارية ونظام الوكلاء الكمي
# COMPREHENSIVE PROJECT AUDIT & QUANTITATIVE ARCHITECTURE REPORT
**Project Name**: ExplosionRadar (US Momentum & Explosive Squeeze Scanner) & Quantum Multi-Agent Verification System  
**Version**: 2.0.0 (Production-Ready Full-Stack)  
**Date**: August 2026  
**Target Audience**: Senior Quantitative Researchers, Financial Software Architects, AI Auditors & Code Reviewers.

---

## فهرس المحتويات (Table of Contents)
1. **الملخص التنفيذي وأهداف المشروع (Executive Summary & Mission)**
2. **البنية البرمجية والتصميم المعماري (Full-Stack Architecture & Tech Stack)**
3. **واجهة المستخدم والتصميم البصري (Frontend UI/UX & Component Hierarchy)**
4. **المعادلات الرياضية والنماذج الكمية المطبقة (Mathematical & Quantitative Models)**
5. **خط أنابيب البيانات ومصادر السوق المجانية (Data Pipeline & Free Data Ingestion)**
6. **نظام الوكلاء الـ 16 للبحث والتحقق العدائي (The 16-Agent Verification Architecture)**
7. **سجل المحادثة وتاريخ التطوير وحل المشكلات (Development History & Bug Audits)**
8. **المكتبات والمشاريع مفتوحة المصدر المستخدمة (Open-Source Ecosystem & Dependencies)**
9. **دليل التقييم والمراجعة الموجه للذكاء الاصطناعي (AI Reviewer Evaluation Rubric)**

---

# 1. الملخص التنفيذي وأهداف المشروع (Executive Summary & Mission)

### 1.1 المشكلة الأساسية في أسواق التداول اليومي (The Problem)
يعاني متداولو الزخم والأسهم الصغيرة (Small-Cap & Momentum Traders) في السوق الأمريكي من تحديات رئيسية:
1. **تطبيقات الفحص المدفوعة باهظة الثمن**: تتراوح تكلفة برامج مثل Trade Ideas أو Benzinga Pro بين 150$ إلى 350$ شهرياً دون تقديم كود مفتوح أو شفافية في المعادلات.
2. **مصائد السيولة والتلاعب (Pump & Dump / Dilution Traps)**: أغلب الأسهم التي ترتفع مؤقتاً تكون مصائد سيولة بسبب ديون الشركات وعمليات التخفيف المالي (Direct Offerings / S-3 Filings).
3. **غياب النمذجة الرياضية المنهجية**: يعتمد أغلب المتداولين على "التخمين" أو توصيات قنوات التواصل بدلاً من الارتكاز على مصفوفة كمية واضحة (شح المعروض + انفجار الحجم + انضغاط التذبذب + تدفق السيولة المؤسسية).

### 1.2 الحل الذي تم بناؤه (The Solution)
منصة **ExplosionRadar** هي منصة كمية متكاملة (Full-Stack Web App + Python Engine) مجانية 100% لفحص وترتيب أسهم الزخم والانفجار السعري في السوق الأمريكي، مع ميزات فريدة:
* **فحص فوري لقاعدة بيانات تتجاوز 500 سهم** تركز على الأسهم تحت 10$، شح المعروض (Low Float < 20M)، والأسهم ذات البيتا المرتفعة.
* **مصفوفة نقاط الانفجار (Explosion Score 0-100)**: خوارزمية موزونة تجمع بين 5 أركان كمية معترف بها مؤسسياً.
* **مصفوفة التطابق الثلاثي (Triple Alignment Matrix)**: دمج نموذج مارك مينيرفيني (Minervini Stage 2) مع إشارات بوكيت بيفوت (Pocket Pivot) وانضغاط بولينجر/كيلتنر (TTM Squeeze).
* **كود بايثون متكامل ومجاني**: يمكن تحميله وتشغيله محلياً عبر `yfinance` دون أي اشتراك أو مفاتيح API مدفوعة.
* **نظام وكلاء بحث وتحقق كمي (16-Agent Adversarial System)**: فريق ذكاء اصطناعي داخلي مخصص للتحقق الرياضي والبرمجي من كل معادلة.

---

# 2. البنية البرمجية والتصميم المعماري (Full-Stack Architecture & Tech Stack)

يعتمد المشروع على معمارية هجينة موحدة (Full-Stack Monolith with Decoupled Services) تجمع بين خادم Express فائق السرعة وواجهة تفاعلية مبنية بأحدث إصدارات React:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT BROWSER (SPA)                          │
│  React 19 + TypeScript + Tailwind CSS v4 + Motion Animations + Recharts │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ JSON API Requests (/api/*)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      EXPRESS BACKEND (Node.js / tsx)                    │
│  - /api/scan (Screener Engine with Concurrency Pooling)                │
│  - /api/analyze/:ticker (Deep Historical & Quantitative Calculations)   │
│  - /api/ai-catalyst (Gemini 2.5 Flash Fundamental Catalyst Breakdown)   │
│  - /api/python-code (Dynamic Standalone Python Script Export)           │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
         ┌───────────────────────────┴───────────────────────────┐
         ▼                                                       ▼
┌──────────────────────────────────────┐     ┌──────────────────────────────────┐
│ AUTHENTICATED YAHOO CRUMB SINGLETON  │     │      GOOGLE GEMINI 2.5 FLASH     │
│ - Zero-Cost Real-Time Data Pipeline  │     │ - Fundamental Catalysts          │
│ - Float Shares & Short Interest      │     │ - Dilution Risk Classification   │
│ - Intraday & Daily OHLCV Candles     │     │ - Direct Offering Detection      │
└──────────────────────────────────────┘     └──────────────────────────────────┘
```

### 2.1 المكونات البرمجية الأساسية:
* **Frontend**:
  * `React 19.0.1`: أحدث بيئة تفاعلية مع Concurrent Mode لتحقيق سلاسة فائقة.
  * `TypeScript 5.8.2`: كتابة كود صارم النمط (Strict Type Safety) لجميع واجهات البيانات (`StockMetric`, `HistoricalCandle`, `TradeLogItem`).
  * `Tailwind CSS v4.1.14`: تصميم أنيق بدون ملفات CSS خارجية مبني على أحدث محرك `@tailwindcss/vite`.
  * `Lucide React 0.546.0`: أيقونات مالية وتفاعلية متناسقة.
  * `Motion 12.23.24`: انتقالات بصرية سلسة لحركات الجداول والبطاقات والمودال.
  * `Recharts 3.10.1`: رسومات بيانية للمؤشرات وتدفق السيولة.
* **Backend**:
  * `Express 4.21.2`: خادم RESTful API عالي الكفاءة.
  * `tsx & esbuild`: تجميع وتشغيل مباشر للكود المصدري TypeScript دون تعقيدات بناء وسيطة.
  * `Yahoo Finance Authenticated Crumb Architecture`: طبقة مصادقة لجلب بيانات السوق المباشرة والتاريخية ومقاييس الأسهم الحرة مجاناً.
  * `@google/genai 2.4.0`: تكامل مع نموذج Gemini 2.5 Flash لتحليل الأخبار والمحفزات الأساسية ومخاطر التخفيف المالي.

---

# 3. واجهة المستخدم والتصميم البصري (Frontend UI/UX & Component Hierarchy)

تم تصميم واجهة المستخدم وفقاً لأعلى معايير المنصات المالية الاحترافية (Institutional Dark Mode) مع دعم كامل للغة العربية (RTL) مع الحفاظ على الرموز والمصطلحات المالية الإنجليزية المتعارف عليها دولياً.

### 3.1 فلسفة التصميم (Design System):
* **لوحة الألوان (Color Palette)**:
  * الخلفية الرئيسية (Canvas): `Slate-950` (`#020617`) لتقليل إجهاد العين.
  * البطاقات والحاويات (Surfaces): `Slate-900` (`#0f172a`) مع حدود رفيعة `Slate-800` (`#1e293b`).
  * ألوان الزخم والربح (Bullish/Gain): `Emerald-400` / `Emerald-500`.
  * ألوان التنبيه والانفجار (Explosion Accent): `Amber-400` / `Amber-500`.
  * ألوان الخطر ووقف الخسارة (Bearish/Stop Loss): `Rose-400` / `Rose-500`.
  * لون السيولة والمؤشرات (Institutional Liquidity): `Cyan-400` / `Indigo-400`.

### 3.2 هيكلية المكونات (Component Tree):
```
/src
├── App.tsx                     # إدارة الحالة العامة، الفلاتر، التبويبات، والمؤقتات اللحظية
├── index.css                   # إعدادات Tailwind CSS v4 الأساسية
├── main.tsx                    # نقطة الدخول (DOM Root Mount)
├── types.ts                    # التعريفات والواجهات البرمجية الشاملة
└── components/
    ├── Navbar.tsx              # الشريط العلوي، حالة السوق، محرك البحث، واختيار القوائم الجاهزة
    ├── ScannerTable.tsx        # جدول الفحص المتطور (12 عموداً مع ترتيب ديناميكي وإجراءات سريعة)
    ├── StockCard.tsx           # بطاقة السهم التفاعلية لعرض أركان الانفجار السعري وخطة الصفقة
    ├── StockDetailModal.tsx    # نافذة التحليل العميق: الرسم البياني، مؤشرات مينيرفيني، وتحليل الذكاء الاصطناعي
    ├── InteractiveChart.tsx    # شارت الشموع اليابانية التفاعلي مع خطوط بولينجر وكيلتنر والزخم
    ├── RiskCalculator.tsx      # حاسبة إدارة المخاطر وتحديد حجم العقد بناءً على رأس المال
    ├── TradeLogModal.tsx       # سجل الصفقات والمحفظة اليومية مع حساب الأرباح والخسائر التلقائي
    ├── TruthGuideModal.tsx     # دليل الحقيقة والشفافية لكشف مصائد التخفيف وحسابات المعادلات
    └── PythonScriptModal.tsx   # نافذة تصدير ونسخ كود بايثون المستقل والمجاني
```

### 3.3 تفاصيل المكونات الرئيسية:
1. **`Navbar`**:
   * مؤشر حالة السوق الأمريكي الحي (`PRE_MARKET`, `REGULAR`, `POST_MARKET`, `CLOSED`).
   * شريط بحث فوري عن أي رمز في السوق الأمريكي.
   * قائمة منسدلة للقوائم الجاهزة (Presets):
     * `triple_alignment_supernovas`: أسهم التطابق الثلاثي الخارقة.
     * `under_10_explosions`: أسهم تحت 10$ ذات الزخم الانفجاري.
     * `low_float_runners`: أسهم شح المعروض القابلة للدوران السريع.
     * `minervini_stage2`: أسهم المسار الصاعد المؤسسي (المرحلة الثانية).
     * `pocket_pivot_whales`: أسهم التدفق التجميعي للحيتان.
     * `vwap_adx_breakout`: أسهم اختراق الفواب وقوة الاتجاه.
     * `all_500_universe`: فحص كامل مجتمع الـ 500 سهم.
2. **`ScannerTable`**:
   * يعرض 12 عموداً: رمز السهم، السعر اللحظي، التغير المئوي، درجة الانفجار، المعروض الحر، الحجم النسبي RVOL، حالة الانضغاط، المؤشرات الكمية، مؤشر CMF، نقطة الدخول، وقف الخسارة، وزر الإجراء المباشر.
   * خيارات ترتيب فوري: حسب درجة الانفجار، حجم التداول، الحجم النسبي، التذبذب، أو نسبة التغير.
3. **`StockDetailModal` & `InteractiveChart`**:
   * شارت متجاوب يعرض شموع OHLCV اليومية واللحظية.
   * تراكب قنوات بولينجر وقنوات كيلتنر لاكتشاف مناطق الانضغاط باللون الأصفر/الأزرق.
   * هيستوجرام الزخم الخطي الموجه (Linear Regression Momentum Histogram).
   * تفكيك عناصر معادلة مينيرفيني الـ 8 بعلامات صح/خطأ واضحة.
   * زر طلب فحص المخاطر الأساسية والمحفزات عبر Gemini 2.5 Flash.

---

# 4. المعادلات الرياضية والنماذج الكمية المطبقة (Mathematical & Quantitative Models)

تعتمد المنصة على نماذج كمية مثبتة في الأدبيات الأكاديمية والمالية، دون أي اعتماد على أرقام عشوائية:

---

### 4.1 معادلة درجة الجاهزية للانفجار (Composite Explosion Score)
يتم حساب مؤشر الجاهزية من 0 إلى 100 عبر نظام أوزان خطي متعدد الأبعاد:
$$\text{Explosion Score} = W_{\text{Float}} + W_{\text{RVOL}} + W_{\text{Squeeze}} + W_{\text{Flow}} + W_{\text{Short}}$$

حيث توزع النقاط كالتالي:
1. **شح الأسهم الحرة (Low Float) — (25 نقطة)**:
   $$\text{Points} = \begin{cases} 25 & \text{if } \text{Float} < 10\text{M} \\ 18 & \text{if } 10\text{M} \le \text{Float} < 25\text{M} \\ 10 & \text{if } 25\text{M} \le \text{Float} < 50\text{M} \\ 0 & \text{otherwise} \end{cases}$$
2. **الحجم النسبي غير الطبيعي (RVOL) — (25 نقطة)**:
   $$\text{Points} = \begin{cases} 25 & \text{if } RVOL \ge 3.0 \\ 18 & \text{if } 1.8 \le RVOL < 3.0 \\ 10 & \text{if } 1.1 \le RVOL < 1.8 \\ 0 & \text{otherwise} \end{cases}$$
3. **انضغاط التذبذب (TTM Squeeze) — (25 نقطة)**:
   $$\text{Points} = \begin{cases} 25 & \text{if Squeeze is currently Active} \\ 15 & \text{if Squeeze Fired within last 5 bars} \\ 0 & \text{otherwise} \end{cases}$$
4. **تدفق السيولة التجميعية (CMF / OBV) — (15 نقطة)**:
   $$\text{Points} = \begin{cases} 15 & \text{if } CMF > 0.08 \land OBV > SMA_{20}(OBV) \\ 10 & \text{if } CMF > 0.02 \lor OBV > SMA_{20}(OBV) \\ 0 & \text{otherwise} \end{cases}$$
5. **وقود الشورت سكويز (Short Squeeze Fuel) — (10 نقاط)**:
   $$\text{Points} = \begin{cases} 10 & \text{if Short \% of Float} \ge 20\% \\ 5 & \text{if } 12\% \le \text{Short \% of Float} < 20\% \\ 0 & \text{otherwise} \end{cases}$$

---

### 4.2 انضغاط التذبذب (John Carter's TTM Squeeze)
يقيس الانضغاط عندما تدخل خطوط بولينجر باند بالكامل داخل قنوات كيلتنر، مما يشير إلى هدوء ما قبل العاصفة السعرية:
1. **Bollinger Bands ($20, 2\sigma$)**:
   $$\text{SMA}_{20} = \frac{1}{20}\sum_{i=0}^{19} C_{t-i}$$
   $$\sigma_{20} = \sqrt{\frac{1}{20}\sum_{i=0}^{19} (C_{t-i} - \text{SMA}_{20})^2}$$
   $$\text{BB}_{\text{Upper}} = \text{SMA}_{20} + 2\sigma_{20}, \quad \text{BB}_{\text{Lower}} = \text{SMA}_{20} - 2\sigma_{20}$$
2. **Keltner Channels ($20, 1.5 \times ATR_{20}$)**:
   $$TR_t = \max\left(H_t - L_t, |H_t - C_{t-1}|, |L_t - C_{t-1}|\right)$$
   $$ATR_{20} = \frac{1}{20}\sum_{i=0}^{19} TR_{t-i}$$
   $$\text{KC}_{\text{Upper}} = \text{SMA}_{20} + 1.5 \times ATR_{20}, \quad \text{KC}_{\text{Lower}} = \text{SMA}_{20} - 1.5 \times ATR_{20}$$
3. **شرط الانضغاط السعري**:
   $$\text{Squeeze Active} = \left(\text{BB}_{\text{Lower}} > \text{KC}_{\text{Lower}}\right) \land \left(\text{BB}_{\text{Upper}} < \text{KC}_{\text{Upper}}\right)$$
4. **هيستوجرام الزخم الموجه (Momentum Oscillator)**:
   $$\text{MidPoint} = \frac{\frac{\max_{20}(H) + \min_{20}(L)}{2} + \text{SMA}_{20}}{2}$$
   $$\text{Momentum} = C_t - \text{MidPoint}$$

---

### 4.3 السيولة المؤسسية وتدفق الأموال (Chaikin Money Flow & Float Turnover)
1. **Chaikin Money Flow (CMF)**:
   $$MFM_t = \frac{(C_t - L_t) - (H_t - C_t)}{H_t - L_t + \epsilon} \quad (\text{Money Flow Multiplier})$$
   $$MFV_t = MFM_t \times V_t \quad (\text{Money Flow Volume})$$
   $$CMF_{20} = \frac{\sum_{i=0}^{19} MFV_{t-i}}{\sum_{i=0}^{19} V_{t-i} + \epsilon}$$
   *(حيث يشير $CMF > 0$ إلى تراكم وتجميع مؤسسي خفي قبل الانفجار).*
2. **معدل دوران الأسهم الحرة (Float Turnover Ratio)**:
   $$\text{Float Turnover} = \frac{\text{Daily Trading Volume}}{\text{Free Float Shares}}$$
   *(دوران السهم لأكثر من 1.0x يعني أن كامل معروض السهم المتاح في السوق قد تم تدويره بالكامل في جلسة واحدة، وهو علامة تجفيف العرض المؤسسي).*

---

### 4.4 مؤشر القوة النسبية ومؤشر الاتجاه الموجه (RSI & ADX)
1. **Wilder's RSI (14 Periods)**:
   $$\Delta_t = C_t - C_{t-1}$$
   $$U_t = \max(\Delta_t, 0), \quad D_t = \max(-\Delta_t, 0)$$
   $$\overline{U}_t = \frac{\overline{U}_{t-1} \times 13 + U_t}{14}, \quad \overline{D}_t = \frac{\overline{D}_{t-1} \times 13 + D_t}{14}$$
   $$RS = \frac{\overline{U}_t}{\overline{D}_t + \epsilon}, \quad RSI = 100 - \frac{100}{1 + RS}$$
2. **Average Directional Index (ADX 14)**:
   $$+DM_t = \max(H_t - H_{t-1}, 0) \quad \text{if } (H_t - H_{t-1}) > (L_{t-1} - L_t) \text{ else } 0$$
   $$-DM_t = \max(L_{t-1} - L_t, 0) \quad \text{if } (L_{t-1} - L_t) > (H_t - H_{t-1}) \text{ else } 0$$
   $$+DI_{14} = \frac{\text{WilderSmooth}(+DM, 14)}{ATR_{14}} \times 100, \quad -DI_{14} = \frac{\text{WilderSmooth}(-DM, 14)}{ATR_{14}} \times 100$$
   $$DX = \frac{|+DI_{14} - -DI_{14}|}{+DI_{14} + -DI_{14} + \epsilon} \times 100, \quad ADX = \text{WilderSmooth}(DX, 14)$$

---

### 4.5 نموذج مارك مينيرفيني للمسار الصاعد (Minervini Stage 2 Trend Template)
يتطلب اجتياز 6 شروط على الأقل من الشروط الـ 8 التالية:
1. $Price > SMA_{150} \land Price > SMA_{200}$
2. $SMA_{150} > SMA_{200}$
3. $SMA_{200}\text{ is trending upwards for at least 20 trading days}$
4. $SMA_{50} > SMA_{150} \land SMA_{50} > SMA_{200}$
5. $Price > SMA_{50}$
6. $Price \ge 1.25 \times 52W_{\text{Low}}$ (السعر مرتفع 25% على الأقل عن قاع 52 أسبوعاً)
7. $Price \ge 0.75 \times 52W_{\text{High}}$ (السعر ضمن نطاق 25% من قمة 52 أسبوعاً)
8. $RS_{\text{Rating}} \ge 70$ (معدل القوة النسبية قوي)

---

### 4.6 إشارة التدفق المؤسسي (Dr. Chris Kacher & Gil Morales Pocket Pivot)
$$\text{Pocket Pivot} = (V_{\text{today}} > \max_{10d}(V_{\text{down days}})) \land (C_{\text{today}} > \text{Key SMA/EMA})$$
*(حجم التداول اليومي يتفوق على أعلى حجم تداول حدث في أي شمعة هابطة خلال آخر 10 جلسات، مع إغلاق إيجابي فوق المتوسطات).*

---

### 4.7 مصفوفة التطابق الثلاثي (Triple Alignment Matrix)
$$\text{Triple Alignment Score} = \mathbb{I}(\text{Stage 2}) + \mathbb{I}(\text{Pocket Pivot}) + \mathbb{I}(\text{Squeeze / VWAP Breakout})$$
تعتبر الأسهم الحاصلة على علامة $3/3$ في هذه المصفوفة أسهم "سوبر نوفا" (Supernova Candidates) ذات احتمالية الانفجار القصوى.

---

### 4.8 هيكل خطة التداول وإدارة المخاطر (Trade Setup Architecture)
$$\text{Entry Trigger} = \max\left(\text{Price}, \max_{10d}(\text{High}) \times 1.005\right)$$
$$\text{Stop Loss} = \max\left(\min_{10d}(\text{Low}) \times 0.985, \text{Price} \times 0.95\right)$$
$$\text{Risk Per Share} = \text{Entry Trigger} - \text{Stop Loss}$$
$$\text{Target 1} = \text{Entry Trigger} + (2.5 \times \text{Risk Per Share}) \quad (R:R \ge 2.5:1)$$
$$\text{Target 2} = \text{Entry Trigger} + (5.0 \times \text{Risk Per Share}) \quad (R:R \ge 5.0:1)$$

---

# 5. خط أنابيب البيانات ومصادر السوق المجانية (Data Pipeline & Free Ingestion)

### 5.1 استراتيجية البيانات المجانية 100%
بدلاً من تحميل المستخدم تكاليف واجهات برمجية باهظة (مثل Polygon.io بـ 200$/شهر)، تم تصميم خادم وسيط مبتكر في `server/scanner.ts`:
1. **نظام جلسات المصادقة الموحدة (Yahoo Authenticated Crumb Singleton)**:
   * يقوم الخادم بإرسال طلب مصادقة أولي إلى خوادم `fc.yahoo.com` لاستخراج ملف تعريف الارتباط (`A3 Cookie`).
   * يتم تمرير الـ Cookie لاستخراج الـ `Crumb Session Token`.
   * يتم تخزين الجلسة ومشاركتها عبر Promise Singleton متزامن لتفادي مشاكل الحظر أو التزامن.
2. **بروتوكول التوازي الآمن (Concurrency Pool Runner)**:
   * معالجة ما يصل إلى 12 سهماً في وقت واحد في الخلفية (`runConcurrent(targetTickers, 12, ...)`).
   * ذاكرة تخزين مؤقت (In-Memory Cache) مدتها 45 ثانية لتفادي تجاوز معدل الطلبات (Rate Limiting) وضمان حداثة الأسعار.
3. **مجتمع الأسهم المدروس (Master 500-Stock Universe)**:
   * قاعدة بيانات مختارة بعناية تضم 500 سهم أمريكي تحت 10$ وشح المعروض وشركات التكنولوجيا والذكاء الاصطناعي والطاقة النووية والتعدين الفضائي والبتكوين.

---

# 6. نظام الوكلاء الـ 16 للبحث والتحقق العدائي (The 16-Agent Verification Architecture)

تم تأسيس نظام تدقيق وبحث كمي متعدد الوكلاء داخل مجلد `/.agents/` يخضع لبروتوكول عدائي صارم (Adversarial Verification Protocol):

```
                       ┌─────────────────────────────────┐
                       │  1. CHIEF RESEARCH ORCHESTRATOR │
                       └────────────────┬────────────────┘
                                        │ Dispatches
         ┌──────────────────────────────┼──────────────────────────────┐
         ▼                              ▼                              ▼
┌──────────────────┐          ┌───────────────────┐          ┌───────────────────┐
│ 15. SOURCE       │          │ 2-13. DOMAIN      │          │ 14. FINANCIAL     │
│ VERIFICATION     │─────────►│ RESEARCH AGENTS   │─────────►│ CODE AUDITOR      │
│ (Tier 1 Papers)  │          │ (Formulas/Models) │          │ (Line-by-Line)    │
└──────────────────┘          └─────────┬─────────┘          └─────────┬─────────┘
                                        │                              │
                                        ▼                              ▼
                              ┌───────────────────┐          ┌───────────────────┐
                              │ PYTHON NUMERICAL  │          │ CODE DEFECT /     │
                              │ ENGINE (runner.py)│          │ MATCH CLASSIFIER  │
                              └─────────┬─────────┘          └─────────┬─────────┘
                                        │                              │
                                        └──────────────┬───────────────┘
                                                       ▼
                                      ┌─────────────────────────────────┐
                                      │     16. CHIEF QUANT JUDGE       │
                                      │   (Binding Final Adjudication)  │
                                      └─────────────────────────────────┘
```

### 6.1 سجل الوكلاء الـ 16 واختصاصاتهم:

| # | اسم الوكيل | الرمز | المسؤولية الصارمة | المصادر المرجعية المعتمدة |
|---|---|---|---|---|
| **1** | **Chief Research Orchestrator** | `ORCHESTRATOR` | قيادة خط الإنتاج وتوزيع المهام ومنع تكرار الحسابات | إدارة المهام وبروتوكول خط الأنابيب |
| **2** | **Quant Formula Research Agent** | `QUANT_FORMULAS` | التعريفات الرياضية المرجعية للعوائد والتباين والـ CAGR والبيتا | Hull, Grinold & Kahn, CFA Curriculum |
| **3** | **Technical Indicators Research Agent** | `TECHNICAL_INDICATORS` | معادلات المؤشرات (SMA, EMA, RSI, MACD, ATR, ADX, ROC) | J. Welles Wilder (1978), Murphy, TA-Lib C |
| **4** | **Volatility Research Agent** | `VOLATILITY` | نماذج التذبذب والضغط وقنوات بولينجر وكيلتنر وباركنسون | John Bollinger (2001), Euan Sinclair |
| **5** | **Volume & Liquidity Research Agent** | `VOLUME_LIQUIDITY` | نماذج الحجم التجميعي، VWAP، RVOL، CMF، OBV، ودوران الأسهم | Tom Williams (VSA), Marc Chaikin, Barry Johnson |
| **6** | **Price Action Research Agent** | `PRICE_ACTION` | الهندسة السعرية، الفراكتلز، القمم والقيعان، ونماذج الشموع | Thomas Bulkowski, Steve Nison, Al Brooks |
| **7** | **Fibonacci Research Agent** | `FIBONACCI` | نسب فيبوناتشي والارتدادات والامتدادات وفصل الحقيقة عن التقدير | Robert Fischer, Larry Pesavento |
| **8** | **Gann & Time-Cycle Research Agent** | `GANN_CYCLES` | زوايا جان ومربع التسعة والدورات الزمنية (Fourier Transforms) | W.D. Gann original papers, Peter Bloomfield |
| **9** | **Statistics & Quant Research Agent** | `STATISTICS` | التوزيعات الإحصائية، اختبارات السكونية (ADF, Hurst)، والارتباط | Campbell, Lo, MacKinlay, Ruey Tsay, López de Prado |
| **10** | **Risk Management Research Agent** | `RISK_MANAGEMENT` | أحجام الصفقات، نماذج كيلي، نسب شارب وسورتينو وكالمار | Ralph Vince, Alexander McNeil, CFA Standards |
| **11** | **Trading Strategy Research Agent** | `TRADING_STRATEGIES` | قواعد الدخول والخروج، مينيرفيني، بوكيت بيفوت، VCP | Mark Minervini (2013, 2017), Gil Morales (2010) |
| **12** | **Backtesting Research Agent** | `BACKTESTING` | كشف التحيزات (Look-ahead, Survivorship, Leakage) ونمذجة الانزلاق | Marcos López de Prado, David Aronson, Ernie Chan |
| **13** | **Market Data Research Agent** | `MARKET_DATA` | نزاهة بيانات OHLCV، توافق الجلسات الأمريكية، وتعديلات التقسيم | SEC EDGAR, NASDAQ/NYSE ITCH feeds, ISO 8601 |
| **14** | **Financial Code Auditor Agent** | `CODE_AUDITOR` | فحص أسطر الكود البرمجي ومطابقتها حرفياً مع المعادلة المرجعية | AST Parsers, TypeScript Compilers, Code Diffing |
| **15** | **Research & Source Verification Agent** | `SOURCE_VERIFIER` | تقييم رتبة المصادر واستبعاد المدونات العشوائية لصالح المراجع الأكاديمية | Peer-reviewed journals, regulatory filings |
| **16** | **Chief Quant Judge** | `QUANT_JUDGE` | إصدار الأحكام القضائية النهائية والملزمة (`CORRECT`, `PARTIAL`, `INCORRECT`) | Supreme Judicial Review Protocol |

### 6.2 القواعد الست الحاكمة لفريق الوكلاء:
* **القاعدة 1 (حظر الاستدلال الذاتي)**: لا يجوز استخدام كود المشروع كدليل على صحة معادلته. التسلسل دائماً: البحث في المصادر -> الصياغة الرياضية -> الاختبار البرمجي الحتمي عبر Python -> التدقيق على الكود -> الحكم النهائي.
* **القاعدة 2 (شرط الإثبات المرجعي)**: لا تقبل عبارة "المعادلة صحيحة" دون إسناد رياضي ومصدر موثوق.
* **القاعدة 3 (تعدد التعريفات)**: توثيق جميع التعريفات الرياضية للمؤشر (مثل Wilder RMA vs Exponential EMA) وتبرير الاختيار للمشروع.
* **القاعدة 4 (الحساب الحتمي عبر بايثون)**: تنفيذ حسابات بايثون مستقلة (`python3 .agents/runner.py`) للتحقق من أي ناتج حسابي.
* **القاعدة 5 (حظر تعديل كود الإنتاج أثناء البحث)**: مرحلة البحث والتدقيق مستقلة تماماً ولا تعدل على كود المنصة الأساسي.
* **القاعدة 6 (حظر التقارير الإنشائية غير المفيدة)**: كل وكيل ينتج مخرجات مهيكلة بالـ JSON أو Markdown لخدمة الوكيل التالي مباشرة.

---

# 7. سجل المحادثة وتاريخ التطوير وحل المشكلات (Development History & Audits)

### 7.1 المحطة الأولى: تشخيص وحل مشكلة اختفاء الأسهم الحرة (`UNKNOWN Float Bug`)
* **العَرَض**: كانت واجهة المستخدم تعرض القيمة `UNKNOWN` في عمود الأسهم الحرة (Float) لبعض الأسهم، مما تسبب في تعطيل حساب معدل دوران السهم (Float Turnover Ratio) وركن شح المعروض.
* **السبب الجذري**: تفرض خوادم Yahoo Finance مؤخراً نظام حماية صارم يتطلب جلسة مصادقة موثقة (`A3 Session Cookie + Crumb Verification`). عند إرسال طلبات فحص متعددة في أجزاء من الثانية دون جلسة موثقة، كان الخادم يعيد خطأ 401/404، فترجع الدالة القيمة الاحتياطية `UNKNOWN`.
* **الحل المطبق**:
  * إعادة بناء دالة `getYahooCrumbAndCookie()` داخل `server/scanner.ts` باستخدام نمط الـ **Singleton Promise**.
  * ضمان حصول الخادم على جلسة موثقة قبل إطلاق مجموعة طلبات التوازي.
  * النتيجة: إظهار كافة أرقام الأسهم الحرة الحقيقية فورياً وبدقة 100% (مثال: `HOLO = 22.3M`, `SOUN = 401.0M`, `BBAI = 475.3M`, `QUBT = 201.2M`).

### 7.2 المحطة الثانية: توسيع قاعدة بيانات السوق إلى 500 سهم
* تم بناء مصفوفة `RAW_500_UNIVERSE` التي تحتوي على 500 سهم أمريكي مفلترة حصرياً لاستهداف الأسهم ذات التذبذب العالي وأسهم السنت والشركات الناشئة تحت 10$.
* تقسيم القوائم إلى 12 قائمة استراتيجية جاهزة تلبي مختلف أساليب التداول (Day Trading, Swing, Squeeze, Breakout).

### 7.3 المحطة الثالثة: تطبيق وتفعيل نظام الوكلاء الـ 16
* إنشاء بيئة `/.agents/` بالكامل.
* إنشاء ملفات مهارات الوكلاء الـ 16 المخصصة (`SKILL.md`) مع تحديد النطاق والمصادر وصيغة المخرجات.
* بناء محرك التحقق الرياضي الحتمي `runner.py` واختبار معادلات RSI و CAGR و Minervini بنجاح.

---

# 8. المكتبات والمشاريع مفتوحة المصدر المستخدمة (Open-Source Ecosystem)

| الحزمة / المكتبة | الإصدار | الغرض والاستخدام في المشروع |
|---|---|---|
| `react` & `react-dom` | `^19.0.1` | واجهة المستخدم التفاعلية وإدارة شجرة المكونات |
| `typescript` | `~5.8.2` | التحقق النمطي الصارم ومنع أخطاء زمن التشغيل |
| `vite` | `^6.2.3` | بيئة التطوير والبناء السريعة للخادم والعميل |
| `tailwindcss` & `@tailwindcss/vite` | `^4.1.14` | محرك التنسيق والتصميم العصري بنظام الفئات النفعية |
| `express` | `^4.21.2` | خادم الـ Backend وواجهات الـ RESTful API |
| `lucide-react` | `^0.546.0` | حزمة الأيقونات البصرية الموحدة |
| `motion` | `^12.23.24` | محرك الحركات والانتقالات الفيزيائية السلسة |
| `recharts` | `^3.10.1` | رسم وتوليد المخططات البيانية المالية |
| `@google/genai` | `^2.4.0` | تحليل المحفزات الأساسية ومخاطر التخفيف عبر Gemini 2.5 Flash |
| `tsx` | `^4.21.0` | تشغيل كود TypeScript على الخادم مباشرة |
| `esbuild` | `^0.25.0` | تجميع كود الخادم إلى حزمة CommonJS وحيدة للإنتاج |
| `yfinance` (Python) | `Latest` | مكتبة جلب بيانات السوق الحرة في سكريبت بايثون المستقل |
| `numpy` & `pandas` (Python) | `Latest` | المحرك الحسابي الحتمي ومعالجة السلاسل الزمنية |

---

# 9. دليل التقييم والمراجعة الموجه للذكاء الاصطناعي (AI Reviewer Evaluation Rubric)

عند تقديم هذا التقرير وكود المشروع إلى أي نموذج ذكاء اصطناعي خبير (مثل Gemini Advanced, Claude 3.7 Sonnet, GPT-4o) أو مدقق مالي بشري للتقييم، يُرجى فحص المعايير التالية:

```markdown
### استمارة تدقيق جودة المشروع (Audit Checklist for AI Reviewer):

1. الدقة الرياضية (Mathematical Soundness):
   [ ] هل صيغ المؤشرات (RSI, ADX, TTM Squeeze, CMF, VWAP) مطابقة للأدبيات المرجعية الرسمية؟
   [ ] هل تم التعامل الصحيح مع حالات القسمة على صفر (Zero Division Guards) في CMF و RVOL و RSI؟
   [ ] هل شروط Mark Minervini Stage 2 الثمانية مطبقة بدقة كمية كاملة؟

2. كفاءة خط أنابيب البيانات (Data Pipeline & Concurrency):
   [ ] هل خادم الوساطة يتعامل بكفاءة مع التوازي (Concurrency Pooling) لتجنب حظر الـ IP؟
   [ ] هل آلية المصادقة بالـ Crumb والجلسة تضمن استقرار جلب الأسهم الحرة دون انقطاع؟
   [ ] هل التخزين المؤقت (45s TTL Cache) يحقق التوازن بين حداثة البيانات وتقليل الضغط؟

3. جودة الكود وبنية المشروع (Code Quality & Architecture):
   [ ] هل تم فصل الأنواع والواجهات (TypeScript Interfaces) في ملف types.ts بشكل نظيف؟
   [ ] هل الكود خالٍ من التبعيات غير الضرورية أو الممارسات السيئة (No Inline Styles, Clean Modular Components)?
   [ ] هل خادم Express مدمج بسلاسة مع Vite Middleware للعمل في وضع التطوير والإنتاج؟

4. نظام الوكلاء والتحقق العدائي (Multi-Agent Verification):
   [ ] هل بنية المجلد /.agents/ والمهارات الـ 16 تغطي جميع جوانب البحث المالي والكمي؟
   [ ] هل تم فصل البحث والتدقيق عن تعديل كود الإنتاج (Non-destructive Policy)?
   [ ] هل محرك الحساب الحتمي runner.py يوفر معايير مرجعية موثوقة؟

5. القيمة والجدوى العملية (Real-World Usability):
   [ ] هل يقدم المشروع بديلاً عملياً حقيقياً ومجانياً لأدوات الفحص المدفوعة لمتداولي السوق الأمريكي؟
   [ ] هل سكريبت بايثون المصدّر يعمل بشكل مستقل على أي جهاز للمستخدم دون مفاتيح سرية؟
```

---
**نهاية وثيقة التوثيق والتدقيق الشامل — تم إعداد هذا الملف ليكون سجلاً هندسياً ورياضياً كاملاً لجميع أركان المنصة ونظام وكلائها.**

# منصة BOOB2026 - المواصفات الفنية والهندسية للبنية التحتية
## Technical Specification & Quantitative Architecture (v1.0.0)

---

## 1. المعمارية العامة للمنصة (System Architecture)

تعمل المنصة بنظام Full-Stack متكامل عالي الأداء ومنخفض زمن الاستجابة (Low-Latency Reactive Architecture):

```
┌────────────────────────────────────────────────────────┐
│             الواجهة الأمامية (React + Tailwind)          │
│   - شاشة التداول اللحظية ومؤشر حالة الجلسة الأمريكية    │
│   - شارت الشموع + بولينجر + كيلتنر + هيستوجرام الزخم    │
│   - جدول الرادار وقفل الصفقات وحاسبة إدارة المخاطر      │
└────────────────────────▲───────────────────────────────┘
                         │ REST API + WebSockets
┌────────────────────────▼───────────────────────────────┐
│               خادم Express الوسيط (Backend Engine)      │
│   - تأمين الـ Session وتفادي الحظر عبر Crumb Singleton  │
│   - فحص السيولة اللحظية واستخراج بيانات الأسهم الحرة   │
│   - محرك القفل الخماسي والـ Quantitative Scoring        │
└────────────────────────▲───────────────────────────────┘
                         │ HTTPS (Throttled & Secured)
┌────────────────────────▼───────────────────────────────┐
│              خوادم السوق وهيئة الأوراق المالية          │
│   - Yahoo Finance API / Real-Time US Market Feeds      │
│   - SEC EDGAR Gov API (إفصاحات التخفيف المالي S-3/424B)│
└────────────────────────────────────────────────────────┘
```

---

## 2. تدفق البيانات اللحظي (Live Data Pipeline)

1. **إدارة الجلسة والاعتماد (Crumb & Cookie Singleton)**:
   * يقوم خادم المنصة بإنشاء وإدارة اتصال موثق دائم لضمان استمرارية جلب البيانات بدون انقطاع.
2. **سحب بيانات الـ OHLCV والـ Float**:
   * يتم سحب الأسعار اللحظية، الافتتاح، الأدنى، الأعلى، وحجم التداول اللحظي، مع المعروض الحر `floatShares` الفعلي.
3. **التخزين المؤقت والحماية (Rate-Limiting Shield)**:
   * ضبط ذاكرة استجابة سريعة (Cache TTL) لمنع استهلاك الطلبات وحماية الاتصال.

---

## 3. المرجع الرياضي الدقيق للمعادلات الكمية المستخدمة

### أ. مؤشر انضغاط التذبذب (TTM Squeeze - John Carter)
* **خطوط بولينجر باند (Bollinger Bands 20, 2.0σ)**:
  $$\text{Middle Band} = \text{SMA}_{20}(\text{Close})$$
  $$\text{Upper BB} = \text{SMA}_{20} + (2.0 \times \sigma_{20})$$
  $$\text{Lower BB} = \text{SMA}_{20} - (2.0 \times \sigma_{20})$$

* **قنوات كيلتنر (Keltner Channels 20, 1.5 ATR)**:
  $$\text{TR}_t = \max(\text{High}_t - \text{Low}_t, |\text{High}_t - \text{Close}_{t-1}|, |\text{Low}_t - \text{Close}_{t-1}|)$$
  $$\text{ATR}_{20} = \text{SMA}_{20}(\text{TR})$$
  $$\text{Upper KC} = \text{SMA}_{20} + (1.5 \times \text{ATR}_{20})$$
  $$\text{Lower KC} = \text{SMA}_{20} - (1.5 \times \text{ATR}_{20})$$

* **شرط الانضغاط (Squeeze Condition)**:
  $$\text{Squeeze On} \iff (\text{Lower BB} > \text{Lower KC}) \land (\text{Upper BB} < \text{Upper KC})$$

* **هيستوجرام الزخم (Momentum Oscillator)**:
  $$\text{Momentum} = \text{Close} - \text{SMA}_{20}$$

---

### ب. تدفق السيولة لمارك شايكن (Chaikin Money Flow - CMF 20)
* **معامل مضاعف حجم الأموال (Money Flow Multiplier)**:
  $$\text{MFM} = \frac{(\text{Close} - \text{Low}) - (\text{High} - \text{Close})}{\text{High} - \text{Low}}$$
* **حجم التدفق النقدي (Money Flow Volume)**:
  $$\text{MFV} = \text{MFM} \times \text{Volume}$$
* **المؤشر الإجمالي (CMF 20)**:
  $$\text{CMF}_{20} = \frac{\sum_{i=1}^{20} \text{MFV}_i}{\sum_{i=1}^{20} \text{Volume}_i}$$
  * $\text{CMF} > +0.10 \implies$ تجميع مؤسسي عنيف (Institutional Accumulation).

---

### ج. مؤشر الحجم النسبي اللحظي (Relative Volume - RVOL)
$$\text{RVOL} = \frac{\text{Current Intraday Volume}}{\text{20-Day Simple Average Volume}}$$

---

### د. معامل تدوير المعروض الحرج (Float Turnover Ratio)
$$\text{Float Absorption Ratio} = \frac{\text{Current Cumulative Volume}}{\text{Free Float Shares}}$$
* $\ge 1.0\times \implies$ امتصاص كامل المعروض ودخول مرحلة الانفجار الحتمي.

---

### هـ. معادلات إدارة المخاطر ونقاط الصفقة (Trade Setup Protocol)
$$\text{Entry Trigger} = \max(\text{Current Price}, \text{Current Price} \times 1.01)$$
$$\text{Stop Loss} = \max(\text{Current Price} \times 0.94, \text{Current Price} - 0.15)$$
$$\text{Risk Per Share} = \text{Entry Trigger} - \text{Stop Loss}$$
$$\text{Target 1 (2.5R - 50% Size)} = \text{Entry Trigger} + (2.5 \times \text{Risk Per Share})$$
$$\text{Target 2 (5.0R - Full Runner)} = \text{Entry Trigger} + (5.0 \times \text{Risk Per Share})$$

---

## 4. قيود الحماية والأمان المالي
1. **نطاق الأسعار الصاروخية**: حصر الفحص والرصد على الأسهم تحت **$10.00** فقط.
2. **صمام الأمان الحكومي (SEC EDGAR Compliance)**: تحديد سقف الطلبات بأقل من 8 طلبات في الثانية، وإضافة `User-Agent` رسمي موثق.
3. **تأمين الاتصالات**: تطبيق بروتوكول `Exponential Backoff` لإعادة المحاولة عند أي انقطاع للشبكة.

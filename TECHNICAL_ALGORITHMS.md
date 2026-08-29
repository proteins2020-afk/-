# المعايير الخوارزمية الكمية المعتمدة عالمياً والفروقات التقنية
**وثيقة التدقيق الرياضي والتحليل الخوارزمي الصارم (Institutional Mathematical Audit)**  
**تاريخ التوثيق:** 26 أغسطس 2026

---

## 1. مؤشر انضغاط الزخم (John Carter's TTM Squeeze)

### 1.1 التعريف والمعادلة الرياضية الدقيقة عالمياً
مؤشر **TTM Squeeze** (الذي ابتكره John F. Carter في كتابه *Mastering the Trade*) يقيس فترات انخفاض التذبذب الشديد (انضغاط الطاقة السعرية) التي تسبق الانفجارات السعرية العنيفة.

يتكون المؤشر من مقارنة هندسية بين حزمتين (Bands):
1. **بولينجر باندز (Bollinger Bands - BB):**
   $$\text{SMA}_{20} = \frac{1}{20} \sum_{i=1}^{20} C_i$$
   $$\sigma_{20} = \sqrt{\frac{1}{20} \sum_{i=1}^{20} (C_i - \text{SMA}_{20})^2}$$
   $$\text{BB}_{\text{Upper}} = \text{SMA}_{20} + 2.0 \cdot \sigma_{20}$$
   $$\text{BB}_{\text{Lower}} = \text{SMA}_{20} - 2.0 \cdot \sigma_{20}$$

2. **قنوات كيلتنر (Keltner Channels - KC) باستخدام Wilder's ATR:**
   $$\text{EMA}_{20} = \text{EMA}(C, 20)$$
   $$\text{TR}_t = \max(H_t - L_t, |H_t - C_{t-1}|, |L_t - C_{t-1}|)$$
   $$\text{ATR}_{14} = \text{WilderEMA}(\text{TR}, 14) = \frac{\text{ATR}_{t-1} \cdot 13 + \text{TR}_t}{14}$$
   $$\text{KC}_{\text{Upper}} = \text{EMA}_{20} + 1.5 \cdot \text{ATR}_{14}$$
   $$\text{KC}_{\text{Lower}} = \text{EMA}_{20} - 1.5 \cdot \text{ATR}_{14}$$

3. **شرط حدوث الانضغاط (The Squeeze Condition):**
   $$\text{Is\_Squeeze} = (\text{BB}_{\text{Upper}} < \text{KC}_{\text{Upper}}) \land (\text{BB}_{\text{Lower}} > \text{KC}_{\text{Lower}})$$
   *المعنى:* عندما تدخل حدود بولينجر بالكامل داخل حدود كيلتنر، يكون السوق في حالة انضغاط تذبذب غير مسبوق (Squeeze ON = نقطة برتقالية/سوداء). وعندما تخرج حدود بولينجر خارج كيلتنر، ينفجر السعر (Squeeze Fired = نقطة خضراء).

4. **مدرج الزخم الخطي (Linear Regression Momentum Oscillator):**
   $$\Delta_t = C_t - \left( \frac{\text{KC}_{\text{Upper}} + \text{KC}_{\text{Lower}}}{2} \right) = C_t - \text{EMA}_{20}$$
   $$\text{Squeeze\_Momentum} = \text{LinearRegressionSlope}(\Delta, 20) \cdot 19 + \text{Intercept}$$
   - إذا كان الزخم $> 0$ ويتزايد $\rightarrow$ زخم صاعد قوي (Bright Cyan).
   - إذا كان الزخم $> 0$ ويتناقص $\rightarrow$ زخم صاعد يضعف (Dark Blue).
   - إذا كان الزخم $< 0$ ويتناقص $\rightarrow$ زخم هابط قوي (Bright Red).
   - إذا كان الزخم $< 0$ ويتزايد $\rightarrow$ زخم هابط يخف (Yellow).

---

## 2. معادلة الحجم النسبي اللحظي (Relative Volume - RVOL)

### 2.1 المعادلة القياسية المعتمدة في Wall Street
لا يُحسب الحجم النسبي بمقارنة حجم اليوم بالمتوسط اليومي الكامل فقط، بل بمقارنة **الحجم المتراكم في اللحظة الزمنية الحالية ($t$)** بـ **متوسط الحجم التراكمي لنفس الدقيقة** خلال الـ 20 يوماً الماضية:

$$\text{RVOL}_{t} = \frac{\text{CumulativeVolume}_{\text{Today}}(t)}{\frac{1}{20} \sum_{d=1}^{20} \text{CumulativeVolume}_{d}(t)}$$

وفي التحليل اليومي الشامل:
$$\text{RVOL}_{\text{Daily}} = \frac{\text{Current Bar Volume}}{\text{SMA}(\text{Volume}, 20)}$$

- **$\text{RVOL} \ge 2.0$:** دخول سيولة مؤسسية استثنائية (Institutional Footprint).
- **$\text{RVOL} \ge 5.0$:** حالة انفجار سعري هائل (Supernova Spike).
- **$\text{RVOL} < 0.8$:** جفاف حجمي (Volume Dry-Up).

---

## 3. مقارنة المنطق البرمجي في النظام وتحديد الفجوات التقنية

| العنصر الرياضي | المعادلة العالمية الصارمة (John Carter / Wall St) | التطبيق في المحرك (Python FastAPI + Node.js) | تقييم الدقة وتأثيرها على المتداول |
| :--- | :--- | :--- | :--- |
| **Keltner Channel Multiplier** | $1.5 \times \text{ATR}$ أو $2.0 \times \text{ATR}$ | تم تثبيت المضاعف عند $1.5 \times \text{ATR}$ | ✅ **مطابق 100%** للمعيار القياسي المعتمد في Thinkorswim و TradingView. |
| **نوع تنعيم ATR** | Wilder's Smoothing ($\alpha = 1/14$) | تم استخدام Wilder's EWM ($\alpha = 1/14$) في بايثون و Node | ✅ **دقيق**، يمنع الإشارات الزائفة الناتجة عن الـ SMA البسيط. |
| **Linear Regression Momentum** | انحدار خطي لـ 20 فترة لفرق السعر عن متوسط القناة | تم تطبيق `np.polyfit(x, delta, 1)` في بايثون | ✅ **حتمي وخالي من التخمين**، يرصد انعطاف الهيستوجرام قبل الشموع. |
| **RVOL في الأسهم الحديثة (IPO)** | تكييف نافذة المتوسط إذا كان التاريخ أقل من 20 يوماً | استخدام `min(20, n_bars)` التكيفي في `python_engine.py` | ✅ **يعالج فجوة أسهم الـ IPOs** التي كان يتجاهلها الفلتر التقليدي. |
| **حساب Chaikin Money Flow (CMF)** | $\frac{\sum \text{MFV}_{20}}{\sum \text{Volume}_{20}}$ حيث $\text{MFM} = \frac{(C-L)-(H-C)}{H-L}$ | حماية من القسمة على صفر عند تساوي High=Low | ✅ **يمنع انهيار السيرفر** عند توقف التداول المؤقت (Halts). |

---

## 4. الفجوات المحتملة التي تم تأمينها في النظام
1. **فجوة الأسهم المعلقة (Halts) والشموع عديمة التذبذب ($H = L$):**  
   في حال حدوث Halt، يكون $H = L$ مما يؤدي إلى قسمة على صفر في معادلة Money Flow Multiplier. تم تأمينها برمجياً باستبدال الصفر بـ NaN ومعالجتها تلقائياً.
2. **فجوة الأسهم حديثة الإدراج (Low Bar Count):**  
   تم إلزام النظام بحد أدنى 10 شموع، مع تصغير نافذة الـ Rolling Window تلقائياً لأسهم الـ IPOs لمنع استبعادها من رادار الفرص الساخنة.
3. **فجوة طوابع الوقت وتخزين المتصفح (Browser Caching):**  
   تم ربط كل استدعاء رياضي بـ Cache-Busting Timestamp ديناميكي `_t=Date.now()` يمنع عرض قراءات قديمة على واجهة المتداول.

# 📊 التوثيق الرياضي المعتمد دولياً لمؤشر TTM Squeeze وتحليل فجوة المسح الكمي

---

## 1. التعريف الرياضي والمعادلة العالمية لمؤشر John Carter's TTM Squeeze

يقيس مؤشر **TTM Squeeze** المطور من قبل المتداول الكمي *John Carter* دورات تحول السوق بين فترات **انضغاط التذبذب الحاد (Volatility Contraction)** وفترات **الانفجار السعري وتوسع التذبذب (Volatility Expansion)**.

يتكون المؤشر رياضياً من عنصرين رئيسيين:

### أ. شرط الانضغاط (Volatility Squeeze Condition)
يتم تحديد حالة الانضغاط من خلال مقارنة **نطاقات بولنجر (Bollinger Bands)** بـ **قنوات كيلتنر (Keltner Channels)**:

1. **نطاقات بولنجر (Bollinger Bands 20, 2.0):**
   $$\text{Basis}_{\text{BB}} = \text{SMA}_{20}(\text{Close})$$
   $$\text{Upper}_{\text{BB}} = \text{Basis}_{\text{BB}} + (2.0 \times \sigma_{20})$$
   $$\text{Lower}_{\text{BB}} = \text{Basis}_{\text{BB}} - (2.0 \times \sigma_{20})$$
   *(حيث $\sigma_{20}$ هو الانحراف المعياري لأسعار الإغلاق لآخر 20 فترة).*

2. **قنوات كيلتنر (Keltner Channels 20, 1.5 ATR 14):**
   $$\text{Basis}_{\text{KC}} = \text{EMA}_{20}(\text{Close})$$
   $$\text{Upper}_{\text{KC}} = \text{Basis}_{\text{KC}} + (1.5 \times \text{ATR}_{14})$$
   $$\text{Lower}_{\text{KC}} = \text{Basis}_{\text{KC}} - (1.5 \times \text{ATR}_{14})$$
   *(حيث $\text{ATR}_{14}$ هو متوسط المدى الحقيقي المحسوب بطريقة Wilder's Smoothing).*

3. **حالة الانضغاط الحسابية (Squeeze State):**
   $$\text{Squeeze ON} \iff (\text{Upper}_{\text{BB}} < \text{Upper}_{\text{KC}}) \land (\text{Lower}_{\text{BB}} > \text{Lower}_{\text{KC}})$$
   *(أي أن نطاق بولنجر بالكامل يدخل داخل قناة كيلتنر، مشيراً إلى تجفيف التذبذب وتأهب السهم للانفجار).*

---

### ب. مذبذب الزخم واتجاه الانفجار (Momentum Oscillator)
لحساب اتجاه الانفجار (صاعد Bullish / هابط Bearish) وقوته، يتم تطبيق **الانحدار الخطي (Linear Regression)**:

$$\Delta_t = \text{Close}_t - \left( \frac{\text{Upper}_{\text{KC}, t} + \text{Lower}_{\text{KC}, t}}{2} \right)$$
$$\text{Momentum Value} = \text{LinReg}_{20}(\Delta_t)$$

* إذا كانت $\text{Momentum} > 0$ والعمود أخضر/صاعد: **انفجار صاعد قوي (Bullish Momentum)**.
* إذا كانت $\text{Momentum} < 0$: **انفجار هابط (Bearish Momentum)**.

---

## 2. مقارنة المعادلة العالمية بما تم تطبيقه في محرك بايثون (`server/python_engine.py`)

| العنصر الحسابي | المعيار الدولي (John Carter) | محرك بايثون في المنصة (`python_engine.py`) | حالة التطابق |
| :--- | :--- | :--- | :--- |
| **Bollinger Bands** | 20 SMA, 2.0 StdDev | `sma + (2.0 * std)` عبر pandas | ✅ متطابق 100% |
| **Keltner Channels** | 20 EMA, 1.5 Multiplier | `ema + (1.5 * atr)` عبر pandas | ✅ متطابق 100% |
| **True Range / ATR** | Wilder's Smoothing $\alpha = 1/14$ | `tr.ewm(alpha=1/14, adjust=False).mean()` | ✅ متطابق 100% |
| **شرط الانضغاط** | $\text{BB}_{\text{Upper}} < \text{KC}_{\text{Upper}} \land \text{BB}_{\text{Lower}} > \text{KC}_{\text{Lower}}$ | `latest_bbu < latest_kcu and latest_bbl > latest_kcl` | ✅ متطابق 100% |
| **مذبذب الزخم** | 20-bar Linear Regression | `np.polyfit(x, delta_slice, 1)` | ✅ متطابق 100% |
| **التعامل مع الشموع القصيرة** | رفض إذا كان < 20 شمعة | نافذة تكيفية $10 \le N < 20$ تحسب النسبة ديناميكياً | ✅ تحسين مؤسسي |

---

## 3. تشخيص الفجوة: لماذا كانت تظهر سابقاً أسهم لا تحقق شروط الانفجار؟ وكيف عولجت؟

### الفجوة السابقة (Root Cause):
1. **فجوة دالة التصفية في الواجهة (`src/App.tsx`):**
   كانت دالة `filteredStocks` تتبع سلوكاً ارتدادياً (`return true`) في حال لم يكتب المستخدم نصاً في مربع البحث، مما كان يسمح بمرور أسهم قديمة من جلسات سابقة أو أسهم منخفضة الزخم.
2. **فجوة الحجم الثابت مقابل تذبذب السيولة اللحظي:**
   عدم وجود شرط نسبي (`RVOL`) يربط بين حجم اليوم ومتوسط الـ 20 يوماً كان يسمح بظهور أسهم ذات حجم اسمي مرتفع لكنها راكدة نسبياً.

### الحل الصارم المطبق حالياً:
* تطبيق شرط الزخم الإجباري:
  $$\text{Visible} \iff (\text{ExplosionScore} \ge 55) \land (\text{RVOL} \ge 0.9) \land (\text{Volume} \ge \text{MinVol})$$
* ربط الواجهة بمحرك `pandas-ta` الحقيقي عبر الراصد المتوازي دون أي محاكاة.

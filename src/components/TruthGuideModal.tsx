import React from 'react';
import { X, ShieldAlert, CheckCircle2, XCircle, AlertTriangle, Lightbulb, TrendingUp } from 'lucide-react';

interface TruthGuideModalProps {
  onClose: () => void;
}

export const TruthGuideModal: React.FC<TruthGuideModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto" dir="rtl">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">ميثاق الحقيقة والرياضيات المجردة في تداول الزخم</h2>
              <p className="text-xs text-slate-400">ما لا يخبرك به مروجو الذكاء الاصطناعي الوهمي ودورات التداول</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs text-slate-300 leading-relaxed scrollbar-thin">
          
          {/* Core Truth Banner */}
          <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 p-4 rounded-xl border border-amber-500/30">
            <h3 className="font-bold text-amber-400 text-sm mb-1 flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              <span>الحقيقة الصادقة 100%: لا يوجد زر تنبؤ بالغيب في البورصة</span>
            </h3>
            <p className="text-slate-300">
              الأسواق المالية عبارة عن مزيج من الاحتمالات الرياضية وتدفقات السيولة وسلوك الحشود. الهدف من هذه المنصة ليس "معرفة المستقبل"، بل وضع الاحتمالات الرياضية في صالحك والتخلص من الصفقات الخاسرة بسرعة فائقة.
            </p>
          </div>

          {/* Myths vs Reality Grid */}
          <div>
            <h3 className="text-sm font-bold text-white mb-3">مقارنة الوهم التسويقي بالحقيقة الرياضية:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              <div className="p-3.5 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>الوهم والخداع الشائع</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  "هناك روبوت ذكاء اصطناعي يكتشف لك الأسهم التي ستصعد 300% بنسبة نجاح 95% كل يوم".
                </p>
              </div>

              <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>الحقيقة والواقع</span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  نسبة نجاح أقوى مضاربي وول ستريت تتراوح بين 40% إلى 55% فقط، لكن أرباحهم في الصفقات الرابحة تفوق خسائرهم في الصفقات الخاسرة بـ 3 إلى 5 أضعاف (Risk:Reward Ratio).
                </p>
              </div>

              <div className="p-3.5 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>فخ الشراء أثناء الانفجار الأخضر</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  الدخول في السهم بعد أن صعد بالفعل +80% في الدقائق الأولى بدافع الخوف من فوات الفرصة (FOMO).
                </p>
              </div>

              <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>استراتيجية القناص</span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  رصد السهم وهو في مرحلة الانضغاط السعري (TTM Squeeze) أو انتظار أول تصحيح منظم (Pullback to 9 EMA) مع وقف خسارة تحت شمعة التماسك.
                </p>
              </div>

            </div>
          </div>

          {/* Dilution Trap (فخ التخفيف السعري) */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <h3 className="font-bold text-white text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>فخ أسهم الـ Penny والـ Low Float: عروض الأسهم المفاجئة (Direct Offerings)</span>
            </h3>
            <p className="text-slate-400 text-[11px]">
              الشركات التي تملك أسهم حرة أقل من 5 ملايين سهم غالباً ما تكون شركات تخسر أموالاً. عندما يطير السهم بنسبة +100%، تقوم إدارة الشركة بطرح أسهم جديدة للمستثمرين المؤسسيين بسعر مخفض، مما يسبب هبوطاً عمودياً مفاجئاً.
            </p>
            <p className="text-amber-300 text-[11px] font-bold">
              الحل: لا تطمع في هذه الأسهم، اجعل هدفك ربح 20% إلى 40% سريعاً، وانقل وقف الخسارة إلى نقطة الدخول (Breakeven) فور تحقق الهدف الأول.
            </p>
          </div>

          {/* The 4 Golden Rules */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-white text-xs">القواعد الأربع الصارمة للنجاح في المضاربة:</h3>
            <ul className="space-y-1.5 text-[11px] text-slate-300 list-disc list-inside">
              <li><strong>وقف الخسارة المسبق:</strong> حدد أين ستخرج بخسارة قبل أن تضغط زر الشراء.</li>
              <li><strong>الحجم النسبي (RVOL &gt; 2.0x):</strong> لا تدخل في سهم لا يملك سيولة تفوق المعتاد بضعفين على الأقل.</li>
              <li><strong>إدارة حجم المركز:</strong> لا تخاطر بأكثر من 1% إلى 2% من رأس مالك الإجمالي في صفقة واحدة.</li>
              <li><strong>جني الأرباح التدريجي:</strong> قم ببيع نصف الكمية عند الهدف الأول، واترك النصف الآخر يجري مع تحريك الوقف.</li>
            </ul>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition cursor-pointer"
          >
            إغلاق الميثاق
          </button>
        </div>

      </div>
    </div>
  );
};

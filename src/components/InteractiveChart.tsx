import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';

interface ChartCandle {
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
}

interface InteractiveChartProps {
  data: ChartCandle[];
  ticker: string;
  currentPrice: number;
  entryTrigger: number;
  stopLoss: number;
  target1: number;
}

export const InteractiveChart: React.FC<InteractiveChartProps> = ({
  data,
  ticker,
  currentPrice,
  entryTrigger,
  stopLoss,
  target1
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 bg-slate-950/60 rounded-xl border border-slate-800">
        بيانات الرسم البياني غير متوفرة
      </div>
    );
  }

  // Format chart data with Carter 4-Color Momentum and Midline Squeeze Dots
  const chartData = data.map((d, index) => {
    const prevMomentum = index > 0 ? (data[index - 1].momentum || 0) : d.momentum;
    const mom = d.momentum || 0;
    
    // Carter 4-Color Momentum logic
    let momCyan = 0;   // Bullish Accelerating
    let momBlue = 0;   // Bullish Decelerating
    let momRed = 0;    // Bearish Accelerating
    let momYellow = 0; // Bearish Decelerating

    if (mom >= 0) {
      if (mom > prevMomentum) {
        momCyan = mom;
      } else {
        momBlue = mom;
      }
    } else {
      if (mom < prevMomentum) {
        momRed = mom;
      } else {
        momYellow = mom;
      }
    }

    return {
      ...d,
      formattedDate: d.date.slice(5), // MM-DD
      squeezeDot: 0, // Baseline for dot display
      squeezeColor: d.squeezeOn ? '#f97316' : '#10b981', // Orange/Red for Squeeze ON, Green for Squeeze OFF
      momCyan,
      momBlue,
      momRed,
      momYellow,
    };
  });

  // Min and Max for price axis
  const validLows = data.map(d => Number(d.low)).filter(n => !isNaN(n) && n > 0);
  const validBBLower = data.map(d => Number(d.bbLower)).filter(n => !isNaN(n) && n > 0);
  const validHighs = data.map(d => Number(d.high)).filter(n => !isNaN(n) && n > 0);
  const validBBUpper = data.map(d => Number(d.bbUpper)).filter(n => !isNaN(n) && n > 0);
  const sl = stopLoss != null && stopLoss > 0 ? stopLoss * 0.95 : (currentPrice || 1) * 0.95;
  const t1 = target1 != null && target1 > 0 ? target1 * 1.05 : (currentPrice || 1) * 1.05;

  const minCandidate = Math.min(...validLows, ...validBBLower, sl);
  const maxCandidate = Math.max(...validHighs, ...validBBUpper, t1);
  const minPrice = isFinite(minCandidate) && minCandidate > 0 ? minCandidate * 0.98 : 0;
  const maxPrice = isFinite(maxCandidate) && maxCandidate > 0 ? maxCandidate * 1.02 : 100;

  return (
    <div className="space-y-4" dir="ltr">
      {/* Price & Bands Chart */}
      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 shadow-inner">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 px-2" dir="rtl">
          <div className="flex items-center gap-3">
            <span className="font-bold text-white text-sm">{ticker} - مسار السعر وانضغاط بولينجر/كيلتنر</span>
            <span className="flex items-center gap-1 text-[11px] text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              سعر الإغلاق
            </span>
            <span className="flex items-center gap-1 text-[11px] text-blue-400">
              <span className="w-2.5 h-0.5 bg-blue-400 inline-block" />
              Bollinger Bands (20, 2.0)
            </span>
            <span className="flex items-center gap-1 text-[11px] text-purple-400">
              <span className="w-2.5 h-0.5 bg-purple-400 inline-block border-dashed" />
              Keltner Channels (20, 1.5 ATR)
            </span>
          </div>
          <span className="text-[11px] text-slate-500">آخر 40 شمعة تداول</span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="formattedDate" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis
                domain={[minPrice, maxPrice]}
                stroke="#64748b"
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => (v != null && !isNaN(Number(v)) ? `$${Number(v).toFixed(1)}` : '')}
                orientation="right"
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                formatter={(value: any, name: string) => {
                  if (value == null || isNaN(Number(value))) return ['N/A', name];
                  const numericVal = Number(value);
                  const labels: Record<string, string> = {
                    close: 'سعر الإغلاق',
                    bbUpper: 'حد بولينجر العلوي',
                    bbLower: 'حد بولينجر السفلي',
                    kcUpper: 'حد كيلتنر العلوي',
                    kcLower: 'حد كيلتنر السفلي',
                    sma20: 'متوسط 20 يوم',
                  };
                  return [`$${numericVal.toFixed(2)}`, labels[name] || name];
                }}
              />

              {/* Reference Lines for Key Levels */}
              {entryTrigger != null && (
                <ReferenceLine y={entryTrigger} stroke="#fbbf24" strokeDasharray="4 4" label={{ value: `دخول الاختراق $${entryTrigger}`, fill: '#fbbf24', fontSize: 10, position: 'insideLeft' }} />
              )}
              {stopLoss != null && (
                <ReferenceLine y={stopLoss} stroke="#f43f5e" strokeDasharray="4 4" label={{ value: `وقف الخسارة $${stopLoss}`, fill: '#f43f5e', fontSize: 10, position: 'insideLeft' }} />
              )}
              {target1 != null && (
                <ReferenceLine y={target1} stroke="#10b981" strokeDasharray="4 4" label={{ value: `الهدف الأول $${target1}`, fill: '#10b981', fontSize: 10, position: 'insideLeft' }} />
              )}

              {/* Channel Lines */}
              <Line type="monotone" dataKey="bbUpper" stroke="#38bdf8" strokeWidth={1} dot={false} strokeOpacity={0.6} />
              <Line type="monotone" dataKey="bbLower" stroke="#38bdf8" strokeWidth={1} dot={false} strokeOpacity={0.6} />
              <Line type="monotone" dataKey="kcUpper" stroke="#c084fc" strokeWidth={1} strokeDasharray="3 3" dot={false} strokeOpacity={0.5} />
              <Line type="monotone" dataKey="kcLower" stroke="#c084fc" strokeWidth={1} strokeDasharray="3 3" dot={false} strokeOpacity={0.5} />
              <Line type="monotone" dataKey="sma20" stroke="#94a3b8" strokeWidth={1} strokeDasharray="2 2" dot={false} />
              <Line type="monotone" dataKey="close" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 2, fill: '#f59e0b' }} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Squeeze & Momentum Histogram */}
      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 shadow-inner">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1 px-2" dir="rtl">
          <span className="font-bold text-white text-xs">مدرج جون كارتر للزخم الخطي (TTM Squeeze 4-Color Momentum)</span>
          <div className="flex items-center gap-3 text-[10px]">
            <span className="flex items-center gap-1 text-cyan-400">
              <span className="w-2 h-2 rounded-sm bg-cyan-400 inline-block" />
              صعود متسارع
            </span>
            <span className="flex items-center gap-1 text-blue-400">
              <span className="w-2 h-2 rounded-sm bg-blue-600 inline-block" />
              صعود متباطئ
            </span>
            <span className="flex items-center gap-1 text-rose-400">
              <span className="w-2 h-2 rounded-sm bg-rose-500 inline-block" />
              هبوط متسارع
            </span>
            <span className="flex items-center gap-1 text-amber-400">
              <span className="w-2 h-2 rounded-sm bg-amber-400 inline-block" />
              هبوط متباطئ (تجميع)
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-orange-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" />
              انضغاط (ON)
            </span>
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              انفراج (OFF)
            </span>
          </div>
        </div>

        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="formattedDate" stroke="#64748b" tick={{ fontSize: 9 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 9 }} orientation="right" />
              <ReferenceLine y={0} stroke="#475569" strokeWidth={1.5} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', fontSize: '11px' }}
                formatter={(val: any, name: string) => {
                  const num = val != null && !isNaN(Number(val)) ? Number(val).toFixed(3) : '0.000';
                  const labelMap: Record<string, string> = {
                    momCyan: 'زخم صاعد متسارع',
                    momBlue: 'زخم صاعد متباطئ',
                    momRed: 'زخم هابط متسارع',
                    momYellow: 'زخم هابط متباطئ (تجميع)',
                  };
                  return [num, labelMap[name] || 'الزخم'];
                }}
              />
              {/* Carter 4-Color Bars */}
              <Bar dataKey="momCyan" fill="#38bdf8" barSize={8} radius={[2, 2, 0, 0]} />
              <Bar dataKey="momBlue" fill="#2563eb" barSize={8} radius={[2, 2, 0, 0]} />
              <Bar dataKey="momRed" fill="#f43f5e" barSize={8} radius={[0, 0, 2, 2]} />
              <Bar dataKey="momYellow" fill="#fbbf24" barSize={8} radius={[0, 0, 2, 2]} />
              
              {/* Midline Carter Squeeze Dots */}
              <Line
                type="monotone"
                dataKey="squeezeDot"
                stroke="transparent"
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  if (cx == null || cy == null) return null;
                  const isSqueeze = payload?.squeezeOn;
                  return (
                    <circle
                      key={`sq-dot-${payload.date}`}
                      cx={cx}
                      cy={cy}
                      r={3}
                      fill={isSqueeze ? '#f97316' : '#10b981'}
                      stroke="#0f172a"
                      strokeWidth={1}
                    />
                  );
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  RefreshCw, 
  Cpu, 
  Database, 
  ShieldCheck, 
  Zap, 
  AlertTriangle, 
  Clock, 
  History, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Server,
  Filter,
  BarChart3,
  Search,
  Layers
} from 'lucide-react';

export interface ObserverAgentStatus {
  id: number;
  name: string;
  category: string;
  source: string;
  status: 'idle' | 'scanning' | 'success' | 'warning';
  stockCount: number;
  latencyMs: number;
  description: string;
  lastSuccessTimestamp?: string;
  successRate?: number; // 0 - 100%
  totalRequests?: number;
  successfulRequests?: number;
  dataHealthScore?: number; // 0 - 100
  lastError?: string;
}

interface AgentObserverPanelProps {
  agents: ObserverAgentStatus[];
  isObserving: boolean;
  totalUniqueStocks: number;
  onTriggerObserverSweep: () => void;
  onOpenLatencyDiagnostics?: () => void;
}

export function AgentObserverPanel({
  agents,
  isObserving,
  totalUniqueStocks,
  onTriggerObserverSweep,
  onOpenLatencyDiagnostics,
}: AgentObserverPanelProps) {
  const [activeTab, setActiveTab] = useState<'matrix' | 'audit_log'>('matrix');
  const [logFilter, setLogFilter] = useState<'all' | 'success' | 'warning'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAgentDetail, setSelectedAgentDetail] = useState<number | null>(null);

  const activeCount = agents.filter(a => a.status === 'success' || a.status === 'scanning').length;
  const avgLatency = Math.round(
    agents.filter(a => a.latencyMs > 0).reduce((acc, a) => acc + a.latencyMs, 0) / (agents.filter(a => a.latencyMs > 0).length || 1)
  );

  // Stale agents count (>3000ms or 0 stocks or warning)
  const staleCount = agents.filter(a => a.latencyMs > 3000 || a.status === 'warning').length;

  // Calculate Overall Source Data Health
  const totalHealthSum = agents.reduce((acc, a) => acc + (a.dataHealthScore ?? (a.status === 'success' ? 98 : a.status === 'warning' ? 65 : 85)), 0);
  const overallDataHealth = Math.round(totalHealthSum / (agents.length || 1));

  const filteredAgents = agents.filter(agent => {
    const matchesFilter = logFilter === 'all' 
      ? true 
      : logFilter === 'success' 
        ? agent.status === 'success' 
        : agent.status === 'warning';
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="bg-slate-900/95 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4 backdrop-blur-md relative overflow-hidden text-slate-100">
      {/* Background Grid Glow */}
      <div className="absolute top-0 right-0 w-80 h-36 bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-36 bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Layers className={`w-5 h-5 ${isObserving ? 'animate-pulse text-cyan-300' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                <span>محرك المسح المتوازي اللحظي (20 قناة فحص وتدقيق)</span>
                <span className="text-cyan-400 font-mono text-xs px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
                  20 Parallel Scan Matrix
                </span>
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping ml-1" />
                تزامن متعدد القنوات الحية
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              مسح وتدقيق فوري لـ 20 قناة وفلتر كمي مع فحص سلامة مصادر البيانات اللحظية (Live Data Health Log)
            </p>
          </div>
        </div>

        {/* Global Stats & Manual Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end flex-wrap">
          {/* Health Badge */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <ShieldCheck className={`w-4 h-4 ${overallDataHealth >= 80 ? 'text-emerald-400' : overallDataHealth >= 60 ? 'text-amber-400' : 'text-rose-400'}`} />
            <span className="text-slate-400">صحة المصادر:</span>
            <span className={`font-mono font-bold ${overallDataHealth >= 80 ? 'text-emerald-400' : overallDataHealth >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
              {overallDataHealth}%
            </span>
          </div>

          <div className="flex items-center gap-3 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <div className="flex items-center gap-1.5 text-slate-300 font-mono">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>القنوات النشطة:</span>
              <strong className="text-cyan-400 font-bold">{activeCount}/20</strong>
            </div>
            <div className="h-3 w-px bg-slate-800" />
            <div className="flex items-center gap-1.5 text-slate-300 font-mono">
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>الأسهم المدمجة:</span>
              <strong className="text-amber-400 font-bold">{totalUniqueStocks}</strong>
            </div>
            <div className="h-3 w-px bg-slate-800 hidden md:block" />
            <button
              onClick={onOpenLatencyDiagnostics}
              className="hidden md:flex items-center gap-1.5 text-slate-300 font-mono hover:text-cyan-300 transition cursor-pointer"
              title="انقر لفتح لوحة تشخيص زمن الاستجابة وكشف القنوات المعلقة (Latency Radar)"
            >
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>الاستجابة:</span>
              <strong className="text-emerald-400">{avgLatency}ms</strong>
              {staleCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" title={`${staleCount} قنوات بطيئة`} />
              )}
            </button>
          </div>

          {onOpenLatencyDiagnostics && (
            <button
              onClick={onOpenLatencyDiagnostics}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 hover:border-cyan-500/40 flex items-center gap-1.5 transition cursor-pointer"
              title="فتح لوحة تشخيص زمن الاستجابة وكشف القنوات البطيئة أو المعلقة"
            >
              <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>تشخيص السرعة والتعليق</span>
              {staleCount > 0 && (
                <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
                  {staleCount}
                </span>
              )}
            </button>
          )}

          <button
            onClick={onTriggerObserverSweep}
            disabled={isObserving}
            className="px-3.5 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-500/50 text-cyan-400 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            title="إطلاق مسح متوازي لجميع الـ 20 قناة في نفس اللحظة"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isObserving ? 'animate-spin' : ''}`} />
            <span className="whitespace-nowrap">{isObserving ? 'جاري المسح...' : 'مسح متوازي فوري'}</span>
          </button>
        </div>
      </div>

      {/* Tabs Switcher: Matrix Grid vs Audit Log */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'matrix'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>مصفوفة الـ 20 قناة فحص</span>
          </button>

          <button
            onClick={() => setActiveTab('audit_log')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === 'audit_log'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>سجل تدقيق المصادر وتوقيت الاستجابة (Audit Log)</span>
            <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 text-[10px] rounded-full font-mono">Live</span>
          </button>
        </div>

        {activeTab === 'audit_log' && (
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative hidden sm:block">
              <Search className="w-3.5 h-3.5 absolute right-2.5 top-2 text-slate-500" />
              <input
                type="text"
                placeholder="بحث في القنوات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-8 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
              <button
                onClick={() => setLogFilter('all')}
                className={`px-2 py-0.5 rounded ${logFilter === 'all' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400'}`}
              >
                الكل ({agents.length})
              </button>
              <button
                onClick={() => setLogFilter('success')}
                className={`px-2 py-0.5 rounded ${logFilter === 'success' ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-400'}`}
              >
                ناجح ({agents.filter(a => a.status === 'success').length})
              </button>
              <button
                onClick={() => setLogFilter('warning')}
                className={`px-2 py-0.5 rounded ${logFilter === 'warning' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-slate-400'}`}
              >
                تنبيه ({agents.filter(a => a.status === 'warning').length})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* VIEW 1: 20 Channels Grid Matrix */}
      {activeTab === 'matrix' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-2">
          {agents.map((agent) => {
            let statusBadge = 'border-slate-800 bg-slate-950/70 text-slate-400';
            let indicatorColor = 'bg-slate-600';
            const health = agent.dataHealthScore ?? (agent.status === 'success' ? 98 : agent.status === 'warning' ? 65 : 85);
            
            if (agent.status === 'scanning') {
              statusBadge = 'border-cyan-500/40 bg-cyan-950/40 text-cyan-300';
              indicatorColor = 'bg-cyan-400 animate-ping';
            } else if (agent.status === 'success') {
              statusBadge = 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300';
              indicatorColor = 'bg-emerald-400';
            } else if (agent.status === 'warning') {
              statusBadge = 'border-amber-500/30 bg-amber-950/20 text-amber-300';
              indicatorColor = 'bg-amber-400';
            }

            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgentDetail(selectedAgentDetail === agent.id ? null : agent.id)}
                className={`p-2 rounded-xl border ${statusBadge} transition-all duration-300 flex flex-col justify-between relative group hover:border-cyan-400/60 cursor-pointer`}
              >
                {/* Channel ID & Status Dot */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-black text-slate-400 group-hover:text-cyan-300">
                    #{String(agent.id).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-mono font-bold text-slate-500">{health}%</span>
                    <span className={`w-2 h-2 rounded-full ${indicatorColor}`} />
                  </div>
                </div>

                {/* Channel Name */}
                <div className="my-1">
                  <p className="text-[11px] font-bold text-slate-200 truncate group-hover:text-white" title={agent.name}>
                    {agent.name}
                  </p>
                  <p className="text-[9px] text-slate-500 truncate" title={agent.description}>
                    {agent.source}
                  </p>
                </div>

                {/* Yield count & Latency */}
                <div className="flex items-center justify-between text-[9px] font-mono border-t border-slate-800/80 pt-1 text-slate-400">
                  <span className="text-amber-400 font-bold">+{agent.stockCount} سهم</span>
                  <span>{agent.latencyMs ? `${agent.latencyMs}ms` : '--'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: Detailed Audit Log & Data Health Table */}
      {activeTab === 'audit_log' && (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-bold">
                <tr>
                  <th className="p-2.5 text-center w-12">#</th>
                  <th className="p-2.5">قناة الفحص (Channel Name)</th>
                  <th className="p-2.5">مصدر البيانات (Data Source)</th>
                  <th className="p-2.5 text-center">الحالة</th>
                  <th className="p-2.5 text-center">الأسهم الملتقطة</th>
                  <th className="p-2.5 text-center">زمن الاستجابة</th>
                  <th className="p-2.5 text-center">آخر جلب ناجح (Timestamp)</th>
                  <th className="p-2.5 text-center">صحة المصدر (Health)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredAgents.map((agent) => {
                  const health = agent.dataHealthScore ?? (agent.status === 'success' ? 98 : agent.status === 'warning' ? 65 : 85);
                  const isExpanded = selectedAgentDetail === agent.id;

                  return (
                    <React.Fragment key={agent.id}>
                      <tr 
                        onClick={() => setSelectedAgentDetail(isExpanded ? null : agent.id)}
                        className="hover:bg-slate-900/60 transition-colors cursor-pointer"
                      >
                        <td className="p-2.5 text-center text-slate-500 font-bold">
                          #{String(agent.id).padStart(2, '0')}
                        </td>
                        <td className="p-2.5 font-sans">
                          <div className="font-bold text-slate-200 flex items-center gap-1.5">
                            <span>{agent.name}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 font-normal truncate max-w-xs">{agent.description}</div>
                        </td>
                        <td className="p-2.5 font-sans">
                          <span className="inline-flex items-center gap-1 text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                            <Server className="w-3 h-3 text-cyan-400" />
                            {agent.source}
                          </span>
                        </td>
                        <td className="p-2.5 text-center">
                          {agent.status === 'success' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              <CheckCircle2 className="w-3 h-3" />
                              ناجح
                            </span>
                          )}
                          {agent.status === 'scanning' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 animate-pulse">
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              جاري المسح
                            </span>
                          )}
                          {agent.status === 'warning' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                              <AlertTriangle className="w-3 h-3" />
                              تنبيه
                            </span>
                          )}
                          {agent.status === 'idle' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                              خامل
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 text-center text-amber-400 font-bold">
                          +{agent.stockCount}
                        </td>
                        <td className="p-2.5 text-center text-slate-300">
                          {agent.latencyMs ? `${agent.latencyMs}ms` : '--'}
                        </td>
                        <td className="p-2.5 text-center text-slate-400 text-[11px]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {agent.lastSuccessTimestamp || 'قبل لحظات'}
                          </span>
                        </td>
                        <td className="p-2.5 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <div className="w-12 bg-slate-800 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  health >= 85 ? 'bg-emerald-400' : health >= 65 ? 'bg-amber-400' : 'bg-rose-400'
                                }`}
                                style={{ width: `${health}%` }}
                              />
                            </div>
                            <span
                              className={`text-[11px] font-bold ${
                                health >= 85 ? 'text-emerald-400' : health >= 65 ? 'text-amber-400' : 'text-rose-400'
                              }`}
                            >
                              {health}%
                            </span>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Diagnostics Detail Box */}
                      {isExpanded && (
                        <tr className="bg-slate-900/40">
                          <td colSpan={8} className="p-3">
                            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-sans space-y-2">
                              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                                <div className="flex items-center gap-2">
                                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                                  <span className="font-bold text-slate-200">
                                    تفاصيل فحص القناة #{agent.id}: {agent.name}
                                  </span>
                                </div>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  الفئة المستهدفة: <strong className="text-amber-300">{agent.category}</strong>
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                                  <span className="text-slate-400 block mb-0.5">الغرض والنموذج الكمي:</span>
                                  <span className="text-slate-200 font-medium">{agent.description}</span>
                                </div>
                                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                                  <span className="text-slate-400 block mb-0.5">قناة التغذية اللحظية:</span>
                                  <span className="text-cyan-300 font-mono">{agent.source}</span>
                                </div>
                                <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                                  <span className="text-slate-400 block mb-0.5">معدل كفاءة وتدفق البيانات:</span>
                                  <span className="text-emerald-400 font-mono font-bold">
                                    {health}% موثوقية (زمن معالجة {agent.latencyMs}ms)
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

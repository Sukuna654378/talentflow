import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { 
  BrainCircuit, 
  ChevronRight,
  UserPlus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const STAGE_COLORS: Record<string, string> = {
  'APPLIED': '#3B82F6',
  'SCREENED': '#6366F1',
  'INTERVIEWED': '#8B5CF6',
  'EVALUATED': '#F59E0B',
  'APPROVED': '#10B981',
  'REJECTED': '#EF4444'
};

export function HRDashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/analytics/hr');
        setData(res);
      } catch (err) {
        console.error("HR Dashboard fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1,2,3,4,5,6].map(n => (
                <div key={n} className="h-44 bg-slate-700 rounded-2xl border border-slate-700" />
            ))}
        </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {data?.metrics.map((metric: any, i: number) => (
          <div key={i} className="p-5 rounded-2xl bg-slate-900/40 border border-slate-700">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{metric.label}</p>
            <h3 className="text-2xl font-black text-white tracking-tighter">{metric.value}</h3>
            <p className="text-[10px] text-primary-400 font-bold mt-1">{metric.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Funnel Chart */}
        <div className="lg:col-span-2 p-8 rounded-[2.5rem] bg-[#0d0d12] border border-slate-700 relative overflow-hidden">
            <h3 className="text-xl font-black text-white mb-8 italic tracking-tight">Entonnoir de recrutement</h3>
            <div style={{ width: '100%', height: '350px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.funnel} layout="vertical" margin={{ left: 50 }}>
                        <XAxis type="number" hide />
                        <YAxis 
                            dataKey="name" 
                            type="category" 
                            stroke="#64748b" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                        />
                        <RechartsTooltip 
                            cursor={{fill: '#ffffff05'}}
                            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc' }}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                            {data?.funnel.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={STAGE_COLORS[entry.name] || '#6366f1'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Turnover Risk & Positions */}
        <div className="space-y-6">
            <div className="p-8 rounded-[2.5rem] bg-slate-900/40 border border-slate-700">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Indice de risque de turnover</h3>
                <div className="flex justify-between items-end gap-3 h-24">
                    <div className="flex-1 flex flex-col items-center">
                        <div className="w-full bg-emerald-500/20 rounded-t-lg" style={{ height: `${(data?.riskSummary.low / (data?.riskSummary.low + data?.riskSummary.medium + data?.riskSummary.high || 1)) * 100}%` }} />
                        <span className="text-[10px] font-bold text-emerald-500 mt-2">Faible</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center">
                        <div className="w-full bg-orange-500/20 rounded-t-lg" style={{ height: `${(data?.riskSummary.medium / (data?.riskSummary.low + data?.riskSummary.medium + data?.riskSummary.high || 1)) * 100}%` }} />
                        <span className="text-[10px] font-bold text-orange-500 mt-2">Moyen</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center">
                        <div className="w-full bg-red-500/20 rounded-t-lg" style={{ height: `${(data?.riskSummary.high / (data?.riskSummary.low + data?.riskSummary.medium + data?.riskSummary.high || 1)) * 100}%` }} />
                        <span className="text-[10px] font-bold text-red-500 mt-2">Élevé</span>
                    </div>
                </div>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-slate-900/40 border border-slate-700">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Volume par poste</h3>
                <div className="space-y-4">
                    {data?.topPositions.map((p: any, i: number) => (
                        <div key={i} className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{p.name}</span>
                            <span className="text-xs font-black text-primary-400">{p.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      {/* Recent Candidates */}
      <div className="p-10 rounded-[2.5rem] bg-slate-900/20 border border-slate-700">
        <div className="flex justify-between items-center mb-10">
            <div>
                <h3 className="text-2xl font-black text-white italic tracking-tighter">Dernières candidatures reçues</h3>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Visibilité directe sur le pipeline de recrutement</p>
            </div>
            <button 
                onClick={() => navigate('/recruiter/pipeline')}
                className="flex items-center gap-2 px-6 py-3 bg-slate-700 border border-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-all group"
            >
                Voir le pipeline complet <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {data?.recentCandidates.map((c: any) => (
                <div 
                    key={c.id}
                    onClick={() => navigate('/recruiter/pipeline', { state: { highlightId: c.id } })}
                    className="group p-6 bg-slate-900/40 border border-slate-700 rounded-3xl hover:border-primary-500/30 transition-all cursor-pointer overflow-hidden relative"
                >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-primary-500/5 blur-2xl group-hover:bg-primary-500/10 transition-all" />
                    <div className="relative z-10">
                        <div className="w-10 h-10 rounded-xl bg-slate-700 border border-slate-700 flex items-center justify-center mb-4 text-primary-400">
                            <UserPlus size={20} />
                        </div>
                        <h4 className="font-black text-white tracking-widest text-[11px] uppercase truncate">{c.name}</h4>
                        <p className="text-[9px] font-bold text-slate-500 truncate mb-4">{c.position}</p>
                        
                        <div className="flex items-center justify-between pt-4 border-t border-slate-700">
                            <span className="text-[9px] font-black uppercase tracking-tighter" style={{ color: STAGE_COLORS[c.pipeline_stage] }}>{c.pipeline_stage}</span>
                            <div className="flex items-center gap-1 text-primary-400">
                                <BrainCircuit size={10} />
                                <span className="text-[10px] font-black">{c.ai_score}</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}

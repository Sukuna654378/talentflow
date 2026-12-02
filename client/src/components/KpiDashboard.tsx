import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  BrainCircuit, 
  Clock, 
  ArrowUpRight, 
  ShieldCheck,
  Zap,
  Search
} from 'lucide-react';
import { api } from '../services/api';

export function KpiDashboard() {
  const [metrics, setMetrics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await api.get('/analytics/dashboard');
        if (data.metrics) {
            setMetrics(data.metrics);
        }
      } catch (err) {
        console.error("Dashboard fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const chartData = [
    { name: 'Jan', value: 400 },
    { name: 'Fév', value: 300 },
    { name: 'Mar', value: 600 },
    { name: 'Avr', value: 800 },
    { name: 'Mai', value: 500 },
    { name: 'Juin', value: 900 },
  ];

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
      {/* Top Banner */}
      <div className="relative overflow-hidden p-8 rounded-2xl bg-linear-to-br from-primary-600/20 to-blue-600/20 border border-slate-700">
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
                <Zap className="text-primary-400 w-5 h-5" />
                <span className="text-primary-400 font-bold text-xs uppercase tracking-widest">Pouls de l'entreprise</span>
            </div>
            <h1 className="text-3xl font-black text-white mb-2 tracking-tighter">Centre de commande en direct</h1>
            <p className="text-slate-400 text-sm max-w-xl">Agrégation de données en temps réel synchronisée avec le cluster Mistral AI pour des analyses prédictives de performance.</p>
        </div>
        <div className="absolute top-0 right-0 w-[400px] h-full bg-linear-to-l from-primary-500/10 to-transparent pointer-events-none" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((metric, i) => (
          <div key={i} className="group p-6 rounded-2xl bg-slate-900/40 border border-slate-700 hover:border-primary-500/30 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-slate-700 rounded-2xl group-hover:bg-primary-500/10 transition-colors">
                 {metric.label.toLowerCase().includes('ai') && <BrainCircuit className="w-5 h-5 text-primary-400" />}
                 {metric.label.toLowerCase().includes('candidate') && <Search className="w-5 h-5 text-blue-400" />}
                 {metric.label.toLowerCase().includes('employee') && <Users className="w-5 h-5 text-indigo-400" />}
                 {metric.label.toLowerCase().includes('risk') && <TrendingUp className="w-5 h-5 text-red-400" />}
                 {metric.label.toLowerCase().includes('approval') && <ShieldCheck className="w-5 h-5 text-green-400" />}
                 {metric.label.toLowerCase().includes('time') && <Clock className="w-5 h-5 text-amber-400" />}
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-primary-400 transition-colors" />
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{metric.label}</p>
            <h3 className="text-3xl font-black text-white tracking-tighter mb-2">{metric.value}</h3>
            <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                <span className="text-emerald-400 font-bold tracking-normal">{metric.sub}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {/* Trend Area */}
         <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-8 tracking-tight">Tendances de recrutement</h3>
            <div style={{ width: '100%', minHeight: '300px' }}>
                {chartData && chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} dy={10} />
                            <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <RechartsTooltip 
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Area type="monotone" dataKey="value" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-[300px] text-slate-400 text-xs font-bold uppercase tracking-widest bg-white/2 rounded-xl border border-dashed border-slate-700">
                        Aucune donnée de tendance calculée
                    </div>
                )}
            </div>
         </div>

         {/* Distribution */}
         <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-8 tracking-tight">Distribution croissance dépt.</h3>
            <div style={{ width: '100%', minHeight: '300px' }}>
                {chartData && chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} dy={10} />
                            <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                            <RechartsTooltip 
                                cursor={{fill: '#ffffff05'}}
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc' }}
                            />
                            <Bar 
                                dataKey="value" 
                                fill="#4f46e5" 
                                radius={[8, 8, 8, 8]} 
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-[300px] text-slate-400 text-xs font-bold uppercase tracking-widest bg-white/2 rounded-xl border border-dashed border-slate-700">
                        Aucune donnée de distribution
                    </div>
                )}
            </div>
         </div>
      </div>
    </div>
  );
}

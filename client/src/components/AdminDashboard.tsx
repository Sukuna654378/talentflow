import { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { 
  Database, 
  Activity, 
  BrainCircuit,
  Zap,
  Terminal,
  Server
} from 'lucide-react';
import { api } from '../services/api';

const ROLE_COLORS: Record<string, string> = {
  'ADMIN': '#f43f5e',
  'HR_MANAGER': '#8b5cf6',
  'RECRUITER': '#3b82f6',
  'EMPLOYEE': '#10b981'
};

export function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/analytics/admin');
        setData(res);
      } catch (err) {
        console.error("Admin Dashboard fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
        <div className="flex flex-col items-center justify-center h-96 text-slate-500">
            <Activity className="w-12 h-12 animate-pulse mb-4 text-rose-500" />
            <p className="font-extrabold uppercase tracking-widest text-xs italic">Interrogation des noyaux système...</p>
        </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* System Health Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-700 flex items-center justify-between">
              <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Base de données</p>
                  <p className="text-sm font-black text-emerald-500 italic uppercase">CONNECTÉ</p>
              </div>
              <Database className="text-emerald-500" size={24} />
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-700 flex items-center justify-between">
              <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Cluster Redis</p>
                  <p className="text-sm font-black text-emerald-500 italic uppercase">CONNECTÉ</p>
              </div>
              <Zap className="text-emerald-500" size={24} />
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-700 flex items-center justify-between">
              <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Moteur d'IA</p>
                  <p className={`text-sm font-black italic uppercase ${data?.health.ai_cluster === 'ACTIVE' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {data?.health.ai_cluster === 'ACTIVE' ? 'ACTIF' : data?.health.ai_cluster}
                  </p>
              </div>
              <BrainCircuit className={data?.health.ai_cluster === 'ACTIVE' ? 'text-emerald-500' : 'text-slate-400'} size={24} />
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-700 border-dashed flex items-center justify-between">
              <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Version du système</p>
                  <p className="text-sm font-black text-white italic uppercase">{data?.health.version}</p>
              </div>
              <Server className="text-slate-500" size={24} />
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Record Counts */}
          <div className="lg:col-span-2 space-y-6">
              <div className="p-8 rounded-[2.5rem] bg-[#0d0d12] border border-slate-700">
                <h3 className="text-xl font-black text-white mb-8 italic tracking-tight flex items-center gap-2">
                    <Database size={20} className="text-rose-500" /> Composition de la base
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 text-center">
                    {Object.entries(data?.counts || {}).map(([key, val]: any) => (
                        <div key={key} className="p-4 rounded-2xl bg-white/3 border border-slate-700">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{key}</p>
                            <p className="text-xl font-black text-white">{val}</p>
                        </div>
                    ))}
                </div>
              </div>

              {/* BullMQ Job Queues */}
              <div className="p-8 rounded-[2.5rem] bg-[#0d0d12] border border-slate-700">
                <h3 className="text-xl font-black text-white mb-8 italic tracking-tight flex items-center gap-2">
                    <Terminal size={20} className="text-blue-500" /> Files de tâches (BullMQ)
                </h3>
                <div className="space-y-6">
                    {Object.entries(data?.queueStats || {}).map(([name, stats]: any) => (
                       <div key={name} className="space-y-3">
                           <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                               <span className="text-white">File {name}</span>
                               <span className="text-blue-400">Tâches en cours</span>
                           </div>
                           <div className="grid grid-cols-4 gap-2">
                               {['active', 'completed', 'failed', 'waiting'].map(type => (
                                   <div key={type} className="bg-white/3 rounded-xl p-3 flex flex-col items-center">
                                       <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter mb-1">
                                           {type === 'active' ? 'actif' : type === 'completed' ? 'terminé' : type === 'failed' ? 'échoué' : 'en attente'}
                                       </span>
                                       <span className={`text-sm font-black ${type === 'failed' ? 'text-rose-500' : 'text-white'}`}>
                                            {stats[type] || 0}
                                       </span>
                                   </div>
                               ))}
                           </div>
                       </div>
                    ))}
                </div>
              </div>
          </div>

          <div className="space-y-6">
              {/* Role Distribution */}
              <div className="p-8 rounded-[2.5rem] bg-slate-900/40 border border-slate-700 text-center">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Répartition par rôles</h3>
                  <div className="h-48 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data?.roles}>
                            <XAxis dataKey="name" hide />
                            <YAxis hide />
                            <Bar dataKey="value" barSize={40} radius={[8, 8, 8, 8]}>
                                {data?.roles.map((entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={ROLE_COLORS[entry.name] || '#6366f1'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 mt-6">
                      {data?.roles.map((r: any) => (
                          <div key={r.name} className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ROLE_COLORS[r.name] }} />
                              <span className="text-[10px] font-bold text-slate-400">{r.name}</span>
                          </div>
                      ))}
                  </div>
              </div>

              {/* Audit Logs */}
              <div className="p-8 rounded-[2.5rem] bg-slate-900/40 border border-slate-700">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Journal d'audit de sécurité</h3>
                <div className="space-y-4">
                    {data?.recentLogs.map((log: any) => (
                        <div key={log.id} className="text-[10px] border-l-2 border-primary-500/30 pl-3 py-1">
                            <div className="flex justify-between items-center mb-0.5">
                                <span className="font-black text-white">{log.user.name}</span>
                                <span className="text-slate-400 dark:text-slate-500 italic">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p className="text-slate-400 font-medium">Action <span className="text-primary-400 font-bold uppercase">{log.action === 'LOGIN' ? 'CONNEXION' : log.action}</span> sur {log.entity}</p>
                        </div>
                    ))}
                    {data?.recentLogs.length === 0 && (
                        <div className="py-4 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 italic">Aucune activité récente enregistrée</div>
                    )}
                </div>
              </div>
          </div>
      </div>
    </div>
  );
}

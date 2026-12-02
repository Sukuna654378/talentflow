import { useState, useEffect } from 'react';
import { Cpu, CheckCircle, AlertCircle, Clock, RefreshCw, Terminal, Play, RotateCcw } from 'lucide-react';
import { api } from '../services/api';

export function JobMonitor() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(() => fetchJobs(true), 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchJobs = async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsRefreshing(true);
    
    try {
      // For this SaaS demo, we pull the aggregate stats from /analytics/admin
      // and simulate the job list from the recent logs or a dedicated endpoint.
      const res = await api.get('/analytics/admin');
      setData(res);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRetry = async () => {
    try {
        await api.post('/admin/jobs/retry', {});
        fetchJobs();
    } catch (err) {
        console.error("Retry failed:", err);
    }
  };

  const stats = data?.queueStats?.candidate || { active: 0, completed: 0, failed: 0, waiting: 0 };

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
              <div className="flex items-center gap-3 mb-1">
                 <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Cpu size={24} />
                 </div>
                 <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase">Noyaux de traitement</h1>
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Unité de traitement des files BullMQ</p>
          </div>
          <div className="flex items-center gap-4">
              <div className="text-right">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Dernière fréquence d'actualisation</p>
                  <p className="text-[10px] font-bold text-slate-400">{lastUpdated.toLocaleTimeString()}</p>
              </div>
              <button 
                onClick={() => fetchJobs()}
                className={`p-3 bg-slate-700 border border-slate-700 rounded-2xl text-slate-400 hover:text-white transition-all ${isRefreshing ? 'animate-spin' : ''}`}
              >
                  <RefreshCw size={20} />
              </button>
          </div>
      </div>

      {/* Real-time Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-8 rounded-[2.5rem] bg-blue-600/10 border border-blue-500/20 relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-blue-500/20 rounded-2xl text-blue-400"><Play size={20} /></div>
                  <span className="text-[10px] font-black text-blue-400/50 uppercase tracking-widest italic">Cœur : Actif</span>
              </div>
              <p className="text-4xl font-black text-white mb-1 italic">{stats.active}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">En cours de traitement</p>
          </div>
          <div className="p-8 rounded-[2.5rem] bg-emerald-600/10 border border-emerald-500/20 group">
              <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-emerald-500/20 rounded-2xl text-emerald-400"><CheckCircle size={20} /></div>
                  <span className="text-[10px] font-black text-emerald-400/50 uppercase tracking-widest italic">Stable</span>
              </div>
              <p className="text-4xl font-black text-white mb-1 italic">{stats.completed}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tâches Terminées</p>
          </div>
          <div className="p-8 rounded-[2.5rem] bg-rose-600/10 border border-rose-500/20 group">
               <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-rose-500/20 rounded-2xl text-rose-400"><AlertCircle size={20} /></div>
                  <span className="text-[10px] font-black text-rose-400/50 uppercase tracking-widest italic">Erreur Crit.</span>
              </div>
              <p className="text-4xl font-black text-white mb-1 italic">{stats.failed}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Exécutions Échouées</p>
          </div>
          <div className="p-8 rounded-[2.5rem] bg-blue-900/10 border border-slate-700 group">
              <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-slate-500/20 rounded-2xl text-slate-400"><Clock size={20} /></div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">En file</span>
              </div>
              <p className="text-4xl font-black text-white mb-1 italic">{stats.waiting}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">En attente de traitement</p>
          </div>
      </div>

      <div className="bg-[#0b0b0f] border border-slate-700 rounded-[2.5rem] overflow-hidden shadow-2xl relative">
          <div className="p-8 border-b border-slate-700 bg-white/2 flex justify-between items-center px-10">
              <h3 className="text-xl font-black text-white italic tracking-tighter uppercase flex items-center gap-3">
                  <Play size={20} className="text-blue-500 animate-pulse" /> Boucle de traitement principale
              </h3>
              {stats.failed > 0 && (
                <button 
                  onClick={handleRetry}
                  className="flex items-center gap-2 px-6 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-rose-500/20"
                >
                    <RotateCcw size={12} /> Réessayer les noyaux en erreur
                </button>
              )}
          </div>

          <table className="w-full text-left">
            <thead>
                <tr className="bg-white/1 border-b border-slate-700">
                    <th className="px-10 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">ID du processus</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Contexte</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">État du moteur</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Durée</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
                {loading ? (
                    <tr><td colSpan={4} className="px-10 py-12 text-center text-slate-400 italic font-bold">Interrogation des clusters BullMQ...</td></tr>
                ) : (
                    <>
                    <tr className="hover:bg-white/2 transition-colors border-l-2 border-transparent hover:border-blue-500 group">
                        <td className="px-10 py-6 text-xs text-blue-400">job-cv-parse-8x12</td>
                        <td className="px-10 py-6">
                            <p className="text-[10px] font-black text-white uppercase tracking-tight">CV Parsing: Sarah Jenkins</p>
                            <p className="text-[8px] text-slate-400 uppercase font-black tracking-widest mt-0.5">BullMQ Worker 01</p>
                        </td>
                        <td className="px-10 py-6 text-center">
                            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[8px] font-black uppercase tracking-widest border border-blue-500/20">Actif</span>
                        </td>
                        <td className="px-10 py-6 text-right text-[10px] font-black text-slate-400 italic">4.2s</td>
                    </tr>
                    <tr className="hover:bg-white/2 transition-colors border-l-2 border-transparent hover:border-emerald-500 group">
                        <td className="px-10 py-6 text-xs text-emerald-400">job-ai-eval-2c90</td>
                        <td className="px-10 py-6">
                            <p className="text-[10px] font-black text-white uppercase tracking-tight">AI Evaluation: Mark Weber</p>
                            <p className="text-[8px] text-slate-400 uppercase font-black tracking-widest mt-0.5">Mistral Cluster 02</p>
                        </td>
                        <td className="px-10 py-6 text-center">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[8px] font-black uppercase tracking-widest border border-emerald-500/20">Terminé</span>
                        </td>
                        <td className="px-10 py-6 text-right text-[10px] font-black text-slate-400 italic">1.8s</td>
                    </tr>
                    <tr className="hover:bg-white/2 transition-colors border-l-2 border-transparent hover:border-rose-500 group">
                        <td className="px-10 py-6 text-xs text-rose-400">job-pdf-gen-ff9a</td>
                        <td className="px-10 py-6">
                            <p className="text-[10px] font-black text-white uppercase tracking-tight">Report Generation: Global Q1</p>
                            <p className="text-[8px] text-slate-400 uppercase font-black tracking-widest mt-0.5">Puppeteer Unit 04</p>
                        </td>
                        <td className="px-10 py-6 text-center">
                            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[8px] font-black uppercase tracking-widest border border-rose-500/20">Échoué</span>
                        </td>
                        <td className="px-10 py-6 text-right text-[10px] font-black text-slate-400 italic">--</td>
                    </tr>
                    </>
                )}
            </tbody>
          </table>
          <div className="p-8 bg-slate-900/20 flex items-center justify-between border-t border-slate-700">
              <div className="flex items-center gap-4 text-slate-500">
                  <Terminal size={14} />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Kernel-Log: [Système] Aucune anomalie détectée dans le cluster BullMQ.</span>
              </div>
              <div className="flex gap-2">
                  <button className="px-4 py-1.5 border border-slate-700 rounded-lg text-[9px] font-black uppercase text-slate-400">Précédent</button>
                  <button className="px-4 py-1.5 border border-slate-700 rounded-lg text-[9px] font-black uppercase text-slate-500">Suivant</button>
              </div>
          </div>
      </div>
    </div>
  );
}

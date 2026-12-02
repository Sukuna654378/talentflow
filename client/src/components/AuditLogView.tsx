import { useState, useEffect } from 'react';
import { ShieldAlert, Terminal, Search, Calendar, User, ArrowRight, ShieldCheck, Filter } from 'lucide-react';
import { api } from '../services/api';

export function AuditLogView() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await api.get('/admin/audit-logs');
        setLogs(data);
      } catch (err) {
        console.error("Failed to fetch audit logs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const filtered = logs.filter(l => 
    l.user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.entity.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
              <div className="flex items-center gap-3 mb-1">
                 <div className="w-10 h-10 rounded-2xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <ShieldAlert size={24} />
                 </div>
                 <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase">Registre de sécurité</h1>
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Journal d'audit global et registre d'accès</p>
          </div>
          <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                placeholder="Rechercher dans la piste d'audit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-700 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-amber-500 transition-all w-72"
              />
          </div>
      </div>

      <div className="bg-[#0b0b0f] border border-slate-700 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="p-4 bg-white/2 border-b border-slate-700 flex items-center justify-between px-8">
              <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Monitoring de l'activité système - Temps réel</span>
              </div>
              <button className="flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-primary-400 uppercase italic transition-colors">
                  <Filter size={12} /> Directives avancées
              </button>
          </div>

          <div className="divide-y divide-white/5 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {loading ? (
                  <div className="p-20 text-center">
                       <span className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] animate-pulse">Déchiffrement des journaux de sécurité...</span>
                  </div>
              ) : filtered.map(log => (
                  <div key={log.id} className="p-6 px-10 hover:bg-white/1 transition-colors group">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-amber-400 transition-colors shrink-0">
                                  <Terminal size={18} />
                              </div>
                              <div className="space-y-1">
                                  <p className="text-sm font-black text-white flex items-center gap-2 capitalize">
                                      {log.action.replace('_', ' ')} <ArrowRight size={14} className="text-slate-700" /> <span className="text-primary-400 italic">{log.entity}</span>
                                  </p>
                                  <div className="flex items-center gap-3">
                                      <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                                          <User size={12} /> {log.user.name}
                                      </div>
                                      <span className="w-1 h-1 rounded-full bg-slate-800" />
                                      <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                                          <Calendar size={12} /> {new Date(log.timestamp).toLocaleDateString()} à {new Date(log.timestamp).toLocaleTimeString()}
                                      </div>
                                  </div>
                              </div>
                          </div>
                          <div className="flex items-center gap-3">
                              <span className="text-[10px] font-bold text-slate-400 uppercase italic">Événement #ID-{log.id.slice(0, 6)}</span>
                              <div className="px-3 py-1 bg-white/3 border border-slate-700 rounded-lg text-[9px] font-black uppercase text-emerald-500 flex items-center gap-1.5">
                                 <ShieldCheck size={10} /> Vérifié
                              </div>
                          </div>
                      </div>
                  </div>
              ))}
          </div>

          <div className="p-8 bg-slate-900/20 text-center border-t border-slate-700">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.5em]">Registre TalentFlow v2.4 - Fin du flux</p>
          </div>
      </div>
    </div>
  );
}

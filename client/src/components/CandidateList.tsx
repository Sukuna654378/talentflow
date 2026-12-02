import { useState, useEffect } from 'react';
import { Search, User, Calendar, Trash2, Edit, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { formatDateFR } from '../utils/formatters';

export function CandidateList() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStage, setFilterStage] = useState('ALL');

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const data = await api.get('/candidates');
        setCandidates(data);
      } catch (err) {
        console.error("Failed to fetch candidates:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, []);

  const filtered = candidates.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStage === 'ALL' || c.pipeline_stage === filterStage;
    return matchesSearch && matchesFilter;
  });

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      'APPLIED': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'SCREENED': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      'INTERVIEWED': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      'EVALUATED': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      'APPROVED': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      'REJECTED': 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    };
    return colors[stage] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
              <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase">Base de données des talents</h1>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Registre complet des candidats</p>
          </div>
          <div className="flex items-center gap-3">
              <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    placeholder="Rechercher un candidat ou un poste..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-slate-700 border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary-500 transition-all w-64"
                  />
              </div>
              <select 
                value={filterStage}
                onChange={(e) => setFilterStage(e.target.value)}
                className="bg-slate-700 border border-slate-700 rounded-xl py-2 px-4 text-sm text-slate-400 focus:outline-none focus:border-primary-500"
              >
                  <option value="ALL">Toutes les étapes</option>
                  <option value="APPLIED">Candidature</option>
                  <option value="SCREENED">Présélection</option>
                  <option value="INTERVIEWED">Entretien</option>
                  <option value="EVALUATED">Évalué</option>
                  <option value="APPROVED">Approuvé</option>
                  <option value="REJECTED">Refusé</option>
              </select>
          </div>
      </div>

      <div className="bg-[#0d0d12] border border-slate-700 rounded-2xl overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
                <tr className="border-b border-slate-700 bg-white/2">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Candidat</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Poste</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Étape du pipeline</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Match IA</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Postulé le</th>
                    <th className="px-6 py-4 text-right"></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
                {loading ? (
                    <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic font-bold">
                            Interrogation du registre...
                        </td>
                    </tr>
                ) : filtered.map(c => (
                    <tr key={c.id} className="group hover:bg-white/2 transition-colors">
                        <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
                                    <User size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-white">{c.name}</p>
                                    <p className="text-[10px] text-slate-500 font-medium">{c.email}</p>
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-5">
                            <span className="text-xs font-bold text-white">{c.position}</span>
                        </td>
                        <td className="px-6 py-5">
                            <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase border ${getStageColor(c.pipeline_stage)}`}>
                                {c.pipeline_stage}
                            </span>
                        </td>
                        <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                                <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-primary-500" 
                                      style={{ width: `${c.ai_score || 0}%` }}
                                    />
                                </div>
                                <span className="text-[10px] font-black text-primary-400">{c.ai_score || 0}%</span>
                            </div>
                        </td>
                        <td className="px-6 py-5">
                            <div className="flex items-center gap-1.5 text-slate-500">
                                <Calendar size={12} />
                                <span className="text-[10px] font-bold">{formatDateFR(c.createdAt)}</span>
                            </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                           <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button className="p-2 bg-slate-700 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-primary-400 transition-colors">
                                   <Edit size={14} />
                               </button>
                               <button className="p-2 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg text-rose-500 transition-colors">
                                   <Trash2 size={14} />
                               </button>
                               <button className="p-2 bg-primary-600/20 text-primary-400 rounded-lg">
                                   <ChevronRight size={14} />
                               </button>
                           </div>
                        </td>
                    </tr>
                ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
              <div className="p-12 text-center">
                  <p className="text-slate-500 italic font-bold">Aucun candidat ne correspond à votre recherche.</p>
              </div>
          )}
      </div>
    </div>
  );
}

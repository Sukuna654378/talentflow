import { useState, useEffect } from 'react';
import { Search, Download, User, Brain, ChevronDown, ChevronUp, ExternalLink, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { formatDateFR } from '../utils/formatters';

export function AdminCandidateView() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStage, setFilterStage] = useState('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const data = await api.get('/admin/candidates');
        setCandidates(data);
      } catch (err) {
        console.error("Failed to fetch admin candidates:", err);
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

  const exportToCSV = () => {
    const headers = ["Name,Email,Position,Stage,AIScore,AppliedDate"];
    const rows = filtered.map(c => 
      `${c.name},${c.email},${c.position},${c.pipeline_stage},${c.ai_score || 0},${new Date(c.createdAt).toLocaleDateString()}`
    );
    const content = headers.concat(rows).join("\n");
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `talentflow_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
              <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="text-primary-500" size={18} />
                 <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase">Supervision Admin</h1>
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Registre global des candidats (Lecture seule)</p>
          </div>
          <div className="flex items-center gap-3">
              <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                   <input 
                    placeholder="Rechercher dans la base..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-slate-700 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-primary-500 transition-all w-72"
                  />
              </div>
              <button 
                onClick={exportToCSV}
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-700 hover:bg-slate-100 border border-slate-700 rounded-xl text-xs font-black uppercase tracking-widest text-white transition-all"
              >
                   <Download size={14} /> Exporter CSV
              </button>
          </div>
      </div>

      <div className="bg-[#0b0b0f] border border-slate-700 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="p-4 bg-white/2 border-b border-slate-700 flex items-center justify-between px-8">
              <div className="flex gap-2">
                  {['ALL', 'APPLIED', 'EVALUATED', 'APPROVED', 'REJECTED'].map(s => (
                       <button 
                        key={s}
                        onClick={() => setFilterStage(s)}
                        className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all ${filterStage === s ? 'bg-primary-600 text-white' : 'text-slate-500 hover:text-primary-400'}`}
                      >
                          {s === 'ALL' ? 'TOUT' : s === 'APPLIED' ? 'REÇU' : s === 'EVALUATED' ? 'ÉVALUÉ' : s === 'APPROVED' ? 'APPROUVÉ' : s === 'REJECTED' ? 'REFUSÉ' : s}
                      </button>
                  ))}
              </div>
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Affichage de {filtered.length} entrées</span>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
                <tr className="border-b border-slate-700">
                     <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Candidat</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Poste</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Étape</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Score IA</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Recruteur</th>
                    <th className="px-8 py-4"></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
                {loading ? (
                    <tr>
                        <td colSpan={6} className="px-8 py-20 text-center">
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Déchiffrement des dossiers...</span>
                            </div>
                        </td>
                    </tr>
                ) : filtered.map(c => (
                    <table key={c.id} className="w-full border-collapse">
                        <tr 
                          onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                          className={`group hover:bg-white/3 transition-colors cursor-pointer ${expandedId === c.id ? 'bg-white/4' : ''}`}
                        >
                            <td className="px-8 py-6 w-1/4">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:scale-110 transition-transform">
                                        <User size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-white">{c.name}</p>
                                        <p className="text-[10px] text-slate-500 font-bold">{c.email}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-8 py-6">
                                <span className="text-xs font-bold text-white">{c.position}</span>
                            </td>
                            <td className="px-8 py-6 text-center">
                                 <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase border ${getStageColor(c.pipeline_stage)}`}>
                                    {c.pipeline_stage === 'APPLIED' ? 'REÇU' : 
                                     c.pipeline_stage === 'SCREENED' ? 'PRÉSÉLECTIONNÉ' : 
                                     c.pipeline_stage === 'INTERVIEWED' ? 'ENTRETIEN' :
                                     c.pipeline_stage === 'EVALUATED' ? 'ÉVALUÉ' :
                                     c.pipeline_stage === 'APPROVED' ? 'APPROUVÉ' :
                                     c.pipeline_stage === 'REJECTED' ? 'REFUSÉ' : c.pipeline_stage}
                                </span>
                            </td>
                            <td className="px-8 py-6 text-center">
                                <span className="text-sm font-black text-primary-400 italic">
                                    {c.ai_score || 0}<span className="text-[10px] font-bold opacity-50 ml-0.5">%</span>
                                </span>
                            </td>
                            <td className="px-8 py-6">
                                 <span className="text-[10px] font-black text-slate-500 uppercase italic">Recruteur assigné</span>
                            </td>
                            <td className="px-8 py-6 text-right">
                                {expandedId === c.id ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
                            </td>
                        </tr>
                        {expandedId === c.id && (
                            <tr>
                                <td colSpan={6} className="px-8 py-0">
                                    <div className="p-8 bg-white/1 border border-primary-500/10 mb-4 rounded-b-3xl grid grid-cols-2 gap-12">
                                        <div className="space-y-6">
                                             <div>
                                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <Brain size={14} className="text-primary-500" /> Profil d'insights IA
                                                </h4>
                                                <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-700">
                                                     <p className="text-xs text-slate-400 leading-relaxed italic font-medium">
                                                        "Le candidat présente un fort potentiel pour le poste de {c.position} avec une force particulière dans la pensée systémique. Le score de {c.ai_score}% reflète un alignement élevé avec les exigences techniques."
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                 <div className="p-4 rounded-xl bg-white/3 border border-slate-700">
                                                    <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase mb-1">Postulé via</p>
                                                    <p className="text-[10px] font-black text-white">Portail Direct</p>
                                                </div>
                                                <div className="p-4 rounded-xl bg-white/3 border border-slate-700">
                                                    <p className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase mb-1">Jours dans le pipeline</p>
                                                    <p className="text-[10px] font-black text-white">12 Jours</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-6">
                                             <div>
                                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Attributs système</h4>
                                                <div className="space-y-3">
                                                     <div className="flex justify-between items-center text-[10px] font-bold">
                                                        <span className="text-slate-500">ID Base de données :</span>
                                                        <span className="text-slate-400 font-mono">{c.id.slice(0, 8)}...</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-[10px] font-bold">
                                                        <span className="text-slate-500">Dernière synchro :</span>
                                                        <span className="text-slate-400">{formatDateFR(c.updatedAt)}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-[10px] font-bold">
                                                        <span className="text-slate-500">Propriétaire recruteur :</span>
                                                        <span className="text-emerald-500">Non assigné (Système)</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="pt-4 border-t border-slate-700 flex justify-end">
                                                <button className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 hover:text-primary-400 transition-colors tracking-widest">
                                                     Voir le journal détaillé <ExternalLink size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </table>
                ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
               <div className="p-20 text-center">
                  <p className="text-slate-500 italic font-black uppercase tracking-widest text-sm mb-2">Registre Silencieux</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tighter">Aucun dossier trouvé correspondant aux paramètres actuels</p>
              </div>
          )}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { FileText, Search, Star, MessageSquare, Loader2 } from 'lucide-react';
import { api } from '../services/api';

export function EvaluationList() {
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchEvaluations = async () => {
      try {
        const data = await api.get('/evaluations');
        setEvaluations(data);
      } catch (err) {
        console.error("Evaluation fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvaluations();
  }, []);

  const filtered = evaluations.filter(e => 
    e.candidate.name.toLowerCase().includes(search.toLowerCase()) ||
    e.ai_summary?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="font-bold uppercase tracking-widest text-xs">Chargement des évaluations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black tracking-tight mb-2 uppercase italic text-white">Évaluations</h2>
          <p className="text-slate-400 font-medium">Historique des scores candidats et insights générés par IA.</p>
        </div>
        <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher dans les résumés..." 
              className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-3 pl-10 pr-4 text-xs font-bold focus:outline-none focus:border-primary-500/50 text-white" 
            />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.length > 0 ? filtered.map(e => (
          <div key={e.id} className="p-6 flex items-center justify-between bg-slate-900/40 border border-slate-700 rounded-2xl hover:bg-slate-700 transition-all group">
            <div className="flex items-center space-x-6">
                <div className="w-14 h-14 rounded-2xl bg-primary-600/10 border border-primary-500/10 flex items-center justify-center text-primary-400 group-hover:scale-110 transition-transform">
                    <FileText size={24} />
                </div>
                <div>
                   <h4 className="text-lg font-black text-white italic">{e.candidate.name}</h4>
                   <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{e.candidate.position}</p>
                </div>
            </div>

            <div className="flex-1 max-w-xl mx-12">
                <div className="flex items-center space-x-2 text-primary-400 mb-1">
                    <MessageSquare size={12} />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Résumé IA</span>
                </div>
                <p className="text-xs text-slate-400 font-medium leading-relaxed italic line-clamp-2">
                  "{e.ai_summary || 'Analyse en attente du traitement asynchrone.'}"
                </p>
            </div>

            <div className="text-right">
                <div className="flex items-center justify-end space-x-2 text-amber-400 mb-1">
                    <Star size={14} fill="currentColor" />
                    <span className="text-2xl font-black italic">{e.global_score}</span>
                </div>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Score Global</p>
            </div>
          </div>
        )) : (
          <div className="text-center py-20 bg-slate-700 rounded-2xl border border-slate-700 border-dashed">
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Aucune évaluation trouvée.</p>
          </div>
        )}
      </div>
    </div>
  );
}

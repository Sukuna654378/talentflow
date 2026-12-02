import { Info, Save, X, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../services/api';

export function EvaluationModal({ candidate, onClose }: { candidate: any, onClose: () => void }) {
  const [scores, setScores] = useState({
    technical: 3,
    communication: 3,
    cultural: 3,
    experience: 3,
    motivation: 3
  });

  const [aiInsight, setAiInsight] = useState<any>(null);
  const [isAiLoading, setIsAiLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchInsight = async () => {
      setIsAiLoading(true);
      try {
        const resp = await api.get(`/evaluations/${candidate.id}/insight`);
        setAiInsight(resp);
      } catch (err) {
        setAiInsight({ summary: "Assistant IA actuellement indisponible.", isMock: true });
      } finally {
        setIsAiLoading(false);
      }
    };
    fetchInsight();
  }, [candidate.id]);

  const handleScore = (key: string, val: number) => {
    setScores(prev => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const global = Math.floor(Object.values(scores).reduce((a, b) => a + b, 0) / 5) * 20; 
      
      const payload = {
        scores: { ...scores, global },
        evaluationData: {
          summary: aiInsight?.summary || "Évalué manuellement."
        }
      };

      const res = await api.post(`/candidates/${candidate.id}/evaluate`, payload);
      
      if (res.success) {
        onClose();
      }
    } catch (error) {
       console.error("Evaluation failed", error);
    } finally {
       setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-slate-900 border border-slate-700 rounded-[2.5rem] shadow-2xl overflow-hidden relative">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-slate-700 rounded-xl transition-colors z-20"
        >
          <X size={20} className="text-slate-400" />
        </button>

        {/* Scoring Form */}
        <div className="p-8 lg:p-12 space-y-8 border-r border-slate-700 text-white">
          <div>
            <h3 className="text-3xl font-black mb-1 italic tracking-tight uppercase">Grille d'évaluation</h3>
            <p className="text-sm text-slate-400 font-medium">Panel d'évaluation : {candidate.name}</p>
          </div>

          <div className="space-y-6">
            <CriteriaRow label="Maîtrise technique" value={scores.technical} onChange={(v: number) => handleScore('technical', v)} />
            <CriteriaRow label="Communication" value={scores.communication} onChange={(v: number) => handleScore('communication', v)} />
            <CriteriaRow label="Alignement culturel" value={scores.cultural} onChange={(v: number) => handleScore('cultural', v)} />
            <CriteriaRow label="Expérience pertinente" value={scores.experience} onChange={(v: number) => handleScore('experience', v)} />
            <CriteriaRow label="Motivation intrinsèque" value={scores.motivation} onChange={(v: number) => handleScore('motivation', v)} />
          </div>

          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full py-4 bg-primary-600 hover:bg-primary-550 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary-600/20 disabled:opacity-50"
          >
             <Save size={20} />
             <span>{isSubmitting ? 'Finalisation de la décision...' : 'Valider l\'évaluation'}</span>
          </button>
        </div>

        {/* AI Assistant Context */}
        <div className="bg-primary-900/5 p-8 lg:p-12 flex flex-col text-white">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-600/20 rounded-xl border border-primary-500/20">
                  <Sparkles className="text-primary-500" size={20} />
              </div>
              <h4 className="font-bold text-lg tracking-tight italic">Aperçu IA</h4>
            </div>
            
            {!isAiLoading && (
               <div className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${aiInsight?.isMock ? 'bg-slate-800 text-slate-400 border border-slate-700' : 'bg-green-500/10 text-green-500 border border-green-500/20'}`}>
                  {aiInsight?.isMock ? 'Simulé' : 'Propulsé par Mistral'}
               </div>
            )}
          </div>

          <div className="space-y-6 flex-1">
            {isAiLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-24 bg-slate-700 rounded-2xl w-full" />
                <div className="space-y-2">
                  <div className="h-3 bg-slate-700 rounded w-full" />
                  <div className="h-3 bg-slate-700 rounded w-5/6" />
                </div>
              </div>
            ) : (
              <div className="p-6 bg-slate-900/40 border-l-4 border-l-primary-500 rounded-2xl shadow-xl">
                  <h5 className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-3 italic">Recommandation stratégique</h5>
                  <p className="text-sm leading-relaxed text-white font-medium">
                      "{aiInsight?.summary || 'Aucun aperçu disponible.'}"
                  </p>
              </div>
            )}

            <div className="space-y-4">
                <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-700 pb-2">Points comportementaux</h5>
                <ul className="space-y-3">
                    <InsightItem label="Charge cognitive" score="Équilibrée" />
                    <InsightItem label="Collaboration" score="Élevée" />
                    <InsightItem label="Confiance" score="Stable" />
                </ul>
            </div>
          </div>

          <div className="mt-8 p-4 bg-slate-800/50 rounded-2xl border border-slate-700 flex items-start gap-3">
             <Info size={16} className="text-slate-500 mt-0.5 shrink-0" />
             <p className="text-[10px] text-slate-500 leading-tight font-medium">
                Cette grille est enregistrée dans la base d'évaluation PostgreSQL et impactera immédiatement les indicateurs de recrutement globaux.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CriteriaRow({ label, value, onChange }: any) {
    return (
        <div className="flex items-center justify-between group">
            <span className="text-sm font-bold text-white group-hover:text-primary-400 transition-colors">{label}</span>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(i => (
                    <button 
                        key={i} 
                        onClick={() => onChange(i)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                            i <= value ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                    >
                        <span className="text-xs font-black">{i}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function InsightItem({ label, score }: any) {
    return (
        <li className="flex justify-between items-center text-xs font-bold">
            <span className="text-slate-500 uppercase tracking-tighter">{label}</span>
            <span className="text-primary-400 italic">{score}</span>
        </li>
    );
}

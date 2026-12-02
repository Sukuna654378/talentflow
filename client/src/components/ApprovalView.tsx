import { CheckCircle2, XCircle, Clock, ShieldCheck, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { formatMAD } from '../utils/formatters';
import { useState } from 'react';
import { useEffect } from 'react';
export function ApprovalView() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    try {
      const data = await api.get('/approvals');
      setApprovals(data);
    } catch (err) {
      console.error("Failed to load approvals");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSign = async (id: string) => {
    setIsProcessing(id);
    try {
      const resp = await api.post(`/approvals/${id}/sign`, {});
      if (resp.success) {
        // Refresh list
        setApprovals(prev => prev.filter(a => a.id !== id));
      }
    } catch (err) {
      console.error("Signing failed:", err);
    } finally {
      setIsProcessing(null);
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="font-bold uppercase tracking-widest text-xs">Ouverture de la chambre des approbations...</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div>
        <h2 className="text-4xl font-black tracking-tight mb-2 uppercase italic text-white">Espace d'approbations</h2>
        <p className="text-slate-400 font-medium tracking-tight">Révisez les propositions salariales et finalisez les embauches internes via signature cryptographique.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {approvals.length > 0 ? approvals.map(a => (
          <div key={a.id} className="p-8 flex items-center justify-between bg-slate-900/60 border border-slate-700 border-l-4 border-l-amber-500 rounded-3xl backdrop-blur-xl relative overflow-hidden group hover:border-slate-200 transition-all">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl pointer-events-none" />
            
            <div className="flex items-center space-x-6">
                <div className="w-16 h-16 rounded-2xl bg-white/80 dark:bg-slate-800/80 flex flex-col items-center justify-center border border-slate-700 shadow-inner">
                    <Clock size={20} className="text-amber-500 mb-1" />
                    <span className="text-[8px] font-black uppercase text-slate-500 tracking-tighter">File</span>
                </div>
                <div>
                   <h4 className="text-xl font-black text-white italic leading-tight">{a.candidate.name}</h4>
                   <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.2em]">{a.candidate.position}</p>
                </div>
            </div>

            <div className="text-center">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 italic">SAT Annuel Proposé</p>
                <p className="text-xl font-black text-primary-400 italic">
                  {formatMAD(a.sat)}
                </p>
            </div>

            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center space-x-4">
                <ShieldCheck size={20} className="text-emerald-500" />
                <div>
                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none mb-1">Verdict IA</p>
                    <p className="text-[11px] font-bold text-white italic">Score IA {a.candidate.ai_score}/100 — Fort alignement avec le référentiel.</p>
                </div>
            </div>

            <div className="flex space-x-3 relative z-10">
                <button 
                  disabled={isProcessing === a.id}
                  className="p-3 bg-slate-700 hover:bg-rose-500/20 text-slate-500 hover:text-rose-500 border border-slate-700 rounded-2xl transition-all active:scale-95"
                >
                    <XCircle size={20} />
                </button>
                <button 
                  onClick={() => handleSign(a.id)}
                  disabled={isProcessing === a.id}
                  className="px-8 py-4 bg-primary-600 hover:bg-primary-550 text-white font-black rounded-2xl shadow-xl shadow-primary-500/20 transition-all flex items-center space-x-3 active:scale-95"
                >
                    {isProcessing === a.id ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
                    <span className="text-xs uppercase tracking-widest">{isProcessing === a.id ? 'Génération du PDF...' : 'Signer l\'approbation'}</span>
                </button>
            </div>
          </div>
        )) : (
          <div className="py-20 bg-slate-700 rounded-[2.5rem] border border-slate-700 border-dashed text-center">
             <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Aucune approbation en attente pour le moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}

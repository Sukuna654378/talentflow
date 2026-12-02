import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AccessDenied({ currentRole }: { currentRole: string }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-8 animate-in fade-in duration-500">
      <div className="max-w-md w-full glass-card p-10 flex flex-col items-center text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)]">
          <ShieldAlert size={40} />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Accès refusé</h2>
          <p className="text-slate-400 font-medium">Vous n'avez pas les autorisations nécessaires pour accéder à ce module.</p>
        </div>

        <div className="flex items-center space-x-3 px-4 py-2 bg-slate-700 border border-slate-700 rounded-2xl">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Connecté en tant que</span>
          <span className="text-xs font-bold text-primary-400">{currentRole}</span>
        </div>

        <button 
          onClick={() => navigate('/dashboard')}
          className="btn-primary w-full flex items-center justify-center space-x-2 py-4"
        >
          <ArrowLeft size={18} />
          <span>Retour au tableau de bord</span>
        </button>
      </div>
    </div>
  );
}

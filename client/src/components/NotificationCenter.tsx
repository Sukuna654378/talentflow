import { Info, ShieldAlert, Sparkles, CheckCircle } from 'lucide-react';

const alerts = [
  { id: 1, type: 'critical', msg: 'Risque de rétention élevé détecté pour Michael Chen (92%). Révision immédiate recommandée.', time: 'Il y a 2 min' },
  { id: 2, type: 'ai', msg: 'Système : Le moteur IA « Mistral-Medium » a été recalibré pour le vivier de candidats actuel.', time: 'Il y a 1 heure' },
  { id: 3, type: 'success', msg: 'Approbation validée pour Ahmed Bennani. Document finalisé et archivé.', time: 'Il y a 2 heures' },
  { id: 4, type: 'info', msg: 'Nouveau candidat — Sarah Jenkins correspond à 94 % des critères du poste de référence.', time: 'Hier' },
];

export function NotificationCenter() {
  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div>
        <h2 className="text-4xl font-black tracking-tight mb-2 uppercase italic">Centre de notifications</h2>
        <p className="text-slate-400 font-medium">Journaux système et alertes priorisées par IA.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {alerts.map(a => (
          <div key={a.id} className="glass-card p-6 flex items-start space-x-6 hover:translate-x-1 transition-all">
            <div className={`p-3 rounded-2xl border ${
              a.type === 'critical' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' :
              a.type === 'ai' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500' :
              a.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
              'bg-slate-500/10 border-slate-500/20 text-slate-400'
            }`}>
              {a.type === 'critical' && <ShieldAlert size={20} />}
              {a.type === 'ai' && <Sparkles size={20} />}
              {a.type === 'success' && <CheckCircle size={20} />}
              {a.type === 'info' && <Info size={20} />}
            </div>
            <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                        {a.type === 'critical' ? 'Alerte urgente' : a.type === 'ai' ? 'Insight IA' : 'Mise à jour système'}
                    </h4>
                    <span className="text-[9px] font-bold text-slate-400">{a.time}</span>
                </div>
                <p className="text-sm font-bold text-slate-200 leading-relaxed">{a.msg}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

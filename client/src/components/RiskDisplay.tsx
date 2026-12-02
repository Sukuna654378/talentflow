import { AlertCircle, Cpu } from 'lucide-react';

interface Risk {
  category: string;
  message: string;
}

export function RiskDisplay({ risks }: { risks: Risk[] }) {
  if (!risks || risks.length === 0) return null;

  return (
    <div className="space-y-2 mt-4">
      {risks.map((risk, i) => (
        <div 
          key={i} 
          className={`flex items-start space-x-2 px-3 py-2 rounded-xl border text-[10px] font-medium animate-in fade-in slide-in-from-left-2 ${
            risk.category === 'Rule-Based Risk' 
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' 
              : 'bg-primary-500/10 border-primary-500/20 text-primary-400'
          }`}
        >
          {risk.category === 'Rule-Based Risk' ? (
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
          ) : (
            <Cpu size={14} className="shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <span className="font-black uppercase tracking-tighter block mb-0.5 opacity-80">{risk.category}</span>
            <p className="leading-tight">{risk.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

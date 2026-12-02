import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, Brain, Loader2 } from 'lucide-react';

export function TurnoverDashboard() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.get('/analytics/talent-grid');
        setEmployees(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch turnover data", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const highRiskEmployees = employees.filter(e => e.riskLevel === 'HIGH' || e.risk > 70);
  const midRiskEmployees = employees.filter(e => e.riskLevel === 'MEDIUM' || (e.risk > 30 && e.risk <= 70));

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* HEATMAP SECTION */}
      <div className="glass-card p-10 h-auto flex flex-col">
        <div className="flex items-center justify-between mb-8">
            <div>
                <h3 className="text-xl font-black uppercase tracking-widest italic">Carte thermique prédictive d'attrition</h3>
                <p className="text-sm text-slate-500 font-bold uppercase tracking-tighter mt-1">Indicateurs globaux de stabilité de l'organisation</p>
            </div>
            <div className="flex gap-2">
                <Badge label="Mistral Actif" color="green" />
            </div>
        </div>

        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={[
                { month: 'Janv', low: 40, med: 5, high: 2 },
                { month: 'Févr', med: 7, high: 3 },
                { month: 'Mars', low: 42, med: 4, high: 1 },
                { month: 'Avril', low: 45, med: 5, high: 5 },
              ]}>
                  <defs>
                      <linearGradient id="colorLow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#64748b" fontSize={10} fontStyle="italic" />
                  <YAxis stroke="#64748b" fontSize={10} orientation="right" />
                  <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc' }} 
                  />
                  <Area type="monotone" dataKey="low" stroke="#22c55e" fillOpacity={1} fill="url(#colorLow)" strokeWidth={2} stackId={1} />
                  <Area type="monotone" dataKey="med" stroke="#f59e0b" fillOpacity={0} strokeDasharray="5 5" strokeWidth={2} stackId={1} />
                  <Area type="monotone" dataKey="high" stroke="#ef4444" fillOpacity={1} fill="url(#colorHigh)" strokeWidth={2} stackId={1} />
              </AreaChart>
            </ResponsiveContainer>
        </div>

        {/* RISK CARDS SECTION */}
        <div className="mt-12 space-y-6">
            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-700 pb-2">Détection des nœuds à haut risque</h4>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="animate-spin text-primary-500" size={32} />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...highRiskEmployees, ...midRiskEmployees].slice(0, 6).map(emp => (
                  <RiskCard key={emp.id} employee={emp} />
                ))}
              </div>
            )}
        </div>

        <div className="grid grid-cols-3 gap-8 mt-10 pt-10 border-t border-slate-700 text-center">
             <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Stabilité actuelle</p>
                <p className="text-2xl font-black text-green-500 italic">{isLoading ? '...' : '94.2%'}</p>
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Nœuds vulnérables</p>
                <p className="text-2xl font-black text-white italic">{highRiskEmployees.length} Unités</p>
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Recommandation IA</p>
                <p className="text-2xl font-black text-primary-400 italic">
                    {highRiskEmployees.length > 0 ? 'AVIS DE RÉTENTION' : 'AUCUNE ACTION'}
                </p>
             </div>
        </div>
      </div>
    </div>
  );
}

function RiskCard({ employee }: { employee: any }) {
    const isHigh = employee.riskLevel === 'HIGH' || employee.risk > 70;
    const isMed = employee.riskLevel === 'MEDIUM' || (employee.risk > 30 && employee.risk <= 70);
    
    const textColor = isHigh ? 'text-red-500' : isMed ? 'text-orange-500' : 'text-green-500';
    const bgColor = isHigh ? 'bg-red-500/10' : isMed ? 'bg-orange-500/10' : 'bg-green-500/10';
    const borderColor = isHigh ? 'border-red-500/20' : isMed ? 'border-orange-500/20' : 'border-green-500/20';

    return (
        <div className={`p-6 rounded-3xl border ${borderColor} ${bgColor} backdrop-blur-sm transition-all hover:scale-[1.02] duration-300`}>
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl bg-slate-900 border ${borderColor}`}>
                        <User className="text-slate-400" size={16} />
                    </div>
                    <div>
                        <h5 className="text-[10px] font-black text-white uppercase truncate w-24 tracking-tight">{employee.name}</h5>
                        <p className="text-[8px] text-slate-500 font-bold uppercase">{employee.role}</p>
                    </div>
                </div>
                <div className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border ${borderColor} ${textColor} bg-slate-900`}>
                    {employee.riskLevel === 'HIGH' ? 'ÉLEVÉ' : employee.riskLevel === 'MEDIUM' ? 'MODÉRÉ' : employee.riskLevel === 'LOW' ? 'FAIBLE' : (isHigh ? 'ÉLEVÉ' : isMed ? 'MODÉRÉ' : 'FAIBLE')}
                </div>
            </div>

            <div className="space-y-2 mt-4">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Brain size={10} className="text-primary-500" />
                    Facteurs de risque IA
                </p>
                <div className="flex flex-wrap gap-2">
                    {employee.reasons?.slice(0, 2).map((r: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-1.5 py-1 px-2.5 bg-slate-900/50 rounded-full border border-slate-700">
                            <div className={`w-1 h-1 rounded-full ${isHigh ? 'bg-red-500' : 'bg-orange-500'}`} />
                            <span className="text-[8px] font-bold text-white capitalize">{r}</span>
                        </div>
                    ))}
                    {(!employee.reasons || employee.reasons.length === 0) && (
                        <span className="text-[8px] font-medium text-slate-500 italic">Aucun point d'attention détecté</span>
                    )}
                </div>
            </div>
            
            <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className={`w-16 h-1 bg-slate-700 rounded-full overflow-hidden`}>
                        <div className={`h-full ${isHigh ? 'bg-red-500' : 'bg-orange-500'} transition-all`} style={{ width: `${employee.risk}%` }} />
                    </div>
                    <span className={`text-[8px] font-black ${textColor}`}>{employee.risk}%</span>
                </div>
                {employee.isMock && (
                  <div className="text-[7px] font-black text-slate-400 uppercase italic">DONNÉES SIMULÉES</div>
                )}
            </div>
        </div>
    );
}

function Badge({ label, color }: any) {
    const colors: any = {
        green: 'bg-green-500/10 text-green-500 border-green-500/20',
        orange: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
        red: 'bg-red-500/10 text-red-500 border-red-500/20',
        slate: 'bg-slate-700 text-slate-400 border-slate-700'
    };
    
    return (
        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${colors[color] || colors.slate}`}>
            {label}
        </span>
    );
}


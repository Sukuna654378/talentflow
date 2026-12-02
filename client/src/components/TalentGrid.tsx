import { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  ScatterChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  Scatter, 
  Cell 
} from 'recharts';
import { 
  ChevronRight, 
  X,
  BrainCircuit,
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';

export function TalentGrid() {
  const [talentData, setTalentData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.get('/analytics/talent-grid');
        setTalentData(data);
      } catch (err) {
        console.error("Talent grid fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const getRiskColor = (risk: number) => {
    if (risk > 70) return '#ef4444';
    if (risk > 40) return '#f59e0b';
    return '#10b981';
  };

  if (isLoading) {
      return (
          <div className="h-[600px] bg-slate-700 rounded-2xl border border-slate-700 animate-pulse flex items-center justify-center">
              <p className="text-slate-500 font-bold uppercase tracking-widest">Chargement de la matrice 9-Box...</p>
          </div>
      );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tighter mb-2">Matrice des talents (9-Box)</h1>
          <p className="text-slate-400 text-sm">Cartographie stratégique de la performance vs potentiel pour la planification de la relève.</p>
        </div>
        <div className="flex gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg text-[10px] font-bold text-green-400 uppercase tracking-wider">
                Risque faible
             </div>
             <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-lg text-[10px] font-bold text-red-400 uppercase tracking-wider">
                Risque élevé
             </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Matrix Area */}
        <div className="lg:col-span-2 bg-[#0d0d12] border border-slate-700 rounded-[2.5rem] p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 blur-[100px] pointer-events-none" />
          
          <div style={{ width: '100%', minHeight: '300px' }}>
            {talentData && talentData.length > 0 ? (
              <ResponsiveContainer width="100%" height={500}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                  <XAxis 
                    type="number" 
                    dataKey="x" 
                    name="Potentiel" 
                    domain={[0.5, 3.5]} 
                    ticks={[1, 2, 3]}
                    stroke="#64748b"
                    fontSize={10}
                    axisLine={false}
                    label={{ value: 'Score de potentiel', position: 'bottom', fill: '#475569', fontSize: 10, fontWeight: 'bold' }}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="y" 
                    name="Performance" 
                    domain={[0.5, 3.5]} 
                    ticks={[1, 2, 3]}
                    stroke="#64748b"
                    fontSize={10}
                    axisLine={false}
                    label={{ value: 'Score de performance', angle: -90, position: 'left', fill: '#475569', fontSize: 10, fontWeight: 'bold' }}
                  />
                  <ZAxis type="number" dataKey="risk" range={[100, 500]} />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3', stroke: '#ffffff20' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 border border-slate-700 p-4 rounded-2xl shadow-2x backdrop-blur-xl">
                            <p className="text-white font-bold">{data.name}</p>
                            <p className="text-slate-400 text-xs">{data.role}</p>
                            <div className="mt-2 pt-2 border-t border-slate-700 space-y-1">
                               <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Trajectoire</p>
                               <p className="text-xs font-bold text-primary-400">{data.trajectory}</p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Scatter 
                    name="Employés" 
                    data={talentData} 
                    onClick={(data) => setSelectedNode(data)}
                    className="cursor-pointer"
                  >
                    {talentData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={getRiskColor(entry.risk)} 
                        fillOpacity={0.6}
                        stroke={getRiskColor(entry.risk)}
                        strokeWidth={2}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
                <div className="flex items-center justify-center h-[500px] text-slate-400 text-xs font-bold uppercase tracking-widest bg-white/2 rounded-xl border border-dashed border-slate-700">
                    Aucune donnée matricielle tracée
                </div>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          {selectedNode ? (
            <div className="p-8 rounded-[2.5rem] bg-slate-900/60 border border-primary-500/20 animate-in fade-in slide-in-from-right-4 duration-500">
               <div className="flex justify-between items-start mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-slate-700 flex items-center justify-center border border-slate-700 text-2xl font-bold text-slate-400">
                    {selectedNode.name.charAt(0)}
                  </div>
                  <button onClick={() => setSelectedNode(null)} className="p-2 hover:bg-slate-700 rounded-xl transition-colors">
                    <X size={18} className="text-slate-500" />
                  </button>
               </div>
               
               <h2 className="text-2xl font-bold text-white tracking-tight mb-1">{selectedNode.name}</h2>
               <p className="text-slate-400 font-medium mb-6">{selectedNode.role}</p>

               <div className="space-y-4">
                  <div className="p-4 bg-slate-700 rounded-2xl border border-slate-700">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                       <BrainCircuit size={12} className="text-primary-400" /> Trajectoire IA
                    </p>
                    <p className="text-lg font-bold text-white tracking-tight">{selectedNode.trajectory}</p>
                  </div>

                  <div className="p-4 bg-slate-700 rounded-2xl border border-slate-700">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                       <ShieldAlert size={12} className="text-red-400" /> Risque de rétention
                    </p>
                    <div className="flex items-end gap-2">
                        <p className="text-2xl font-black text-white">{selectedNode.risk}%</p>
                        <p className={`text-[10px] font-bold mb-1 ${selectedNode.risk > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                           {selectedNode.risk > 50 ? 'CRITIQUE' : 'STABLE'}
                        </p>
                    </div>
                  </div>

                  <button className="w-full py-4 bg-primary-600 hover:bg-primary-550 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all group">
                    Voir le portfolio du talent <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </button>
               </div>
            </div>
          ) : (
            <div className="h-full p-8 rounded-[2.5rem] bg-slate-50/30 dark:bg-slate-900/30 border border-slate-700 border-dashed flex flex-col items-center justify-center text-center">
               <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center mb-4">
                  <UserCheck className="text-slate-400" size={32} />
               </div>
               <p className="text-slate-400 font-bold tracking-tight mb-2">Sélectionnez un nœud</p>
               <p className="text-slate-400 text-xs">Cliquez sur un point de données dans la matrice pour voir les détails du talent.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Clock, Loader2, ShieldCheck, Zap } from 'lucide-react';
import { api } from '../services/api';

export function EmployeeOnboarding() {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOnboarding();
    }, []);

    const fetchOnboarding = async () => {
        try {
            setLoading(true);
            const data = await api.get('/employee/me/onboarding');
            setTasks(data);
        } catch (err) {
            console.error("Failed to fetch onboarding", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="animate-spin text-primary-500" size={40} />
            </div>
        );
    }

    const completedCount = tasks.filter(t => t.status === 'DONE').length;
    const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Mon Intégration</h1>
                <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">Suivi de votre progression chez TalentFlow</p>
            </div>

            {/* Progress Header */}
            <div className="bg-slate-900 border border-slate-700 rounded-3xl p-8 relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center space-x-6">
                        <div className="w-20 h-20 rounded-2xl bg-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400 font-black text-2xl italic">
                            {progress}%
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tight mb-1">Parcours d'intégration</h3>
                            <p className="text-slate-500 text-sm font-medium">Complétez toutes les tâches pour débloquer toutes les fonctionnalités de votre tableau de bord.</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                        <div className="px-5 py-2 bg-slate-700 border border-slate-700 rounded-xl text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                             <Clock size={14} />
                             {tasks.length - completedCount} tâches restantes
                        </div>
                        <div className="px-5 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs font-black uppercase text-emerald-400 tracking-widest flex items-center gap-2">
                             <Zap size={14} />
                             Priorité : Haute
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-8 h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-linear-to-r from-primary-600 to-indigo-500 transition-all duration-1000 ease-out" 
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Decorative Background Icon */}
                <ShieldCheck className="absolute top-1/2 -translate-y-1/2 right-[-20px] text-white/2" size={180} />
            </div>

            {/* Tasks List */}
            <div className="bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden">
                <div className="p-6 border-b border-slate-700 bg-black/20">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Feuille de route obligatoire</p>
                </div>
                <div className="divide-y divide-white/5">
                    {tasks.map(task => (
                        <div key={task.id} className="p-6 flex items-center justify-between group hover:bg-white/2 transition-colors">
                            <div className="flex items-center space-x-4">
                                <div className={`transition-colors ${task.status === 'DONE' ? 'text-emerald-500' : 'text-slate-400'}`}>
                                    {task.status === 'DONE' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                                </div>
                                <div>
                                    <h4 className={`font-black text-sm uppercase tracking-tight transition-colors ${task.status === 'DONE' ? 'text-slate-400 line-through' : 'text-white'}`}>
                                        {task.task_name}
                                    </h4>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                        Assigné à : {task.assigned_to || 'Équipe RH'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                {task.status === 'DONE' ? (
                                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-lg text-[9px] font-black uppercase tracking-widest">
                                        Terminé
                                    </span>
                                ) : (
                                    <span className="px-3 py-1 bg-slate-700 text-slate-500 border border-slate-700 rounded-lg text-[9px] font-black uppercase tracking-widest">
                                        {task.status === 'IN_PROGRESS' ? 'EN COURS' : task.status.replace('_', ' ')}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

             <div className="p-6 bg-primary-950/20 border border-primary-500/20 rounded-3xl flex items-start space-x-4">
                  <div className="p-2 bg-primary-500/10 rounded-xl text-primary-400">
                     <Zap size={20} />
                  </div>
                  <div>
                     <p className="text-sm font-black text-white italic tracking-tight">Besoin d'aide pour votre intégration ?</p>
                     <p className="text-xs text-slate-400 mt-1">Contactez votre manager direct ou rendez-vous au bureau RH dans le bâtiment B-102.</p>
                  </div>
             </div>
        </div>
    );
}

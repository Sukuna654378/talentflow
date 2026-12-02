import { useState, useEffect } from 'react';
import { 
    X, 
    CheckSquare, 
    Square, 
    Calendar, 
    MessageSquare, 
    AlertCircle, 
    Loader2,  
    ShieldCheck, 
    UserPlus
} from 'lucide-react';
import { api } from '../services/api';

const CATEGORIES = [
    { id: 'ADMINISTRATIVE', label: 'Administratif', color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { id: 'IT', label: 'IT & Équipement', color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { id: 'FIRST_DAY', label: 'Premier Jour', color: 'text-orange-400', bg: 'bg-orange-400/10' },
    { id: 'TRAINING', label: 'Formation', color: 'text-emerald-400', bg: 'bg-emerald-400/10' }
];

const ROLES = ["Responsable RH", "Équipe IT", "Manager Direct", "Admin"];

export function OnboardingDetailModal({ candidate, onClose }: { candidate: any, onClose: () => void }) {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isConverting, setIsConverting] = useState(false);
    const [activeTab, setActiveTab] = useState(CATEGORIES[0].id);

    useEffect(() => {
        fetchTasks();
    }, [candidate.id]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const data = await api.get(`/onboarding/${candidate.id}`);
            setTasks(data);
        } catch (err) {
            console.error("Failed to fetch tasks", err);
        } finally {
            setLoading(false);
        }
    };

    const toggleTask = async (task: any) => {
        const newStatus = task.status === 'DONE' ? 'PENDING' : 'DONE';
        try {
            // Optimistic update
            setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
            await api.patch(`/onboarding/${candidate.id}/task/${task.id}`, { status: newStatus });
        } catch (err) {
            // Rollback
            setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: task.status } : t));
        }
    };

    const updateTaskDetail = async (taskId: string, field: string, value: string) => {
        try {
            setTasks(prev => prev.map(t => t.id === taskId ? { ...t, [field]: value } : t));
            await api.patch(`/onboarding/${candidate.id}/task/${taskId}`, { [field]: value });
        } catch (err) {
            console.error("Update failed", err);
        }
    };

    const handleConvert = async () => {
        setIsConverting(true);
        try {
            const res = await api.post(`/onboarding/${candidate.id}/complete`, {});
            if (res.success) {
                onClose();
            }
        } catch (err) {
            console.error("Conversion failed", err);
        } finally {
            setIsConverting(false);
        }
    };

    const progress = tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'DONE').length / tasks.length) * 100) : 0;
    const categoryTasks = tasks.filter(t => t.category === activeTab);

    return (
        <div className="fixed inset-0 z-200 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
                
                {/* Modal Header */}
                <div className="p-8 border-b border-slate-700 bg-slate-900/40 relative">
                    <div className="flex justify-between items-start relative z-10">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-3xl bg-primary-600/10 border border-primary-500/10 flex items-center justify-center text-primary-400">
                                <UserPlus size={40} />
                            </div>
                            <div>
                                <h3 className="text-3xl font-black text-white italic tracking-tighter mb-1 uppercase">{candidate.name}</h3>
                                <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.3em] flex items-center gap-2">
                                    {candidate.position} <span className="text-slate-800">•</span> Inscrit le {new Date(candidate.hireDate).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-3 hover:bg-slate-700 rounded-2xl transition-colors">
                            <X size={24} className="text-slate-400 hover:text-white" />
                        </button>
                    </div>

                    <div className="mt-8 flex items-center justify-between relative z-10">
                        <div className="flex-1 max-w-md space-y-3">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Progression globale de la transition</span>
                                <span className={`text-sm font-black italic ${progress === 100 ? 'text-emerald-500' : 'text-primary-400'}`}>{progress}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full transition-all duration-700 ease-out ${progress === 100 ? 'bg-emerald-500' : 'bg-primary-500'}`} 
                                    style={{ width: `${progress}%` }} 
                                />
                            </div>
                        </div>

                        {progress === 100 && (
                            <button 
                                onClick={handleConvert}
                                disabled={isConverting}
                                className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-emerald-500/20 active:scale-95 flex items-center gap-3 disabled:opacity-50"
                            >
                                {isConverting ? <Loader2 size={24} className="animate-spin" /> : <ShieldCheck size={24} />}
                                <span>Convertir en Collaborateur</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Categories Tabs */}
                <div className="flex bg-slate-900/20 px-8 border-b border-slate-700">
                    {CATEGORIES.map(cat => (
                        <button 
                            key={cat.id}
                            onClick={() => setActiveTab(cat.id)}
                            className={`px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] border-b-2 transition-all ${
                                activeTab === cat.id ? `${cat.color} border-current bg-white/3` : 'text-slate-400 border-transparent hover:text-slate-400'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Tasks List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-slate-50/10 dark:bg-slate-900/10">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 italic">
                             <Loader2 className="animate-spin mb-4" />
                             <span className="text-[10px] font-black uppercase tracking-widest">Chargement de la liste de contrôle...</span>
                        </div>
                    ) : (
                        <div className="space-y-4 max-w-3xl mx-auto">
                            {categoryTasks.map(task => (
                                <div key={task.id} className={`group bg-slate-900/40 border border-slate-700 rounded-2xl p-6 transition-all hover:bg-white/2 ${task.status === 'DONE' ? 'opacity-60' : ''}`}>
                                    <div className="flex items-start gap-4">
                                        <button 
                                            onClick={() => toggleTask(task)}
                                            className={`mt-1 transition-colors ${task.status === 'DONE' ? 'text-emerald-500' : 'text-slate-400 hover:text-primary-500'}`}
                                        >
                                            {task.status === 'DONE' ? <CheckSquare size={24} /> : <Square size={24} />}
                                        </button>
                                        
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h4 className={`text-lg font-black italic tracking-tight uppercase ${task.status === 'DONE' ? 'text-slate-500 line-through' : 'text-white'}`}>
                                                        {task.task_name}
                                                    </h4>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                                            <Calendar size={12} />
                                                            <span>Échéance : {new Date(task.due_date).toLocaleDateString()}</span>
                                                        </div>
                                                        {task.isOverdue && (
                                                            <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-500 rounded text-[8px] font-black uppercase tracking-widest flex items-center gap-1">
                                                                <AlertCircle size={8} /> En retard
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                
                                                <select 
                                                    value={task.assigned_to || ""}
                                                    onChange={(e) => updateTaskDetail(task.id, 'assigned_to', e.target.value)}
                                                    className="bg-slate-700 border border-slate-700 rounded-xl px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400 focus:outline-none"
                                                >
                                                    <option value="">Non assigné</option>
                                                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                                                </select>
                                            </div>

                                            <div className="relative">
                                                <MessageSquare className="absolute left-3 top-2.5 text-slate-700" size={14} />
                                                <input 
                                                    placeholder="Ajouter des notes internes ou instructions..."
                                                    value={task.notes || ""}
                                                    onChange={(e) => updateTaskDetail(task.id, 'notes', e.target.value)}
                                                    className="w-full bg-black/20 border border-slate-700 rounded-xl py-2 pl-9 pr-4 text-xs font-medium text-slate-400 placeholder:text-slate-700 focus:outline-none focus:border-slate-700 transition-all"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {categoryTasks.length === 0 && (
                                <div className="text-center py-20 text-slate-700 italic font-black uppercase tracking-widest text-[10px]">
                                    Aucune tâche dans cette catégorie
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Info */}
                <div className="p-6 bg-slate-900/40 border-t border-slate-700 flex items-center justify-center gap-12">
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Urgent</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Suivi interne</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Vérifié par le système</span>
                     </div>
                </div>
            </div>
        </div>
    );
}

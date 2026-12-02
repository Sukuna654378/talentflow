import { useState, useEffect } from 'react';
import { 
    UserPlus, 
    Calendar, 
    Search, 
    ArrowRight, 
    Clock, 
    AlertCircle, 
    CheckCircle2, 
    Loader2,
    TrendingUp
} from 'lucide-react';
import { api } from '../services/api';
import { OnboardingDetailModal } from './OnboardingDetailModal';

export function OnboardingView() {
    const [candidates, setCandidates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<'ALL' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');
    const [sortBy, setSortBy] = useState<'DATE' | 'PROGRESS' | 'NAME'>('DATE');
    const [selectedCandidate, setSelectedCandidate] = useState<any>(null);

    useEffect(() => {
        fetchOnboarding();
    }, []);

    const fetchOnboarding = async () => {
        try {
            setLoading(true);
            const data = await api.get('/onboarding');
            setCandidates(Array.isArray(data) ? data : data.candidates || []);
        } catch (err) {
            console.error("Failed to fetch onboarding data", err);
        } finally {
            setLoading(false);
        }
    };

    const getProgressColor = (progress: number) => {
        if (progress === 100) return 'bg-emerald-500';
        if (progress >= 67) return 'bg-primary-500';
        if (progress >= 34) return 'bg-orange-500';
        return 'bg-red-500';
    };

    const filtered = (Array.isArray(candidates) ? candidates : [])
        .filter(c => c && c.name && c.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .filter(c => {
            if (filter === 'ALL') return true;
            if (filter === 'COMPLETED') return c.progress === 100;
            if (filter === 'IN_PROGRESS') return c.progress < 100;
            return true;
        })
        .sort((a, b) => {
            if (sortBy === 'NAME') return (a.name || '').localeCompare(b.name || '');
            if (sortBy === 'PROGRESS') return (b.progress || 0) - (a.progress || 0);
            const dateA = a.hireDate ? new Date(a.hireDate).getTime() : 0;
            const dateB = b.hireDate ? new Date(b.hireDate).getTime() : 0;
            return dateB - dateA;
        });

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary-500" />
                <p className="font-extrabold uppercase tracking-widest text-xs italic">Synchronisation du pipeline de talents...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header section with Stats */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2">
                    <h2 className="text-5xl font-black tracking-tighter uppercase italic text-white flex items-center gap-4">
                        Succession <ArrowRight className="text-primary-500" /> <span className="text-primary-500">Intégration</span>
                    </h2>
                    <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Gestion de la transition du Candidat vers le Collaborateur</p>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="bg-slate-900/40 border border-slate-700 p-4 rounded-2xl flex items-center gap-4">
                        <TrendingUp className="text-emerald-500" size={24} />
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Recrutements Actifs</p>
                            <p className="text-2xl font-black text-white">{candidates.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input 
                        type="text"
                        placeholder="Rechercher par nom de candidat..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white focus:outline-none focus:border-primary-500/50 transition-all"
                    />
                </div>

                <div className="flex items-center gap-2 bg-slate-900/60 p-1 rounded-2xl border border-slate-700">
                    {(['ALL', 'IN_PROGRESS', 'COMPLETED'] as const).map(f => (
                        <button 
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                filter === f ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'
                            }`}
                        >
                            {f === 'ALL' ? 'TOUT' : f === 'IN_PROGRESS' ? 'EN COURS' : 'TERMINÉ'}
                        </button>
                    ))}
                </div>

                <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-slate-900/60 border border-slate-700 rounded-2xl px-6 py-3.5 text-[10px] font-black uppercase tracking-widest text-white focus:outline-none"
                >
                    <option value="DATE">Dernier recrutement</option>
                    <option value="PROGRESS">% d'achèvement</option>
                    <option value="NAME">Nom alphabétique</option>
                </select>
            </div>

            {/* Pipeline Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(candidate => (
                    <div 
                        key={candidate.id} 
                        onClick={() => setSelectedCandidate(candidate)}
                        className="group relative bg-[#0d0d12] border border-slate-700 rounded-3xl p-8 space-y-6 hover:border-primary-500/30 transition-all cursor-pointer overflow-hidden"
                    >
                        {/* Status Glow */}
                        <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-10 transition-all group-hover:opacity-20 ${getProgressColor(candidate.progress)}`} />

                        <div className="flex items-center space-x-6 relative z-10">
                            <div className="w-16 h-16 rounded-2xl bg-white/3 border border-slate-700 flex items-center justify-center text-primary-400 group-hover:scale-110 transition-transform">
                                <UserPlus size={28} />
                            </div>
                            <div>
                                <h4 className="text-xl font-black text-white italic tracking-tighter leading-tight group-hover:text-primary-400 transition-colors">{candidate.name}</h4>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">{candidate.position}</p>
                            </div>
                        </div>

                        <div className="space-y-4 relative z-10">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Calendar size={14} className="text-primary-500" />
                                    <span>Inscrit le {new Date(candidate.hireDate).toLocaleDateString()}</span>
                                </div>
                                {candidate.overdueCount > 0 && (
                                    <div className="flex items-center gap-1.5 text-red-500 animate-pulse">
                                        <AlertCircle size={14} />
                                        <span>{candidate.overdueCount} En retard</span>
                                    </div>
                                )}
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between items-end">
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Parcours d'intégration</span>
                                    <span className={`text-sm font-black italic tracking-tighter ${candidate.progress === 100 ? 'text-emerald-500' : 'text-primary-400'}`}>
                                        {candidate.progress}% {candidate.progress === 100 && 'Terminé'}
                                    </span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-1000 ease-out shadow-[0_0_10px_currentColor] ${getProgressColor(candidate.progress)}`} 
                                        style={{ width: `${candidate.progress}%`, color: 'inherit' }} 
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-6 border-t border-slate-700 relative z-10">
                            <div className="flex items-center gap-2">
                                {candidate.progress === 100 ? (
                                    <div className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
                                        <CheckCircle2 size={14} /> Prêt
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                                        <Clock size={14} /> En transit
                                    </div>
                                )}
                            </div>
                            <div className="p-2 rounded-xl bg-slate-700 text-slate-500 group-hover:text-primary-400 transition-colors">
                                <ArrowRight size={16} />
                            </div>
                        </div>
                    </div>
                ))}

                {filtered.length === 0 && (
                    <div className="col-span-full py-20 bg-white/2 border border-dashed border-slate-700 rounded-3xl text-center">
                        <UserPlus size={40} className="mx-auto text-slate-700 mb-4" />
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Aucun candidat ne correspond à vos critères de recherche.</p>
                    </div>
                )}
            </div>

            {selectedCandidate && (
                <OnboardingDetailModal 
                    candidate={selectedCandidate}
                    onClose={() => {
                        setSelectedCandidate(null);
                        fetchOnboarding(); // Refresh progress
                    }}
                />
            )}
        </div>
    );
}

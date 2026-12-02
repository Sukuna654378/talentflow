import { useState, useEffect } from 'react';
import { User, Mail, Briefcase, Calendar, GraduationCap, DollarSign, Edit3, Save, Loader2, CheckCircle } from 'lucide-react';
import { api } from '../services/api';
import { formatDateFR, formatMAD } from '../utils/formatters';

export function EmployeeProfile() {
    const [employee, setEmployee] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [newName, setNewName] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await api.get('/employee/me');
            setEmployee(data);
            setNewName(data?.candidate?.name || '');
        } catch (err: any) {
            console.error("Failed to fetch profile", err);
            setError(err.message || 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.patch('/employee/me', { name: newName });
            await fetchProfile();
            setEditing(false);
        } catch (err) {
            console.error("Failed to update profile", err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-4">
                <Loader2 className="animate-spin text-primary-500" size={40} />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Chargement du profil...</p>
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="max-w-xl mx-auto mt-20 p-10 bg-slate-900 border border-slate-700 rounded-3xl text-center space-y-6">
                <div className="w-16 h-16 bg-slate-700 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                    <User size={32} />
                </div>
                <div>
                    <h2 className="text-white font-black text-xl italic mb-2 tracking-tight">Profil non encore disponible</h2>
                    <p className="text-slate-400 text-sm font-medium">Votre compte est en cours de synchronisation. Votre équipe RH prépare actuellement votre dossier. Veuillez revenir dans quelques minutes.</p>
                </div>
            </div>
        );
    }

    const stats = [
        { label: 'Département', value: employee?.department || 'N/A', icon: <Briefcase size={16} /> },
        { label: 'Grade', value: employee?.grade || 'N/A', icon: <GraduationCap size={16} /> },
        { label: 'Date d\'embauche', value: formatDateFR(employee?.hire_date), icon: <Calendar size={16} /> },
        { label: 'Salaire', value: formatMAD(employee?.salary), icon: <DollarSign size={16} /> },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Mon Profil</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">Portail Employé Personnel</p>
                </div>
                {!editing ? (
                    <button 
                        onClick={() => setEditing(true)}
                        className="flex items-center space-x-2 bg-slate-700 border border-slate-700 hover:border-primary-500/50 hover:bg-primary-500/10 hover:text-primary-400 px-6 py-2.5 rounded-2xl transition-all font-bold text-sm"
                    >
                        <Edit3 size={16} />
                        <span>Modifier le profil</span>
                    </button>
                ) : (
                    <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-2.5 rounded-2xl transition-all font-bold text-sm shadow-xl shadow-primary-900/40"
                    >
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        <span>Enregistrer</span>
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Identity Card */}
                <div className="md:col-span-1 bg-slate-900 border border-slate-700 rounded-3xl p-8 text-center space-y-6">
                    <div className="relative inline-block">
                        <div className="w-32 h-32 bg-linear-to-br from-primary-600 to-indigo-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl">
                             <User size={64} className="text-white/20" />
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 rounded-2xl border-4 border-slate-900 flex items-center justify-center">
                            <CheckCircle size={18} className="text-white" />
                        </div>
                    </div>
                    
                    <div>
                        {editing ? (
                            <input 
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className="w-full bg-black/40 border border-primary-500/50 rounded-xl p-2 text-center text-xl font-black text-white focus:outline-none"
                            />
                        ) : (
                            <h2 className="text-2xl font-black text-white tracking-tighter">{employee?.candidate?.name || 'Employé inconnu'}</h2>
                        )}
                        <p className="text-primary-400 font-black uppercase tracking-widest text-[10px] mt-1">{employee?.candidate?.position || 'N/A'}</p>
                    </div>

                    <div className="pt-6 border-t border-slate-700 flex items-center justify-center space-x-2 text-slate-400">
                        <Mail size={14} />
                        <span className="text-xs font-medium">{employee?.user?.email || 'Aucun email associé'}</span>
                    </div>
                </div>

                {/* Professional Info */}
                <div className="md:col-span-2 space-y-8">
                    <div className="bg-slate-900 border border-slate-700 rounded-3xl p-8">
                        <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] mb-8">Informations professionnelles</h3>
                        <div className="grid grid-cols-2 gap-8">
                            {stats.map((stat, idx) => (
                                <div key={idx} className="space-y-2">
                                    <div className="flex items-center space-x-2 text-slate-500">
                                        {stat.icon}
                                        <p className="text-[10px] font-black uppercase tracking-widest">{stat.label}</p>
                                    </div>
                                    <p className="text-xl font-black text-white">{stat.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-linear-to-br from-primary-900/20 to-indigo-900/20 border border-primary-500/20 rounded-3xl p-6 flex items-center justify-between">
                         <div>
                            <p className="text-xs font-black text-primary-400 uppercase tracking-widest mb-1">Statut actuel</p>
                            <p className="text-sm font-medium text-white">Employé actif en règle</p>
                         </div>
                         <div className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                            Vérifié
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

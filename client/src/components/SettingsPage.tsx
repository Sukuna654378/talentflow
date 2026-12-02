import { useState, useEffect } from 'react';
import { 
  User as UserIcon, 
  Palette, 
  BrainCircuit, 
  Database, 
  ShieldCheck, 
  RefreshCcw, 
  Trash2,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { Role } from '../config/permissions';

interface SettingsPageProps {
  role: Role;
}

/* ── AI Status Badge ───────────────────────────────────────────── */
type AIStatus = 'mock' | 'active' | 'unavailable' | 'loading';

const STATUS_CONFIG: Record<AIStatus, { dot: string; label: string; desc: string; ring: string }> = {
  loading:     { dot: 'bg-slate-500',  label: 'Vérification...',   desc: 'Contact du serveur',                   ring: 'ring-slate-500/20'  },
  mock:        { dot: 'bg-slate-400',  label: 'Mode Simulé',       desc: 'AI_ENABLED=false · Aucune API appelée', ring: 'ring-slate-400/20'  },
  active:      { dot: 'bg-emerald-400',label: 'Mistral Actif',     desc: 'Connecté à l\'API Mistral AI',          ring: 'ring-emerald-400/20'},
  unavailable: { dot: 'bg-red-400',    label: 'Mistral Indisponible',desc: 'Clé API manquante ou inaccessible',   ring: 'ring-red-400/20'   },
};

function AIStatusIndicator() {
  const [status, setStatus] = useState<AIStatus>('loading');
  const [lastChecked, setLastChecked] = useState<string>('');

  const fetchStatus = async () => {
    try {
      const data = await api.get('/ai/status');
      setStatus(data.status as AIStatus);
      setLastChecked(new Date().toLocaleTimeString());
    } catch {
      setStatus('unavailable');
    }
  };

  useEffect(() => {
    fetchStatus();                              // immediate on mount
    const id = setInterval(fetchStatus, 30000); // then every 30s
    return () => clearInterval(id);            // cleanup on unmount
  }, []);

  const cfg = STATUS_CONFIG[status];

  return (
    <div className={`p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between ring-1 ${cfg.ring}`}>
      <div className="flex items-center gap-3">
        <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot} ${status === 'active' ? 'animate-pulse' : ''}`} />
        <div>
          <p className="text-xs font-black text-white uppercase tracking-widest">{cfg.label}</p>
          <p className="text-[9px] text-slate-500 font-bold mt-0.5">{cfg.desc}</p>
        </div>
      </div>
      {lastChecked && (
        <span className="text-[8px] text-slate-400 font-bold tabular-nums">
          {lastChecked}
        </span>
      )}
    </div>
  );
}
/* ─────────────────────────────────────────────────────────────── */

export function SettingsPage({ role }: SettingsPageProps) {
  const { user } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true); // Ideally this would come from a global settings hook

  const handleAiToggle = async () => {
    setIsUpdating(true);
    try {
      const res = await api.post('/engine/toggle', { enabled: !aiEnabled });
      if (res.status === 'ok') {
        setAiEnabled(!aiEnabled);
      }
    } catch (err) {
      console.error("Failed to toggle engine:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div>
        <h2 className="text-4xl font-black tracking-tight mb-2 uppercase italic text-white">Paramètres</h2>
        <p className="text-slate-400 font-medium">Configurez votre espace de travail et vos préférences système.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 text-white">
        
        {/* Account Section */}
        <div className="p-8 space-y-6 bg-slate-900/40 border border-white/5 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center space-x-3 text-primary-400">
                <UserIcon size={20} />
                <h4 className="text-xs font-black uppercase tracking-[0.2em]">Profil du compte</h4>
            </div>
            <div className="space-y-4">
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Nom d'affichage</label>
                    <div className="w-full bg-white/5 border border-white/5 rounded-2xl px-4 py-3 text-sm font-bold text-slate-300">
                        {user?.name}
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Adresse Email</label>
                    <div className="w-full bg-white/5 border border-white/5 rounded-2xl px-4 py-3 text-sm font-bold text-slate-300">
                        {user?.email}
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Rôle Assigné</label>
                    <div className="flex items-center space-x-2 px-4 py-3 bg-primary-400/5 border border-primary-400/10 rounded-2xl text-primary-400 text-sm font-black uppercase italic">
                        <ShieldCheck size={14} />
                        <span>{role}</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Appearance Section */}
        <div className="p-8 space-y-6 bg-slate-900/40 border border-white/5 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center space-x-3 text-indigo-400">
                <Palette size={20} />
                <h4 className="text-xs font-black uppercase tracking-[0.2em]">Apparence</h4>
            </div>
            <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-sm font-bold text-slate-300">Mode Sombre (Défaut)</span>
                    <div className="w-12 h-6 bg-primary-500 rounded-full flex items-center justify-end px-1 shadow-[0_0_15px_rgba(99,102,241,0.4)]">
                        <div className="w-4 h-4 bg-white rounded-full" />
                    </div>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2 opacity-50">
                    <span className="font-bold text-slate-500 italic block text-sm">Thèmes prédéfinis (Verrouillés)</span>
                    <div className="flex space-x-2">
                        <div className="w-4 h-4 rounded-full bg-primary-500" />
                        <div className="w-4 h-4 rounded-full bg-rose-500" />
                        <div className="w-4 h-4 rounded-full bg-amber-500" />
                    </div>
                </div>
            </div>
        </div>

        {/* AI Config Section */}
        {(role === 'HR_MANAGER' || role === 'ADMIN') && (
            <div className="p-8 space-y-6 bg-slate-900/40 border border-white/5 rounded-2xl backdrop-blur-xl">
                <div className="flex items-center space-x-3 text-emerald-400">
                    <BrainCircuit size={20} />
                    <h4 className="text-xs font-black uppercase tracking-[0.2em]">Configuration IA</h4>
                </div>
                <AIStatusIndicator />
                <div className="p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-sm font-black text-white italic">Moteur d'intelligence IA</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight mt-0.5 whitespace-nowrap">Cluster Mistral-Medium</p>
                    </div>
                    <button
                        onClick={handleAiToggle}
                        disabled={isUpdating}
                        className={`w-14 h-7 rounded-full flex items-center px-1 transition-all duration-300 ${aiEnabled ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] justify-end' : 'bg-slate-700 justify-start'}`}
                    >
                        <div className={`w-5 h-5 bg-white rounded-full ${isUpdating ? 'animate-spin border-2 border-slate-200 border-t-emerald-500' : ''}`} />
                    </button>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center space-x-3 text-slate-400">
                    <Info size={16} />
                    <span className="text-[10px] font-bold uppercase italic tracking-tighter">Modèle : Mistral-Medium • 128k contexte</span>
                </div>
            </div>
        )}

        {/* System Stats Section */}
        {role === 'ADMIN' && (
            <div className="lg:col-span-3 p-8 space-y-8 bg-slate-900/40 border border-white/5 rounded-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-purple-400">
                        <Database size={20} />
                        <h4 className="text-xs font-black uppercase tracking-[0.2em]">Gestion Système & Base de données</h4>
                    </div>
                    <span className="text-[10px] bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full font-black border border-purple-500/10 uppercase tracking-widest italic">Production en direct v1.0</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">Disponibilité DB</p>
                        <p className="text-xl font-black text-white italic tracking-tighter">99.99%</p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">Charge Mémoire</p>
                        <p className="text-xl font-black text-white italic tracking-tighter">424 MO</p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">File de tâches</p>
                        <p className="text-xl font-black text-white italic tracking-tighter">BullMQ Actif</p>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">Latence IA</p>
                        <p className="text-xl font-black text-white italic tracking-tighter">240ms Moy</p>
                    </div>
                </div>

                <div className="flex space-x-4 pt-4 border-t border-white/5">
                    <button className="flex items-center space-x-2 px-6 py-3 bg-white/5 border border-white/5 hover:bg-white/10 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-400 transition-all active:scale-95">
                        <RefreshCcw size={16} />
                        <span>Forcer la synchro DB</span>
                    </button>
                    <button className="flex items-center space-x-2 px-6 py-3 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 rounded-2xl text-xs font-black uppercase tracking-widest text-red-400 transition-all active:scale-95">
                        <Trash2 size={16} />
                        <span>Vider le cache</span>
                    </button>
                </div>
            </div>
        )}

      </div>
    </div>
  );
}

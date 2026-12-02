import { useState } from 'react';
import { ChevronDown, ShieldCheck, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import type { Role } from '../config/permissions';

const ROLE_ACCOUNTS: Record<Role, { email: string; label: string; color: string; text: string; border: string }> = {
  ADMIN:      { email: 'admin@talentflow.com',    label: 'Administrateur',  color: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-500/30' },
  HR_MANAGER: { email: 'hr@talentflow.com',       label: 'Responsable RH',  color: 'bg-blue-500',   text: 'text-blue-400',   border: 'border-blue-500/30'   },
  RECRUITER:  { email: 'recruiter@talentflow.com', label: 'Recruteur',      color: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/30' },
  EMPLOYEE:   { email: 'employee@talentflow.com',  label: 'Employé',        color: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/30' },
};

interface RoleSwitcherProps {
  currentRole: Role;
  onRoleChange?: (role: Role) => void; // kept for compatibility, no longer required
  onToast?: (msg: string) => void;
}

export function RoleSwitcher({ currentRole, onToast }: RoleSwitcherProps) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [switching, setSwitching] = useState<Role | null>(null);

  const roles = Object.entries(ROLE_ACCOUNTS) as [Role, typeof ROLE_ACCOUNTS[Role]][];
  const active = ROLE_ACCOUNTS[currentRole];

  const handleSwitch = async (role: Role) => {
    if (role === currentRole || switching) return;
    setIsOpen(false);
    setSwitching(role);

    try {
      const { email } = ROLE_ACCOUNTS[role];
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'Admin123!' }),
      });

      const data = await res.json();

      if (data.success) {
        login(data.token, data.user);   // updates localStorage + AuthContext
        onToast?.(`Basculement vers la vue ${ROLE_ACCOUNTS[role].label}`);
        
        // Auto-navigate to portal home
        const portalPath = role === 'ADMIN' ? '/admin/dashboard' :
                          role === 'HR_MANAGER' ? '/hr/dashboard' :
                          role === 'RECRUITER' ? '/recruiter/pipeline' :
                          '/employee/profile';
        navigate(portalPath);
      } else {
        console.error('Role switch failed:', data.message);
      }
    } catch (err) {
      console.error('Role switch network error:', err);
    } finally {
      setSwitching(null);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={!!switching}
        className={`flex items-center space-x-4 px-5 py-2.5 bg-slate-700 border ${active.border} rounded-2xl hover:bg-slate-700 transition-all disabled:opacity-60`}
      >
        {switching ? (
          <Loader2 size={12} className="animate-spin text-slate-400" />
        ) : (
          <div className={`w-2 h-2 rounded-full ${active.color}`} />
        )}
        <div className="text-left">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest pl-0.5">Rôle actif</p>
          <p className={`text-xs font-black italic uppercase tracking-tighter ${active.text}`}>
            {switching ? `Changement...` : active.label}
          </p>
        </div>
        <ChevronDown size={14} className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-64 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-200 overflow-hidden animate-in slide-in-from-top-4 duration-200">
          <div className="p-4 border-b border-slate-700">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Changer de rôle</p>
            <p className="text-[9px] text-slate-400 mt-0.5">Re-authentification API instantanée</p>
          </div>
          <div className="p-2 space-y-1">
            {roles.map(([id, role]) => (
              <button
                key={id}
                onClick={() => handleSwitch(id)}
                disabled={id === currentRole || !!switching}
                className={`w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-700 transition-all disabled:opacity-40 ${currentRole === id ? 'bg-slate-700' : ''}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-1.5 h-1.5 rounded-full ${role.color}`} />
                  <span className={`text-[11px] font-black uppercase italic ${currentRole === id ? role.text : 'text-slate-400'}`}>
                    {role.label}
                  </span>
                </div>
                {currentRole === id && <ShieldCheck size={14} className={role.text} />}
              </button>
            ))}
          </div>
          <div className="p-2 border-t border-slate-700 bg-slate-700">
            <button
              onClick={() => window.open('/apply', '_blank')}
              className="w-full flex items-center justify-center space-x-2 p-2.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-primary-500/50 transition-all text-[10px] font-black uppercase tracking-widest"
            >
              <span>Voir la page candidature publique</span>
              <ChevronDown size={12} className="-rotate-90" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

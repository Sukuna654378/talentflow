import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserCheck, Users, BrainCircuit } from 'lucide-react';
import { API_BASE_URL } from '../config';

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Auto-redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
        const portalHome = user.role === 'ADMIN' ? '/admin/dashboard' :
                          user.role === 'HR_MANAGER' ? '/hr/dashboard' :
                          user.role === 'RECRUITER' ? '/recruiter/pipeline' :
                          '/employee/profile';
        navigate(portalHome);
    }
  }, [isAuthenticated, user, navigate]);

  const demoAccounts = [
    { email: 'admin@talentflow.com', label: 'Administrateur', role: 'Accès complet', color: 'purple', icon: <ShieldCheck className="text-purple-400" /> },
    { email: 'hr@talentflow.com', label: 'Responsable RH', role: 'Direction', color: 'blue', icon: <UserCheck className="text-blue-400" /> },
    { email: 'recruiter@talentflow.com', label: 'Recruteur', role: 'Opérations', color: 'orange', icon: <Users className="text-orange-400" /> },
    { email: 'employee@talentflow.com', label: 'Employé', role: 'Libre-service', color: 'emerald', icon: <Users className="text-emerald-400" /> },
  ];

  const handleDemoLogin = async (email: string) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'Admin123!' })
      });

      const data = await response.json();
      if (data.success) {
        login(data.token, data.user);
        
        // Immediate redirection based on role
        const role = data.user.role;
        const portalHome = role === 'ADMIN' ? '/admin/dashboard' :
                          role === 'HR_MANAGER' ? '/hr/dashboard' :
                          role === 'RECRUITER' ? '/recruiter/pipeline' :
                          '/employee/profile';
        
        navigate(portalHome);
      } else {
        setError(data.message || 'Échec de la connexion');
      }
    } catch (err) {
      setError('Connexion au serveur échouée');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] flex flex-col items-center justify-center p-6 font-outfit">
      {/* Branding */}
      <div className="flex items-center gap-3 mb-12">
        <div className="w-12 h-12 rounded-xl bg-linear-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20">
          <BrainCircuit className="text-white w-7 h-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">TalentFlow</h1>
          <p className="text-slate-500 text-xs font-medium tracking-widest uppercase">IA RH Entreprise</p>
        </div>
      </div>

      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-12 items-center">
        {/* Left Side: Value Prop */}
        <div className="hidden md:block">
          <h2 className="text-4xl font-bold text-white leading-tight mb-6">
            Moteur de décision <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-primary-400 to-primary-600">intelligent pour les talents.</span>
          </h2>
          <ul className="space-y-4">
            {[
              "Traitement Mistral AI en temps réel",
              "Persistance des données (PostgreSQL)",
              "Flux de travail automatisés BullMQ",
              "Contrôle d'accès basé sur les rôles"
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Right Side: Demo Login Cards */}
        <div className="bg-slate-900/40 border border-slate-700 rounded-2xl p-8 backdrop-blur-xl">
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-2">Accès démonstration</h3>
            <p className="text-slate-400 text-sm">Sélectionnez un rôle pour découvrir le flux complet de la plateforme.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
               <ShieldCheck className="w-4 h-4" /> {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                disabled={isLoading}
                onClick={() => handleDemoLogin(account.email)}
                className="group p-4 bg-slate-700 border border-slate-700 rounded-2xl text-left transition-all hover:bg-slate-700 hover:border-slate-700 hover:-translate-y-1"
              >
                <div className="mb-3">{account.icon}</div>
                <div className="text-white font-semibold text-sm mb-1">{account.label}</div>
                <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">{account.role}</div>
              </button>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-slate-700 space-y-6">
              <button 
                 onClick={() => window.location.href = '/apply'}
                 className="w-full py-4 bg-primary-600 hover:bg-primary-550 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
              >
                <Users className="w-4 h-4" /> Postuler maintenant
              </button>
              
              <div className="flex flex-col items-center gap-2">
                 <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">TALENTFLOW PRODUCTION V1.0</p>
                 <button 
                     onClick={() => window.location.href = '/apply'}
                     className="text-primary-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
                 >
                     Vous n'êtes pas staff ? Postulez ici →
                 </button>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}

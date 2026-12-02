import { ShieldAlert, ArrowRight, LayoutDashboard, UserCircle, Briefcase, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function PortalRedirect() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const role = user?.role || 'EMPLOYEE';

  const config = {
    ADMIN: { label: 'Go to Admin Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={18} /> },
    HR_MANAGER: { label: 'Go to HR Dashboard', path: '/hr/dashboard', icon: <Briefcase size={18} /> },
    RECRUITER: { label: 'Go to Recruiter Dashboard', path: '/recruiter/pipeline', icon: <GraduationCap size={18} /> },
    EMPLOYEE: { label: 'Go to My Profile', path: '/employee/profile', icon: <UserCircle size={18} /> }
  }[role as keyof typeof config] || { label: 'Go to My Profile', path: '/employee/profile', icon: <UserCircle size={18} /> };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center p-8">
      <div className="w-24 h-24 bg-rose-500/10 border border-rose-500/20 rounded-3xl flex items-center justify-center text-rose-500 mb-8 animate-bounce transition-transform">
        <ShieldAlert size={48} />
      </div>

      <h1 className="text-4xl font-black text-white tracking-tighter mb-4 uppercase italic">Access Intercepted</h1>
      <p className="text-slate-400 font-bold max-w-lg mx-auto mb-10 text-sm leading-relaxed uppercase tracking-widest">
        This portal section is restricted. Your account permissions (Role: <span className="text-primary-400 font-black">{role}</span>) 
        do not allow cross-portal navigation. System access attempts are strictly monitored.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <button 
          onClick={() => navigate(config.path)}
          className="flex items-center justify-center gap-3 px-8 py-4 bg-primary-600 hover:bg-primary-550 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-[0_0_30px_rgba(99,102,241,0.3)] group"
        >
          {config.icon} {config.label} <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
        
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center justify-center gap-3 px-8 py-4 bg-slate-700 border border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all"
        >
          Return to Previous
        </button>
      </div>

      <p className="mt-16 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Security Layer: TalentFlow-Shield v4.1</p>
    </div>
  );
}

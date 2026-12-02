import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import { 
  Users, 
  LayoutDashboard, 
  FileText, 
  Search,
  ShieldCheck,
  UserCircle,
  TrendingUp,
  FileBox,
  BrainCircuit,
  Bell,
  Settings,
  ShieldAlert,
  GraduationCap,
  Layers,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Terminal,
  LogOut,
  Info
} from 'lucide-react';

// Components
import { KanbanBoard } from './components/KanbanBoard';
import { EvaluationList } from './components/EvaluationList';
import { TalentGrid } from './components/TalentGrid';
import { TurnoverDashboard } from './components/TurnoverDashboard';
import { ApprovalView } from './components/ApprovalView';
import { DocumentList } from './components/DocumentList';
import { OnboardingView } from './components/OnboardingView';
import { NotificationCenter } from './components/NotificationCenter';
import { SettingsPage } from './components/SettingsPage';
import { ApplyPage } from './components/ApplyPage';
import { EmployeeProfile } from './components/EmployeeProfile';
import { EmployeeOnboarding } from './components/EmployeeOnboarding';
import { EmployeeDocuments } from './components/EmployeeDocuments';
import { HRDashboard } from './components/HRDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { UserManagement } from './components/UserManagement';
import { AdminCandidateView } from './components/AdminCandidateView';
import { JobMonitor } from './components/JobMonitor';
import { AuditLogView } from './components/AuditLogView';
import { CandidateList } from './components/CandidateList';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';

// Framework
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleSwitcher } from './components/RoleSwitcher';
import { NotificationBell } from './components/NotificationBell';
import { APP_ROUTES, type Role } from './config/permissions';
import { SOCKET_URL } from './config';

const socket = io(SOCKET_URL, {
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 3000,
  autoConnect: true,
  transports: ['websocket']
});

function AppContent() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isConnected, setIsConnected] = useState(false);
  const [toasts, setToasts] = useState<any[]>([]);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar_collapsed') === 'true');

  // Redirection Logic for Authenticated Users hitting public entry points
  useEffect(() => {
    if (isAuthenticated && (location.pathname === '/login' || location.pathname === '/')) {
      const role = user?.role;
      const portalHome = role === 'ADMIN' ? '/admin/dashboard' :
                        role === 'HR_MANAGER' ? '/hr/dashboard' :
                        role === 'RECRUITER' ? '/recruiter/pipeline' :
                        '/employee/profile';
      navigate(portalHome);
    }
  }, [isAuthenticated, location.pathname, navigate, user?.role]);

  // Redirection Logic for Unauthenticated Users hitting protected portal area (/*)
  if (!isAuthenticated && !['/', '/login', '/apply'].includes(location.pathname)) {
    return <Navigate to="/login" replace />;
  }

  const toggleSidebar = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem('sidebar_collapsed', newState.toString());
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    
    socket.on('ai_analysis_complete', (data) => {
        addToast({
            id: Date.now(),
            type: 'success',
            title: 'Analyse IA terminée',
            message: `Analyse IA complète pour ${data.name || 'le candidat'}`,
            icon: <BrainCircuit className="text-primary-400" />
        });
    });

    socket.on('setting_updated', ({ key }) => {
        if (key === 'AI_ENABLED') {
            addToast({ id: Date.now(), type: 'info', message: 'Paramètres système synchronisés', title: 'Synchronisation globale', icon: <Info className="text-blue-400" /> });
        }
    });

    socket.on('notification_toast', (data) => {
        addToast({
            id: Date.now(),
            type: data.type === 'error' ? 'error' : 'info',
            title: 'Action enregistrée',
            message: data.message === 'Role updated' ? 'Rôle mis à jour avec succès' : 
                     data.message === 'Candidate moved' ? 'Candidat avancé automatiquement' : data.message,
            icon: data.type === 'error' ? <ShieldAlert className="text-red-400" /> : <Info className="text-blue-400" />
        });
    });

    socket.on('reconnect_failed', () => {
      socket.disconnect();
      socket.connect();
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('setting_updated');
      socket.off('ai_analysis_complete');
      socket.off('notification_toast');
      socket.off('reconnect_failed');
    };
  }, []);

  const addToast = (toast: any) => {
    setToasts(prev => [...prev, toast]);
    setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== toast.id));
    }, 6000);
  };

  const currentUserRole = (user?.role || 'RECRUITER') as Role;
  
  const portalHome = currentUserRole === 'ADMIN' ? '/admin/dashboard' :
                       currentUserRole === 'HR_MANAGER' ? '/hr/dashboard' :
                       currentUserRole === 'RECRUITER' ? '/recruiter/pipeline' :
                       '/employee/profile';

  const filteredNav = APP_ROUTES.filter(route => route.allowedRoles.includes(currentUserRole));

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50 overflow-hidden font-['Outfit']">
      
      {/* Sidebar */}
      <aside className={`h-screen sticky top-0 overflow-x-hidden overflow-y-auto shrink-0 border-r border-white/10 bg-black/40 backdrop-blur-xl flex flex-col z-20 transition-all duration-300 ease-in-out ${collapsed ? 'w-[64px]' : 'w-[250px]'}`}>
        <div className={`p-4 flex items-center ${collapsed ? 'justify-center flex-col gap-4 mt-2' : 'justify-between'} mb-2`}>
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
             <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                <BrainCircuit size={18} className="text-white" />
             </div>
             {!collapsed && (
               <div>
                  <h1 className="text-xl font-bold gradient-text tracking-tighter leading-none">TalentFlow</h1>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Solution Entreprise</p>
               </div>
             )}
          </div>
          <button 
            onClick={toggleSidebar}
            className="text-slate-400 hover:text-white bg-white/5 p-1.5 rounded-lg border border-white/10 transition-colors"
          >
             {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar mt-2">
          {filteredNav.map(item => (
            <NavLink 
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center px-3 py-3 rounded-2xl transition-all duration-300 group relative
                ${collapsed ? 'justify-center' : 'space-x-3'}
                ${isActive 
                  ? 'bg-primary-600/15 text-primary-400 border border-primary-500/20' 
                  : 'text-slate-500 hover:bg-white/5 hover:text-white border border-transparent'}
              `}
            >
              <div className="opacity-70 group-hover:opacity-100 transition-opacity shrink-0">
                 {item.path.includes('dashboard') && <LayoutDashboard size={18} />}
                 {item.path === '/admin/users' && <Users size={18} />}
                 {item.path === '/admin/candidates' && <Search size={18} />}
                 {item.path === '/admin/jobs' && <Cpu size={18} />}
                 {item.path === '/admin/audit' && <Terminal size={18} />}
                 {item.path.includes('pipeline') && <Users size={18} />}
                 {item.path === '/recruiter/candidates' && <Users size={18} />}
                 {item.path.includes('evaluations') && <FileText size={18} />}
                 {item.path.includes('approvals') && <ShieldCheck size={18} />}
                 {item.path.includes('talent') && <Layers size={18} />}
                 {item.path.includes('turnover') && <TrendingUp size={18} />}
                 {item.path.includes('documents') && <FileBox size={18} />}
                 {item.path.includes('onboarding') && <GraduationCap size={18} />}
                 {item.path.includes('profile') && <UserCircle size={18} />}
                 {item.path.includes('settings') && <Settings size={18} />}
                 {item.path === '/notifications' && <Bell size={18} />}
              </div>
              
              {!collapsed && <span className="font-bold text-xs tracking-tight truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="p-4 m-4 bg-white/5 rounded-2xl border border-white/5 shrink-0 transition-opacity duration-300">
              <div className="flex items-center space-x-2 mb-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-rose-500 animate-pulse'}`} />
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{isConnected ? 'Moteur actif' : 'Reconnexion en cours...'}</span>
              </div>
          </div>
        )}
      </aside>

      <main className="flex-1 h-screen overflow-y-auto flex flex-col relative custom-scrollbar">
        <header className="h-20 shrink-0 border-b border-white/10 flex items-center justify-between px-8 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              placeholder="Rechercher un candidat, un talent ou un document..." 
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-primary-500/50 transition-all text-sm font-medium"
            />
          </div>

          <div className="flex items-center space-x-6">
            <RoleSwitcher
              currentRole={currentUserRole}
              onToast={(msg) => addToast({ id: Date.now(), type: 'success', title: 'Rôle changé', message: msg, icon: <ShieldCheck className="text-primary-400" /> })}
            />
            <NotificationBell />
            
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
               <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-primary-600 to-indigo-600 border border-white/20 shadow-lg flex items-center justify-center">
                  <UserCircle className="text-white/80" />
               </div>
               <button 
                onClick={handleLogout}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all"
                title="Déconnexion"
               >
                 <LogOut size={18} />
               </button>
            </div>
          </div>
        </header>

        <div className="flex-1 p-10">
            <Routes>
                <Route path="/" element={<Navigate to={portalHome} replace />} />
                
                {/* Admin */}
                <Route path="/admin/dashboard" element={<ProtectedRoute role={currentUserRole}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/users" element={<ProtectedRoute role={currentUserRole}><UserManagement /></ProtectedRoute>} />
                <Route path="/admin/candidates" element={<ProtectedRoute role={currentUserRole}><AdminCandidateView /></ProtectedRoute>} />
                <Route path="/admin/jobs" element={<ProtectedRoute role={currentUserRole}><JobMonitor /></ProtectedRoute>} />
                <Route path="/admin/audit" element={<ProtectedRoute role={currentUserRole}><AuditLogView /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute role={currentUserRole}><SettingsPage role={currentUserRole} /></ProtectedRoute>} />

                {/* HR */}
                <Route path="/hr/dashboard" element={<ProtectedRoute role={currentUserRole}><HRDashboard /></ProtectedRoute>} />
                <Route path="/hr/approvals" element={<ProtectedRoute role={currentUserRole}><ApprovalView /></ProtectedRoute>} />
                <Route path="/hr/talent" element={<ProtectedRoute role={currentUserRole}><TalentGrid /></ProtectedRoute>} />
                <Route path="/hr/turnover" element={<ProtectedRoute role={currentUserRole}><TurnoverDashboard /></ProtectedRoute>} />
                <Route path="/hr/documents" element={<ProtectedRoute role={currentUserRole}><DocumentList /></ProtectedRoute>} />
                <Route path="/hr/onboarding" element={<ProtectedRoute role={currentUserRole}><OnboardingView /></ProtectedRoute>} />

                {/* Recruiter */}
                <Route path="/recruiter/pipeline" element={<ProtectedRoute role={currentUserRole}><KanbanBoard currentUserRole={currentUserRole} /></ProtectedRoute>} />
                <Route path="/recruiter/evaluations" element={<ProtectedRoute role={currentUserRole}><EvaluationList /></ProtectedRoute>} />
                <Route path="/recruiter/candidates" element={<ProtectedRoute role={currentUserRole}><CandidateList /></ProtectedRoute>} />

                {/* Employee */}
                <Route path="/employee/profile" element={<ProtectedRoute role={currentUserRole}><EmployeeProfile /></ProtectedRoute>} />
                <Route path="/employee/onboarding" element={<ProtectedRoute role={currentUserRole}><EmployeeOnboarding /></ProtectedRoute>} />
                <Route path="/employee/documents" element={<ProtectedRoute role={currentUserRole}><EmployeeDocuments /></ProtectedRoute>} />

                <Route path="/notifications" element={<NotificationCenter />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </div>
      </main>

      <div className="fixed bottom-8 right-8 z-200 space-y-4">
        {toasts.map(t => (
            <div key={t.id} className="bg-slate-900 border border-white/10 p-5 rounded-2xl shadow-2xl flex items-start space-x-4 min-w-[320px] animate-in slide-in-from-right-10">
                <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
                    <ShieldAlert size={20} />
                </div>
                <div>
                    <p className="text-xs font-black uppercase text-slate-500 tracking-widest">{t.title}</p>
                    <p className="text-sm font-bold text-white mb-0.5">{t.message}</p>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/*" element={<AppContent />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

import { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Edit2, ShieldX, Key, Mail, User as UserIcon, X, Check } from 'lucide-react';
import { api } from '../services/api';
import { formatDateFR } from '../utils/formatters';

export function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'EMPLOYEE', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await api.get('/admin/users');
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/admin/users', newUser);
      setIsModalOpen(false);
      setNewUser({ name: '', email: '', role: 'EMPLOYEE', password: '' });
      fetchUsers();
    } catch (err) {
      console.error("Failed to add user:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'HR_MANAGER': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'RECRUITER': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'EMPLOYEE': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
              <div className="flex items-center gap-3 mb-1">
                 <div className="w-10 h-10 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Users size={24} />
                 </div>
                 <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase">Protocole Utilisateur</h1>
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Autorité d'accès entreprise</p>
          </div>
          <div className="flex items-center gap-4">
              <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    placeholder="Rechercher du personnel..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-slate-700 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-primary-500 transition-all w-64"
                  />
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-550 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-primary-600/20"
              >
                  <UserPlus size={16} /> Ajouter un utilisateur
              </button>
          </div>
      </div>

      <div className="bg-[#0b0b0f] border border-slate-700 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <table className="w-full text-left">
            <thead>
                <tr className="bg-white/2 border-b border-slate-700">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Personnel</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Désignation du rôle</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Date d'inscription</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
                {loading ? (
                    <tr><td colSpan={4} className="px-8 py-10 text-center text-slate-500 italic">Lecture du registre...</td></tr>
                ) : filtered.map(u => (
                    <tr key={u.id} className="group hover:bg-white/2 transition-colors">
                        <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-500 group-hover:text-primary-400 transition-colors">
                                    <UserIcon size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-white">{u.name}</p>
                                    <p className="text-[10px] text-slate-500 font-bold">{u.email}</p>
                                </div>
                            </div>
                        </td>
                        <td className="px-8 py-6 text-center">
                            <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase border ${getRoleColor(u.role)}`}>
                                {u.role === 'ADMIN' ? 'ADMINISTRATEUR' : 
                                 u.role === 'HR_MANAGER' ? 'RESPONSABLE RH' : 
                                 u.role === 'RECRUITER' ? 'RECRUTEUR' : 
                                 u.role === 'EMPLOYEE' ? 'EMPLOYÉ' : u.role.replace('_', ' ')}
                            </span>
                        </td>
                        <td className="px-8 py-6">
                            <div className="flex items-center gap-2 text-slate-400">
                                <span className="text-xs font-bold">{formatDateFR(u.createdAt)}</span>
                            </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-2 bg-slate-700 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-primary-400 transition-colors" title="Modifier le rôle">
                                    <Edit2 size={14} />
                                </button>
                                <button className="p-2 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg text-rose-500 transition-colors" title="Désactiver le compte">
                                    <ShieldX size={14} />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
          </table>
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
              <div className="relative bg-[#0d0d12] border border-slate-700 rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                  <div className="p-8 border-b border-slate-700 bg-white/2 flex justify-between items-center">
                      <div>
                          <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-1">Inscrire du personnel</h2>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nouveaux identifiants système</p>
                      </div>
                      <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-primary-400"><X size={24} /></button>
                  </div>
                  
                  <form onSubmit={handleAddUser} className="p-8 space-y-6">
                       <div className="space-y-4">
                          <div>
                              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Nom complet</label>
                              <div className="relative">
                                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
                                  <input 
                                    required
                                    className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-primary-500 focus:outline-none transition-all"
                                    placeholder="ex. Sarah Jenkins"
                                    value={newUser.name}
                                    onChange={e => setNewUser({...newUser, name: e.target.value})}
                                  />
                              </div>
                          </div>
                           <div>
                              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Adresse Email</label>
                              <div className="relative">
                                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
                                  <input 
                                    required
                                    type="email"
                                    className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-primary-500 focus:outline-none transition-all"
                                    placeholder="sarah.j@talentflow.ma"
                                    value={newUser.email}
                                    onChange={e => setNewUser({...newUser, email: e.target.value})}
                                  />
                              </div>
                          </div>
                           <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Allocation du rôle</label>
                                  <select 
                                    className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-3 px-4 text-sm focus:border-primary-500 focus:outline-none transition-all text-slate-400"
                                    value={newUser.role}
                                    onChange={e => setNewUser({...newUser, role: e.target.value})}
                                  >
                                      <option value="ADMIN">ADMINISTRATEUR</option>
                                      <option value="HR_MANAGER">RESPONSABLE RH</option>
                                      <option value="RECRUTEUR">RECRUTEUR</option>
                                      <option value="EMPLOYÉ">EMPLOYÉ</option>
                                  </select>
                              </div>
                              <div>
                                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Clé initiale</label>
                                  <div className="relative">
                                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
                                      <input 
                                        required
                                        type="password"
                                        className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-primary-500 focus:outline-none transition-all"
                                        value={newUser.password}
                                        onChange={e => setNewUser({...newUser, password: e.target.value})}
                                      />
                                  </div>
                              </div>
                          </div>
                      </div>

                      <div className="pt-4 flex gap-4">
                          <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-4 border border-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:bg-slate-700 transition-all"
                          >
                              Annuler
                          </button>
                          <button 
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 py-4 bg-primary-600 hover:bg-primary-550 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                          >
                              {isSubmitting ? 'Synchronisation...' : 'Confirmer l\'inscription'} <Check size={16} />
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
}

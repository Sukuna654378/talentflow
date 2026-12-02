import { useState, useEffect, useRef } from 'react';
import { Bell, CheckSquare, User, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';
import { io } from 'socket.io-client';
import { api } from '../services/api';
import { SOCKET_URL } from '../config';
import { useNavigate } from 'react-router-dom';

const socket = io(SOCKET_URL);

export function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isGlowing, setIsGlowing] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const fetchDocs = async () => {
      try {
        const [countData, listData] = await Promise.all([
            api.get('/notifications/unread-count'),
            api.get('/notifications')
        ]);
        setUnreadCount(countData.count || 0);
        setNotifications(listData);
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
  };

  useEffect(() => {
    fetchDocs();

    socket.on('new_notification', () => {
        fetchDocs(); 
        setIsGlowing(true);
        setTimeout(() => setIsGlowing(false), 3000);
    });

    const handleClickOutside = (e: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
            setIsOpen(false);
        }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      socket.off('new_notification');
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMarkAllRead = async () => {
      await api.patch('/notifications/read-all', {});
      await fetchDocs();
  };

  const handleNotificationClick = async (notif: any) => {
      if (!notif.is_read) {
          await api.patch(`/notifications/${notif.id}/read`, {});
          await fetchDocs();
      }
      setIsOpen(false);
      let route = '/dashboard';
      if (notif.event_type.toLowerCase().includes('approval')) route = '/approvals';
      else if (notif.event_type.toLowerCase().includes('document') || notif.event_type.toLowerCase().includes('hr_approval')) route = '/documents';
      else if (notif.event_type.toLowerCase().includes('candidate') || notif.event_type.toLowerCase().includes('hire')) route = '/recruitment';
      else if (notif.event_type.toLowerCase().includes('risk')) route = '/turnover';
      navigate(route);
  };

  const getIcon = (type: string) => {
      const t = type.toLowerCase();
      if (t.includes('approval')) return <CheckSquare size={16} className="text-emerald-400" />;
      if (t.includes('risk')) return <AlertTriangle size={16} className="text-amber-400" />;
      if (t.includes('document')) return <FileText size={16} className="text-blue-400" />;
      return <User size={16} className="text-indigo-400" />;
  };

  const timeAgo = (dateStr: string) => {
      const ms = Date.now() - new Date(dateStr).getTime();
      const mins = Math.floor(ms / 60000);
      if (mins < 1) return `À l'instant`;
      if (mins < 60) return `Il y a ${mins} minute${mins > 1 ? 's' : ''}`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `Il y a ${hrs} heure${hrs > 1 ? 's' : ''}`;
      return `Il y a ${Math.floor(hrs / 24)} jour${Math.floor(hrs / 24) > 1 ? 's' : ''}`;
  };

  return (
    <div className="relative group" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`
        p-2.5 bg-slate-700 border border-slate-700 rounded-2xl text-slate-400 hover:text-white transition-all
        ${isGlowing ? 'ring-2 ring-primary-500/50 bg-primary-500/10 text-primary-400' : ''}
      `}>
        <Bell size={20} />
      </button>
      
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 text-white text-[10px] font-black flex items-center justify-center rounded-lg border-2 border-[#0a0a0c] animate-in zoom-in duration-300">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}

      {isGlowing && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-400 blur-md animate-pulse rounded-lg" />
      )}

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-100 animate-in slide-in-from-top-2">
            <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-black/40">
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Notifications</h3>
                {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="text-[10px] flex items-center gap-1 font-bold text-primary-400 hover:text-primary-300 uppercase tracking-wider transition-colors">
                        <CheckCircle2 size={12} /> Tout marquer lu
                    </button>
                )}
            </div>
            
            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">Aucune notification</div>
                ) : (
                    notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => handleNotificationClick(n)}
                          className={`p-4 border-b border-slate-700 hover:bg-slate-700 cursor-pointer transition-colors flex gap-3 ${!n.is_read ? 'border-l-2 border-l-primary-500 bg-primary-500/5' : ''}`}
                        >
                            <div className="mt-1 shrink-0">{getIcon(n.event_type)}</div>
                            <div className="flex-1">
                                <p className={`text-xs leading-relaxed ${!n.is_read ? 'text-slate-200 font-bold' : 'text-slate-400'}`}>{n.message}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{timeAgo(n.createdAt)}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            <div className="p-3 border-t border-slate-700 bg-black/40 text-center">
                <button onClick={() => { setIsOpen(false); navigate('/notifications'); }} className="text-[10px] font-black text-slate-400 hover:text-white uppercase tracking-widest transition-colors w-full py-1">
                    Voir toutes les notifications
                </button>
            </div>
        </div>
      )}
    </div>
  );
}

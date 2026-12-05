import { useState, useEffect, useRef } from 'react';
import { useToast } from '../context/ToastContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

const notificationService = {
  async getMyNotifications(): Promise<AppNotification[]> {
    const response = await fetch(`${API_URL}/notifications/`, { headers: getHeaders() });
    if (!response.ok) return [];
    return response.json();
  },
  async markAllRead(): Promise<{ status: string }> {
    const response = await fetch(`${API_URL}/notifications/read-all`, { method: 'PATCH', headers: getHeaders() });
    return response.json();
  }
};

const NotificationCenter = () => {
    const { addToast } = useToast();
    const isConnected = false;
    const lastMessage = null;
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const prevUnreadCount = useRef(0);

    const fetchNotifs = async () => {
        const data = await notificationService.getMyNotifications();
        const unread = data.filter((n) => !n.is_read);
        
        // If we have more unread ones than before, show a toast
        if (unread.length > prevUnreadCount.current) {
            const newest = unread[0];
            addToast(newest.title, newest.message, 'info');
        }
        prevUnreadCount.current = unread.length;
        setNotifications(data);
    };

    useEffect(() => {
        fetchNotifs();
        // Keep polling as fallback, but less frequently
        const interval = setInterval(fetchNotifs, 60000); 
        return () => clearInterval(interval);
    }, []);


  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div style={{ position: 'relative' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="nav-link"
        style={{ position: 'relative', padding: '0.5rem' }}
        title="Notifications"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: 0, right: 0, background: '#ef4444', 
            color: 'white', borderRadius: '50%', width: '16px', height: '16px',
            fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="card animate-fade-in" style={{
          position: 'absolute', 
          top: 'calc(100% + 0.75rem)', 
          right: 0, 
          width: '320px', 
          maxHeight: '480px', 
          overflowY: 'auto', 
          zIndex: 9999, 
          padding: '0', 
          boxShadow: 'var(--shadow-xl)',
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'var(--card-bg)', zIndex: 10 }}>
            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>Notifications</h4>
            <button 
                onClick={async () => { await notificationService.markAllRead(); fetchNotifs(); }}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
            >
                Tout marquer comme lu
            </button>
          </div>
          <div style={{ padding: '0.25rem' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '1rem', opacity: 0.5 }}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                <div style={{ fontWeight: 500 }}>Aucune notification</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {notifications.map(n => (
                  <div key={n.id} style={{ 
                    padding: '1rem 1.25rem', 
                    borderBottom: '1px solid var(--border-light)',
                    background: n.is_read ? 'transparent' : 'var(--primary-ghost)',
                    transition: 'var(--transition)',
                    cursor: 'pointer'
                  }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                       {!n.is_read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', marginTop: 4, flexShrink: 0 }}></div>}
                       <div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-main)' }}>{n.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{n.message}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontWeight: 500 }}>
                          {new Date(n.created_at).toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;

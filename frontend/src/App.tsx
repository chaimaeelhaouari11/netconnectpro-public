import { useState } from 'react'
import { Routes, Route, useNavigate, useLocation, NavLink, Navigate } from 'react-router-dom'
import AIModule from './components/AIModule'
import PartnerManagement from './components/PartnerManagement'
import UserProfile from './components/UserProfile'
import UserManagement from './components/UserManagement'
import Dashboard from './components/Dashboard'
import About from './components/About'
import AIConfig from './components/AIConfig'
import NotificationCenter from './components/NotificationCenter'
import RoleManagement from './components/RoleManagement'
import MessagerieModule from './components/MessagerieModule'
import CollaborationManagement from './components/CollaborationManagement'
import ReviewsPage from './pages/ReviewsPage'
import Login from './components/Login'
import Register from './components/Register'
import { useAuth } from './context/AuthContext'
import './index.css'

function App() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.role === 'Administrateur';
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  const navItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', roles: ['Membre', 'Administrateur'] },
    { id: 'partners', path: '/partners', label: 'Annuaire', roles: ['Visiteur', 'Membre', 'Administrateur'] },
    { id: 'messages', path: '/messages', label: 'Messagerie', roles: ['Membre'] },
    { id: 'collaborations', path: '/collaborations', label: 'Collaborations', roles: ['Membre'] },
    { id: 'reviews', path: '/reviews', label: 'Avis & Évaluations', roles: ['Membre'] },
    { id: 'ai', path: '/ai', label: 'Recommandations IA', roles: ['Visiteur', 'Membre'] },
    { id: 'users', path: '/users', label: 'Utilisateurs', roles: ['Administrateur'] },
    { id: 'roles', path: '/roles', label: 'Rôles', roles: ['Administrateur'] },
    { id: 'aiconfig', path: '/aiconfig', label: 'Config IA', roles: ['Administrateur'] },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="app-nav">
        <div className="nav-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <div style={{ width: 32, height: 32, background: 'var(--primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          NetConnectPro
        </div>

        <div className="nav-links">
          {navItems.filter(item => item.roles.includes(user?.role || '')).map(item => (
            <NavLink 
              key={item.id}
              to={item.path} 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {isAdmin && <NotificationCenter />}
          
          <div style={{ position: 'relative' }}>
            <div className="avatar" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <img
                src={user?.avatar_url || (
                  user?.role === 'Visiteur' ? '/visitor_avatar.png' :
                  user?.role === 'Membre' ? '/member_avatar.png' :
                  user?.role === 'Administrateur' ? '/admin_avatar.png' :
                  `https://ui-avatars.com/api/?name=${user?.full_name || 'User'}&background=6366f1&color=fff`
                )}
                alt="User"
              />
            </div>

            {isMenuOpen && (
              <div className="card" style={{ 
                position: 'absolute', 
                top: 'calc(100% + 0.75rem)', 
                right: 0, 
                width: 240, 
                padding: '1.25rem', 
                zIndex: 9999, 
                boxShadow: 'var(--shadow-xl)',
                background: 'var(--card-bg)',
                border: '1px solid var(--border)'
              }}>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.25rem', color: 'var(--text-main)' }}>{user?.full_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>{user?.email}</div>
                <div className="badge badge-primary" style={{ marginBottom: '1.25rem', display: 'inline-block' }}>{user?.role}</div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button onClick={() => { setIsMenuOpen(false); navigate('/profile'); }} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-md)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Mon profil
                  </button>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '0.25rem 0' }} />
                  <button onClick={logout} className="btn btn-ghost btn-danger" style={{ width: '100%', justifyContent: 'flex-start', padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-md)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main style={{ flex: 1, overflowY: 'auto' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/partners" element={<PartnerManagement />} />
          <Route path="/messages" element={<MessagerieModule />} />
          <Route path="/collaborations" element={<CollaborationManagement onGoToMessaging={() => navigate('/messages')} />} />
          <Route path="/reviews" element={user?.role === 'Administrateur' ? <Navigate to="/dashboard" replace /> : <ReviewsPage />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/roles" element={<RoleManagement />} />
          <Route path="/aiconfig" element={<AIConfig />} />
          <Route path="/ai" element={<AIModule />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

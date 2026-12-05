import { useState, useEffect } from 'react';
import { userService } from '../services/api';
import type { User } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UserProfile() {
  const { updateUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const init = async () => {
        try {
            const data = await userService.getProfile();
            setUser(data);
            setFormData(data);
        } catch {
            console.error("Erreur profil");
        } finally {
            setLoading(false);
        }
    };
    init();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await userService.updateProfile(formData);
      setUser(updated);
      updateUser(updated);
      setEditing(false);
      setMessage({ type: 'success', text: 'Profil mis à jour avec succès !' });
      setTimeout(() => setMessage(null), 3000);
    } catch {
      setMessage({ type: 'error', text: 'Erreur lors de la mise à jour.' });
    }
  };

  if (loading) return <div className="loading-pulse">Chargement...</div>;

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '960px' }}>
      <h1 className="page-title">Mon Profil</h1>
      <p className="page-subtitle">Gérez vos informations personnelles</p>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem' }}>
        {/* Left: Avatar Card */}
        <div className="card" style={{ padding: '2rem', textAlign: 'center', height: 'fit-content' }}>
          <div className="avatar" style={{ width: '120px', height: '120px', margin: '0 auto 1.25rem', borderWidth: '3px' }}>
            <img
              src={user?.avatar_url || (
                user?.role === 'Visiteur' ? '/visitor_avatar.png' : 
                user?.role === 'Membre' ? '/member_avatar.png' :
                user?.role === 'Administrateur' ? '/admin_avatar.png' :
                '/avatar.png'
              )}
              alt="Avatar"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>{user?.full_name}</h2>
          <span className="badge badge-primary">{user?.role}</span>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', marginTop: '1.25rem', textAlign: 'left' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              {user?.email}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              {user?.phone || 'Non renseigné'}
            </p>
          </div>
        </div>

        {/* Right: Info Card */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>Informations Personnelles</h3>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                Modifier
              </button>
            )}
          </div>

          {message && (
            <div className={`alert alert-${message.type}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Nom complet</label>
                <input
                  type="text" name="full_name" className="form-input"
                  value={formData.full_name || ''} onChange={handleInputChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email" name="email" className="form-input"
                  value={formData.email || ''} onChange={handleInputChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <input
                  type="text" name="phone" className="form-input"
                  value={formData.phone || ''} onChange={handleInputChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Rôle</label>
                <input
                  type="text" className="form-input"
                  value={user?.role || ''} disabled
                />
              </div>
              <div className="form-group">
                <label className="form-label">Entreprise (identifiant annuaire)</label>
                <input
                  type="text" name="company_name" className="form-input"
                  placeholder="Ex: NetConnectPro"
                  value={formData.company_name || ''} onChange={handleInputChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Bio / Description</label>
                <textarea
                  name="bio" className="form-input" rows={4}
                  value={formData.bio || ''} onChange={handleInputChange}
                  disabled={!editing}
                />
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">URL de l'Avatar</label>
                <input
                  type="text" name="avatar_url" className="form-input"
                  value={formData.avatar_url || ''} onChange={handleInputChange}
                  disabled={!editing}
                />
              </div>
            </div>

            {editing && (
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
                <button type="button" onClick={() => setEditing(false)} className="btn btn-secondary">Annuler</button>
                <button type="submit" className="btn btn-primary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Enregistrer
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

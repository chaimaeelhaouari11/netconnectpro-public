import React, { useState, useEffect } from 'react';
import { userService, type User } from '../services/api';

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({ role: 'Membre' });
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = React.useCallback(async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch {
      console.error("Erreur utilisateurs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await userService.updateUser(formData.id, formData);
      } else {
        await userService.createUser(formData);
      }
      setShowModal(false);
      fetchUsers();
    } catch {
      alert('Erreur lors de l’opération');
    }
  };

  const editUser = (user: User) => {
    setFormData(user);
    setShowModal(true);
  };

  const deleteUser = async (id: number) => {
    if (window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) {
      try {
        await userService.deleteUser(id);
        fetchUsers();
      } catch {
        alert('Erreur lors de la suppression');
      }
    }
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Gestion des Utilisateurs</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>{users.length} utilisateurs enregistrés</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setFormData({ role: 'Membre' }); setShowModal(true); }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouvel Utilisateur
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-secondary)' }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Rechercher un membre par nom ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
            style={{ flex: 1, marginBottom: 0 }}
          />
          {searchTerm && (
            <button className="btn btn-ghost" onClick={() => setSearchTerm('')} style={{ padding: '0.4rem' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading-pulse">Chargement...</div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Nom Complet</th>
                <th>Email</th>
                <th>Rôle</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.filter(u => u.role === 'Membre').filter(u =>
                u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.email.toLowerCase().includes(searchTerm.toLowerCase())
              ).map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar" style={{ width: '36px', height: '36px' }}>
                        <img
                          src={u.avatar_url || (
                            u.role === 'Visiteur' ? '/visitor_avatar.png' :
                            u.role === 'Membre' ? '/member_avatar.png' :
                            u.role === 'Administrateur' ? '/admin_avatar.png' :
                            `https://ui-avatars.com/api/?name=${u.full_name || 'User'}&background=6366f1&color=fff`
                          )}
                          alt="Avatar"
                        />
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{u.full_name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td>
                    <span className="badge badge-primary">
                      Membre
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-ghost" style={{ padding: '0.4rem' }} onClick={() => editUser(u)} title="Modifier">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                    </button>
                    <button className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--danger)' }} onClick={() => u.id && deleteUser(u.id)} title="Supprimer">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {users.filter(u => u.role === 'Membre').filter(u =>
                u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.email.toLowerCase().includes(searchTerm.toLowerCase())
              ).length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    Aucun membre trouvé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '480px' }}>
            <h2 className="page-title" style={{ fontSize: '1.25rem', marginBottom: '1.5rem', marginTop: 0 }}>
              {formData.id ? 'Modifier un Membre' : 'Ajouter un Membre'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Nom complet</label>
                <input type="text" name="full_name" className="form-input" value={formData.full_name || ''} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" name="email" className="form-input" value={formData.email || ''} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">{formData.id ? 'Nouveau mot de passe (laisser vide pour conserver)' : 'Mot de passe (Provisoire)'}</label>
                <input type="password" name="password" className="form-input" onChange={handleInputChange} required={!formData.id} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{formData.id ? 'Mettre a jour' : 'Creer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

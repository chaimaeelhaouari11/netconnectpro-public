import React, { useState, useEffect } from 'react';
import { roleService, type Role } from '../services/api';

export default function RoleManagement() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<{ id?: number; name: string; description: string }>({ name: '', description: '' });
  const [searchTerm, setSearchTerm] = useState('');

  const fetchRoles = React.useCallback(async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      const data = await roleService.getAll();
      setRoles(data);
    } catch {
      console.error("Erreur rôles");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles(true);
  }, [fetchRoles]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await roleService.update(formData.id, { name: formData.name, description: formData.description });
      } else {
        await roleService.create({ name: formData.name, description: formData.description });
      }
      setShowModal(false);
      setFormData({ name: '', description: '' });
      fetchRoles();
    } catch {
      alert('Erreur lors de l\'opération');
    }
  };

  const editRole = (role: Role) => {
    setFormData({ id: role.id, name: role.name, description: role.description || '' });
    setShowModal(true);
  };

  const deleteRole = async (id: number) => {
    if (window.confirm('Voulez-vous vraiment supprimer ce rôle ?')) {
      try {
        await roleService.delete(id);
        fetchRoles();
      } catch {
        alert('Erreur lors de la suppression');
      }
    }
  };

  const filteredRoles = roles.filter(r =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.description && r.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Gestion des Rôles</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>{roles.length} rôles enregistrés</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setFormData({ name: '', description: '' }); setShowModal(true); }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nouveau Rôle
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-secondary)' }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Rechercher un rôle..."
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
                <th>Nom du Rôle</th>
                <th>Description</th>
                <th>Date de création</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoles.map((role) => (
                <tr key={role.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="initials-block" style={{ width: '36px', height: '36px', fontSize: '0.85rem', borderRadius: '50%', background: 'var(--primary)' }}>
                        {role.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{role.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{role.description || '-'}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{new Date(role.created_at).toLocaleDateString('fr-FR')}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-ghost" style={{ padding: '0.4rem' }} onClick={() => editRole(role)} title="Modifier">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                    </button>
                    <button className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--danger)' }} onClick={() => deleteRole(role.id)} title="Supprimer">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRoles.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    Aucun rôle trouvé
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
              {formData.id ? 'Modifier un Rôle' : 'Ajouter un Rôle'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Nom du rôle *</label>
                <input type="text" name="name" className="form-input" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea name="description" className="form-input" value={formData.description} onChange={handleInputChange} rows={3} style={{ resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{formData.id ? 'Mettre à jour' : 'Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

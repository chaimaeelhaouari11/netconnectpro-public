import React, { useState, useEffect } from 'react';
import { reviewService, partnerService, type Partner } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Star, Edit2, Trash2, MessageSquare, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface MyReview {
  id: number;
  partner_id: number;
  partner_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

const ReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ rating: 5, comment: '' });
  
  // Create state
  const [partners, setPartners] = useState<Partner[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({ partner_id: '', rating: 5, comment: '' });
  
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reviewsData, partnersData] = await Promise.all([
        reviewService.getMyReviews(),
        partnerService.getAll()
      ]);
      setReviews(reviewsData);
      setPartners(partnersData);
    } catch (err) {
      addToast("Erreur", "Impossible de charger les données.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.partner_id || !createForm.comment.trim()) return;
    try {
      const added = await reviewService.createReview(Number(createForm.partner_id), createForm.rating, createForm.comment);
      // We need to fetch the reviews again to get the joined partner_name, or we can just find it locally
      const partner = partners.find(p => p.id === Number(createForm.partner_id));
      const newReview: MyReview = {
        ...added,
        partner_name: partner?.denomination || 'Inconnu'
      };
      setReviews([newReview, ...reviews]);
      setShowCreateForm(false);
      setCreateForm({ partner_id: '', rating: 5, comment: '' });
      addToast("Succès", "Votre avis a été publié.", "success");
    } catch (err) {
      addToast("Erreur", "Impossible de publier l'avis.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet avis ?")) return;
    try {
      await reviewService.deleteReview(id);
      setReviews(reviews.filter(r => r.id !== id));
      addToast("Succès", "Avis supprimé.", "success");
    } catch (err) {
      addToast("Erreur", "Impossible de supprimer l'avis.", "error");
    }
  };

  const handleEdit = (r: MyReview) => {
    setEditingId(r.id);
    setEditForm({ rating: r.rating, comment: r.comment });
  };

  const handleUpdate = async (id: number) => {
    try {
      await reviewService.updateReview(id, editForm.rating, editForm.comment);
      setReviews(reviews.map(r => r.id === id ? { ...r, rating: editForm.rating, comment: editForm.comment } : r));
      setEditingId(null);
      addToast("Succès", "Avis mis à jour.", "success");
    } catch (err) {
      addToast("Erreur", "Impossible de mettre à jour l'avis.", "error");
    }
  };

  if (loading) {
    return <div className="container animate-fade-in" style={{ padding: '3rem', textAlign: 'center' }}>Chargement de vos avis...</div>;
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>Mes Avis & Évaluations</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>Gérez les avis que vous avez laissés sur les partenaires.</p>
        </div>
        <button onClick={() => setShowCreateForm(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MessageSquare size={18} /> Nouveau
        </button>
      </div>

      {showCreateForm && (
        <div className="modal-backdrop" onClick={() => setShowCreateForm(false)}>
          <div className="modal-content animate-fade-in" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px', width: '100%', padding: '2rem' }}>
            <h2 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem', fontWeight: 800 }}>Ajouter un avis</h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 600 }}>Partenaire</label>
                <select 
                  className="form-input" 
                  value={createForm.partner_id} 
                  onChange={e => setCreateForm({ ...createForm, partner_id: e.target.value })}
                  required
                >
                  <option value="">Sélectionnez un partenaire</option>
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>{p.denomination}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 600 }}>Note (1 à 5)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star 
                      key={star} 
                      onClick={() => setCreateForm({ ...createForm, rating: star })}
                      fill={star <= createForm.rating ? '#f59e0b' : 'none'}
                      color={star <= createForm.rating ? '#f59e0b' : 'var(--border)'}
                      style={{ cursor: 'pointer' }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 600 }}>Commentaire</label>
                <textarea 
                  value={createForm.comment} 
                  onChange={e => setCreateForm({ ...createForm, comment: e.target.value })}
                  required 
                  rows={4} 
                  className="form-input"
                  style={{ resize: 'none' }}
                  placeholder="Partagez votre expérience..."
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowCreateForm(false)} className="btn btn-ghost">Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={!createForm.partner_id || !createForm.comment.trim()}>Publier</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))' }}>
        {reviews.length === 0 ? (
          <div style={{ padding: '4rem 2rem', background: 'var(--card-bg)', borderRadius: '1.25rem', border: '1px dashed var(--border)', textAlign: 'center', gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-ghost)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <MessageSquare size={32} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>Aucun avis pour le moment</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '400px' }}>Vous n'avez laissé aucun avis pour le moment.</p>
          </div>
        ) : (
          reviews.map(r => (
            <div key={r.id} style={{ background: 'var(--card-bg)', borderRadius: '1.25rem', border: '1px solid var(--border)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
              
              {editingId === r.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ fontWeight: 800 }}>{r.partner_name}</div>
                  <div>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                          key={star} 
                          onClick={() => setEditForm({ ...editForm, rating: star })}
                          fill={star <= editForm.rating ? '#f59e0b' : 'none'}
                          color={star <= editForm.rating ? '#f59e0b' : 'var(--border)'}
                          style={{ cursor: 'pointer' }}
                        />
                      ))}
                    </div>
                  </div>
                  <textarea 
                    value={editForm.comment} 
                    onChange={e => setEditForm({ ...editForm, comment: e.target.value })}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--background)', outline: 'none', resize: 'none' }}
                    rows={3}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button onClick={() => setEditingId(null)} className="btn btn-ghost" style={{ padding: '0.5rem 1rem' }}>Annuler</button>
                    <button onClick={() => handleUpdate(r.id)} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }} disabled={!editForm.comment.trim()}>Enregistrer</button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>{r.partner_name}</h3>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star key={star} size={16} fill={star <= r.rating ? '#f59e0b' : 'none'} color={star <= r.rating ? '#f59e0b' : 'var(--border)'} />
                      ))}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 1.5rem 0', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>"{r.comment}"</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(r.created_at).toLocaleDateString('fr-FR')}</span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleEdit(r)} className="btn btn-ghost" style={{ padding: '0.5rem', color: 'var(--primary)' }} title="Modifier">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(r.id)} className="btn btn-ghost" style={{ padding: '0.5rem', color: 'var(--danger)' }} title="Supprimer">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewsPage;

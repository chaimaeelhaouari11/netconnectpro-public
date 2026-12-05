import React, { useState, useEffect } from 'react';
import { type Partner, reviewService, type Review } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface ReviewData {
  avg: number;
  count: number;
  items: Review[];
}

interface Props {
  partner: Partner;
  onClose: () => void;
}

const PartnerDetailsModal: React.FC<Props> = ({ partner, onClose }) => {
  const { addToast } = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrateur';
  const [reviews, setReviews] = useState<ReviewData>({ avg: 0, count: 0, items: [] });
  const [loading, setLoading] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner.id || !newReview.comment.trim()) return;
    try {
      const added = await reviewService.createReview(partner.id, newReview.rating, newReview.comment);
      setReviews(prev => {
        const items = [...prev.items, added];
        const count = items.length;
        const avg = Number((items.reduce((acc, r) => acc + r.rating, 0) / count).toFixed(1));
        return { items, count, avg };
      });
      setNewReview({ rating: 5, comment: '' });
      addToast("Succès", "Votre avis a été publié.", "success");
    } catch (err) {
      addToast("Erreur", "Impossible de publier l'avis.", "error");
    }
  };

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFillColor(30, 27, 75);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.text(partner.denomination, 15, 25);
      
      const data = [
        ['ICE', partner.ice || '-'],
        ['IF', partner.if_number || '-'],
        ['RC', partner.rc || '-'],
        ['Ville', partner.ville || '-'],
        ['Activité', partner.activite || '-'],
        ['Capital', partner.capital || '-'],
        ['Téléphone', partner.tel || '-'],
        ['Email', partner.mail || '-'],
        ['Adresse', partner.adresse || '-']
      ];

      autoTable(doc, {
        startY: 50,
        body: data,
        theme: 'grid',
        headStyles: { fillColor: [30, 27, 75] }
      });

      doc.save(`Fiche_${partner.denomination}.pdf`);
      addToast('Succès', 'PDF généré avec succès', 'success');
    } catch (err) {
      addToast('Erreur', 'Échec de la génération PDF', 'error');
    }
  };

  useEffect(() => {
    if (partner.id) {
      reviewService.getPartnerReviews(partner.id).then(data => {
        setReviews({
          items: data.items || [],
          count: data.count || 0,
          avg: data.avg || 0
        });
      }).catch(err => {
        console.error("Error fetching reviews:", err);
        setReviews({ items: [], count: 0, avg: 0 });
      }).finally(() => setLoading(false));

      fetch(`${API_URL}/ai/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ question: `Analyse courte pour ${partner.denomination}`, context: `Secteur: ${partner.activite}` })
      })
        .then(r => r.json())
        .then(data => setAiAnalysis(data.answer || 'Pas d\'analyse disponible.'))
        .catch(err => {
          console.error("AI assistant error:", err);
          setAiAnalysis('Impossible de générer l\'analyse pour le moment.');
        })
        .finally(() => setAiLoading(false));
    }
  }, [partner.id]);

  return (
    <div className="modal-backdrop">
      <div className="modal-content animate-fade-in" style={{ maxWidth: '800px', width: '90%', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ margin: 0, color: 'var(--primary)' }}>{partner.denomination}</h2>
          <button className="btn btn-ghost" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div>
            <h4 style={{ borderBottom: '2px solid var(--border)', paddingBottom: '0.5rem' }}>Informations</h4>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <InfoRow label="ICE" value={partner.ice} />
              <InfoRow label="IF" value={partner.if_number} />
              <InfoRow label="RC" value={partner.rc} />
              <InfoRow label="Ville" value={partner.ville} />
              <InfoRow label="Secteur" value={partner.activite} />
              <InfoRow label="Capital" value={partner.capital} />
            </div>
          </div>

          <div>
            <h4 style={{ borderBottom: '2px solid var(--border)', paddingBottom: '0.5rem' }}>Contact</h4>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <InfoRow label="Tel" value={partner.tel} />
              <InfoRow label="Email" value={partner.mail} />
              <InfoRow label="Site" value={partner.site_web} />
              <InfoRow label="Adresse" value={partner.adresse} />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: '8px' }}>
          <h4 style={{ margin: '0 0 1rem 0', color: 'var(--primary)' }}>Analyse Stratégique</h4>
          {aiLoading ? <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Analyse en cours...</p> : <p style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>{aiAnalysis || 'Pas d\'analyse disponible.'}</p>}
        </div>

        {!isAdmin && (
          <div style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <h4 style={{ margin: 0, fontSize: '1.2rem' }}>Avis & Évaluations</h4>
              {!loading && reviews.count > 0 && (
                <span style={{ background: '#f59e0b', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '20px', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  ★ {reviews.avg} <span style={{ opacity: 0.8, fontSize: '0.75rem' }}>({reviews.count})</span>
                </span>
              )}
            </div>
            
            {loading ? (
              <div className="animate-pulse" style={{ padding: '1rem', background: 'var(--background)', borderRadius: '8px' }}>Chargement des avis...</div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem', maxHeight: '200px', overflowY: 'auto', paddingRight: '0.5rem', marginBottom: '1.5rem' }}>
                {reviews.items.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>Aucun avis pour l'instant. Soyez le premier à évaluer ce partenaire !</p>
                ) : (
                  reviews.items.map(r => (
                    <div key={r.id} style={{ padding: '1rem', background: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.reviewer_name}</span>
                        <span style={{ color: '#f59e0b', fontWeight: 800 }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{r.comment}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--background)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--border)' }}>
              <h5 style={{ margin: 0, fontSize: '1rem' }}>Laisser un avis</h5>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 600 }}>Note (1 à 5)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button type="button" key={star} onClick={() => setNewReview({ ...newReview, rating: star })} style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: star <= newReview.rating ? '#f59e0b' : 'var(--border)' }}>
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 600 }}>Commentaire</label>
                <textarea value={newReview.comment} onChange={e => setNewReview({ ...newReview, comment: e.target.value })} required rows={3} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--card-bg)', outline: 'none', resize: 'none' }} placeholder="Partagez votre expérience avec ce partenaire..."></textarea>
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={!newReview.comment.trim()}>
                Publier l'avis
              </button>
            </form>
          </div>
        )}

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={onClose}>Fermer</button>
          <button className="btn btn-primary" onClick={handleDownloadPDF}>Télécharger PDF</button>
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string, value?: any }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
    <span style={{ color: 'var(--text-muted)' }}>{label} :</span>
    <span style={{ fontWeight: 600 }}>{value || '—'}</span>
  </div>
);

export default PartnerDetailsModal;

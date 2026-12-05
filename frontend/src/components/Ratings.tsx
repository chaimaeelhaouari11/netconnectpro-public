import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface Review {
  id: number;
  partnerId: number;
  partnerName: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
  type: 'received' | 'given';
}

interface PartnerRating {
  partnerId: number;
  partnerName: string;
  averageRating: number;
  totalReviews: number;
  myRating?: number;
}

export default function Ratings() {
  useAuth();
  const [activeTab, setActiveTab] = useState<'partners' | 'my-reviews' | 'received'>('partners');
  const [selectedPartner, setSelectedPartner] = useState<number | null>(null);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');

  const partners: PartnerRating[] = [
    { partnerId: 1, partnerName: 'TechMaroc SA', averageRating: 4.5, totalReviews: 12, myRating: 4 },
    { partnerId: 2, partnerName: 'Digital Solutions', averageRating: 4.8, totalReviews: 8 },
    { partnerId: 3, partnerName: 'Cloud Services Pro', averageRating: 4.2, totalReviews: 15, myRating: 5 },
    { partnerId: 4, partnerName: 'Data Intelligence', averageRating: 4.6, totalReviews: 6 },
    { partnerId: 5, partnerName: 'CyberSec Maroc', averageRating: 4.9, totalReviews: 20 },
  ];

  const reviews: Review[] = [
    { id: 1, partnerId: 1, partnerName: 'TechMaroc SA', reviewerName: 'Vous', rating: 4, comment: 'Excellent partenaire, très professionnel et réactif.', date: '2025-01-10', type: 'given' },
    { id: 2, partnerId: 3, partnerName: 'Cloud Services Pro', reviewerName: 'Vous', rating: 5, comment: 'Service impeccable, je recommande vivement !', date: '2024-12-15', type: 'given' },
    { id: 3, partnerId: 1, partnerName: 'TechMaroc SA', reviewerName: 'Digital Solutions', rating: 5, comment: 'Collaboration fructueuse, à renouveler.', date: '2025-01-08', type: 'received' },
    { id: 4, partnerId: 1, partnerName: 'TechMaroc SA', reviewerName: 'Cloud Services Pro', rating: 4, comment: 'Bon niveau d\'expertise, délais respectés.', date: '2024-12-20', type: 'received' },
  ];

  const submitRating = () => {
    if (!selectedPartner || newRating === 0) return;
    alert(`Évaluation soumise : ${newRating}/5 pour ${partners.find(p => p.partnerId === selectedPartner)?.partnerName}`);
    setSelectedPartner(null);
    setNewRating(0);
    setNewComment('');
  };


  return (
    <div className="container animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Évaluations & Avis</h1>
        <p className="page-subtitle">Évaluez vos partenaires et consultez les avis reçus</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
        {[
          { id: 'partners', label: 'Partenaires à évaluer' },
          { id: 'my-reviews', label: 'Mes évaluations' },
          { id: 'received', label: 'Avis reçus' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'partners' | 'my-reviews' | 'received')}
            style={{
              padding: '0.75rem 1.25rem',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Partners to Rate */}
      {activeTab === 'partners' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {partners.map((partner) => (
            <div key={partner.partnerId} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{partner.partnerName}</h3>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{partner.averageRating}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{partner.totalReviews} avis</div>
                </div>
              </div>
              
              <StarRating rating={Math.round(partner.averageRating)} />
              
              {partner.myRating ? (
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--success-light)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  <span style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600 }}>Vous avez évalué : {partner.myRating}/5</span>
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  style={{ marginTop: '1rem', width: '100%' }}
                  onClick={() => setSelectedPartner(partner.partnerId)}
                >
                  Évaluer ce partenaire
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* My Reviews */}
      {activeTab === 'my-reviews' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reviews.filter(r => r.type === 'given').map((review) => (
            <div key={review.id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{review.partnerName}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{review.date}</span>
              </div>
              <StarRating rating={review.rating} />
              <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{review.comment}</p>
            </div>
          ))}
        </div>
      )}

      {/* Received Reviews */}
      {activeTab === 'received' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reviews.filter(r => r.type === 'received').map((review) => (
            <div key={review.id} className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{review.reviewerName}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{review.date}</span>
                </div>
                <StarRating rating={review.rating} />
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{review.comment}</p>
            </div>
          ))}
        </div>
      )}

      {/* Rating Modal */}
      {selectedPartner && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '480px', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>
              Évaluer {partners.find(p => p.partnerId === selectedPartner)?.partnerName}
            </h3>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Votre note
              </label>
              <StarRating rating={newRating} interactive onRate={setNewRating} />
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Votre commentaire
              </label>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Partagez votre expérience avec ce partenaire..."
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  minHeight: '100px',
                  fontSize: '0.9rem',
                  resize: 'vertical',
                }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedPartner(null)} style={{ flex: 1 }}>
                Annuler
              </button>
              <button className="btn btn-primary" onClick={submitRating} style={{ flex: 1 }} disabled={newRating === 0}>
                Soumettre
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const StarRating = ({ rating, interactive = false, onRate }: { rating: number; interactive?: boolean; onRate?: (r: number) => void }) => (
  <div style={{ display: 'flex', gap: '0.25rem' }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <svg
        key={star}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={star <= rating ? '#f59e0b' : 'none'}
        stroke={star <= rating ? '#f59e0b' : '#cbd5e1'}
        strokeWidth="2"
        style={{ cursor: interactive ? 'pointer' : 'default' }}
        onClick={() => interactive && onRate?.(star)}
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ))}
  </div>
);

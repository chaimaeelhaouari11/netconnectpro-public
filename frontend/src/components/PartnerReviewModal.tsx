import React, { useState } from 'react';
import { reviewService } from '../services/api';

interface PartnerReviewModalProps {
  partnerId: number;
  partnerName: string;
  onClose: () => void;
  onReviewSubmitted?: () => void;
}

const PartnerReviewModal: React.FC<PartnerReviewModalProps> = ({ partnerId, partnerName, onClose, onReviewSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await reviewService.createReview(partnerId, rating, comment);
      alert("Merci pour votre avis !");
      if (onReviewSubmitted) onReviewSubmitted();
      onClose();
    } catch {
      alert("Erreur lors de la soumission de l'avis");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
    }}>
      <div className="card animate-scale-up" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Noter {partnerName}</h2>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  style={{ 
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '2rem', color: star <= rating ? '#f59e0b' : '#e2e8f0',
                    transition: 'transform 0.1s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  ★
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.9rem', color: '#64748b' }}>{rating} sur 5 étoiles</span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Votre commentaire</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Qu'avez-vous pensé de votre collaboration ?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="button" onClick={onClose} className="btn" style={{ flex: 1 }}>Annuler</button>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ flex: 1 }}>
              {loading ? 'Envoi...' : 'Publier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PartnerReviewModal;

import { type Partner, collaborationService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useState } from 'react';

interface PartnerCardProps {
  partner: Partner;
  onSeeDetails: (partner: Partner) => void;
  onEdit: (partner: Partner) => void;
  onDelete: (id: number) => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export default function PartnerCard({ partner, onSeeDetails, onEdit, onDelete, isFavorite, onToggleFavorite }: PartnerCardProps) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'Administrateur';
  const isVisitor = user?.role === 'Visiteur';
  const [requesting, setRequesting] = useState(false);

  const sendCollaborationRequest = async () => {
    if (!partner.id) return;
    setRequesting(true);
    try {
      await collaborationService.sendRequest(partner.id, `Bonjour, je souhaite collaborer avec ${partner.denomination}.`);
      addToast("Demande envoyée", `Votre demande de collaboration a été envoyée à ${partner.denomination}.`, "success");
    } catch (err) {
      addToast("Erreur", "Impossible d'envoyer la demande. Une demande est peut-être déjà en cours.", "error");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="card card-hover animate-fade-in" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="initials-block">
            {partner.denomination.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {partner.denomination}
            </h3>
            <span className="badge badge-primary" style={{ marginTop: '0.25rem', display: 'inline-block' }}>
              {partner.activite}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.25rem' }}>
          {!isVisitor && onToggleFavorite && (
            <button 
              onClick={onToggleFavorite} 
              className="btn btn-ghost" 
              style={{ padding: '0.4rem', color: isFavorite ? 'var(--primary)' : 'var(--text-muted)' }} 
              title={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          )}
          <button onClick={() => onSeeDetails(partner)} className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--primary)' }} title="Voir le dossier">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          {!isVisitor && !isAdmin && (
            <button 
              onClick={sendCollaborationRequest} 
              disabled={requesting}
              className="btn btn-ghost" 
              style={{ padding: '0.4rem', color: '#10b981' }} 
              title="Envoyer une demande de collaboration"
            >
              {requesting ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
              )}
            </button>
          )}
          {isAdmin && (
            <>
              <button onClick={() => onEdit(partner)} className="btn btn-ghost" style={{ padding: '0.4rem' }} title="Modifier">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
              </button>
              <button onClick={() => partner.id && onDelete(partner.id)} className="btn btn-ghost btn-danger" style={{ padding: '0.4rem' }} title="Supprimer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              </button>
            </>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem', fontSize: '0.8rem' }}>
        <div style={{ color: 'var(--text-muted)' }}>ICE: <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{partner.ice || '-'}</span></div>
        <div style={{ color: 'var(--text-muted)' }}>RC: <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{partner.rc || '-'}</span></div>
        <div style={{ color: 'var(--text-muted)' }}>IF: <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{partner.if_number || '-'}</span></div>
        <div style={{ color: 'var(--text-muted)' }}>STATUT: <span className="badge badge-success" style={{ fontSize: '0.6rem' }}>{partner.statut || 'ACTIF'}</span></div>
      </div>

      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', flex: 1 }}>
        {partner.adresse || 'Aucune adresse renseignée.'}
      </p>

      <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          {partner.tel || 'Non renseigné'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          {partner.mail || 'Non renseigné'}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
           <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)' }}>
             {partner.capital || 'Capital N.R.'}
           </span>
           <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
             {partner.ville || 'Maroc'}
           </span>
        </div>
      </div>
    </div>
  );
}

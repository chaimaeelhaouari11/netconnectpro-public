import React, { useState, useEffect } from 'react';
import { partnerService, type Partner } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface CollabRequest {
  id: number;
  partner_id: number;
  partner_name: string;
  partner_activite: string;
  partner_ville: string;
  message: string;
  status: 'pending' | 'negotiating' | 'active' | 'finished' | 'refused' | 'accepted';
  created_at: string;
  sender_name?: string;
  sender_email?: string;
}

interface StatusStyle {
  label: string;
  color: string;
  bg: string;
}

const statusConfig: Record<string, StatusStyle> = {
  pending:     { label: 'En attente',     color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  negotiating: { label: 'En négociation', color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
  active:      { label: 'Partenariat Actif', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  finished:    { label: 'Terminé',       color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
  refused:     { label: 'Refusée',        color: '#ef4444', bg: 'rgba(239,68,68,0.1)'  },
  accepted:    { label: 'Acceptée',       color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
};

interface Props {
  onGoToMessaging: (partnerName: string) => void;
}

const CollaborationManagement: React.FC<Props> = ({ onGoToMessaging }) => {
  const { user } = useAuth();
  const [mainTab, setMainTab]     = useState<'sent' | 'received'>('sent');
  const [sent, setSent]         = useState<CollabRequest[]>([]);
  const [received, setReceived] = useState<CollabRequest[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<number | ''>('');
  const [message, setMessage]                 = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  };

  const fetchAll = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Timeout de 5 secondes
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      
      const [sentRes, recRes] = await Promise.all([
        fetch(`${API_URL}/collaborations/mine`, { headers: getHeaders(), signal: controller.signal }),
        fetch(`${API_URL}/collaborations/received`, { headers: getHeaders(), signal: controller.signal }),
      ]);
      
      clearTimeout(timeout);
      
      if (!sentRes.ok || !recRes.ok) {
        throw new Error(`Erreur API: ${sentRes.status}`);
      }
      
      setSent(await sentRes.json());
      setReceived(await recRes.json());
    } catch (e: any) {
      console.error(e);
      if (e.name === 'AbortError') {
        setError("Le serveur met trop de temps à répondre. Vérifiez que le backend est lancé.");
      } else {
        setError(`Erreur: ${e.message}`);
      }
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchAll();
    partnerService.getAll().then(setPartners).catch(console.error);
  }, [fetchAll]);

  const sendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner) return;
    try {
      const res = await fetch(`${API_URL}/collaborations/`, {
        method: 'POST', headers: getHeaders(),
        body: JSON.stringify({ partner_id: selectedPartner, message }),
      });
      if (!res.ok) throw new Error("Erreur");
      setShowModal(false); setSelectedPartner(''); setMessage('');
      fetchAll();
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch(`${API_URL}/collaborations/${id}`, {
        method: 'PATCH', headers: getHeaders(), body: JSON.stringify({ status }),
      });
      fetchAll();
    } catch (e) { console.error(e); }
  };

  const RequestCard: React.FC<{ req: CollabRequest; isReceived?: boolean }> = ({ req, isReceived }) => {
    const cfg = statusConfig[req.status] || statusConfig.pending;
    return (
      <div className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <div style={{ width: '48px', height: '48px', minWidth: '48px', background: isReceived ? 'linear-gradient(135deg, #f59e0b, #f97316)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.2rem' }}>
          {isReceived ? (req.sender_name?.charAt(0).toUpperCase() || '?') : req.partner_name.charAt(0).toUpperCase()}
        </div>

        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '1.05rem' }}>
            {isReceived ? req.sender_name : req.partner_name}
          </div>
          <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
            {isReceived ? req.sender_email : `${req.partner_activite} — ${req.partner_ville}`}
          </div>
          {req.message && <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.3rem', fontStyle: 'italic' }}>"{req.message}"</div>}
        </div>

        <span style={{ padding: '0.35rem 1rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, background: cfg.bg, color: cfg.color }}>
          {cfg.label}
        </span>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {isReceived && req.status === 'pending' && (
            <>
              <button onClick={() => updateStatus(req.id, 'negotiating')} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>Accepter</button>
              <button onClick={() => updateStatus(req.id, 'refused')} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>Refuser</button>
            </>
          )}
          
          {req.status === 'negotiating' && (
            <button onClick={() => updateStatus(req.id, 'active')} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: '#10b981' }}>Activer le Partenariat</button>
          )}

          {req.status === 'active' && (
            <button onClick={() => updateStatus(req.id, 'finished')} className="btn btn-ghost" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>Terminer</button>
          )}

          {(req.status === 'negotiating' || req.status === 'active') && (
            <button onClick={() => onGoToMessaging(isReceived ? (req.sender_name || '') : req.partner_name)} className="btn btn-ghost" style={{ padding: '0.4rem' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="container animate-fade-in">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Mes Partenariats</h1>
          <p className="page-subtitle">Suivi du cycle de vie de vos collaborations.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">Nouvelle demande</button>
      </header>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid #e2e8f0' }}>
          <button onClick={() => setMainTab('sent')} style={{ padding: '1rem', border: 'none', background: 'none', fontWeight: 700, color: mainTab === 'sent' ? '#6366f1' : '#94a3b8', borderBottom: mainTab === 'sent' ? '2px solid #6366f1' : 'none', cursor: 'pointer' }}>Envoyées ({sent.length})</button>
          <button onClick={() => setMainTab('received')} style={{ padding: '1rem', border: 'none', background: 'none', fontWeight: 700, color: mainTab === 'received' ? '#f59e0b' : '#94a3b8', borderBottom: mainTab === 'received' ? '2px solid #f59e0b' : 'none', cursor: 'pointer' }}>Reçues ({received.length})</button>
      </div>

      {loading && (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          Chargement des collaborations...
        </div>
      )}

      {error && (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#ef4444', background: '#fef2f2', borderRadius: '8px' }}>
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {mainTab === 'sent' ? (
            sent.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                Aucune demande envoyée.
                <br />
                <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Envoyer une demande
                </button>
              </div>
            ) : (
              sent.map(r => <RequestCard key={r.id} req={r} />)
            )
          ) : (
            received.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                Aucune demande reçue.
              </div>
            ) : (
              received.map(r => <RequestCard key={r.id} req={r} isReceived />)
            )
          )}
        </>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
             <h2>Nouvelle demande</h2>
             <select className="form-input" style={{ marginBottom: '1rem' }} value={selectedPartner} onChange={e => setSelectedPartner(Number(e.target.value))}>
                <option value="">Choisir un partenaire</option>
                {partners.map(p => <option key={p.id} value={p.id}>{p.denomination}</option>)}
             </select>
             <textarea className="form-input" style={{ marginBottom: '1rem' }} placeholder="Message..." value={message} onChange={e => setMessage(e.target.value)} />
             <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-primary" onClick={sendRequest}>Envoyer</button>
                <button className="btn" onClick={() => setShowModal(false)}>Annuler</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollaborationManagement;

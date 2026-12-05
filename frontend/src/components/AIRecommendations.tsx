import React, { useState, useEffect } from 'react';
import { aiService, partnerService, type Partner, type Recommendation } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './AIRecommendations.css';

interface AIRecommendationsProps {
  limit?: number;
}

const AIRecommendations: React.FC<AIRecommendationsProps> = ({ limit }) => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const isVisitor = user?.role === 'Visiteur';

  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [allPartners, setAllPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const data = await partnerService.getAll();
        setAllPartners(data);
      } catch {
        console.error("Erreur data fetching");
      }
    };
    fetchAll();
  }, []);

  const generateRecommendations = async () => {
    if (isVisitor && recommendations.length > 0) {
        addToast("Action Limitée", "En tant que visiteur, vous ne pouvez générer qu'une seule analyse de démonstration.", "warning");
        return;
    }
    
    setLoading(true);
    try {
      const results = await aiService.getRecommendations(query || "Suggère des partenaires stratégique basés sur le secteur technologique et industriel au Maroc");
      
      if (limit) {
          setRecommendations(results.slice(0, limit));
      } else {
          setRecommendations(results);
      }
      addToast("Analyse Terminée", "L'IA a identifié les meilleures synergies pour votre profil.", "success");
    } catch {
      addToast("Serveur IA", "L'agent Mistral est momentanément indisponible.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-rec-container animate-fade-in">

      <div className="glass-card ai-search-bar">
        <div className="ai-search-input-wrapper">
           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
           <input 
              type="text" 
              className="ai-search-input" 
              placeholder={isVisitor ? "Mode démo : 'Conseil informatique'..." : "Quel type de coopération cherchez-vous aujourd'hui ?"} 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && generateRecommendations()}
           />
        </div>
        <button 
          onClick={generateRecommendations} 
          disabled={loading}
          className="btn btn-primary" 
          style={{ padding: '0.85rem 2.5rem' }}
        >
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="loading-pulse" style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
              <span>Analyse...</span>
            </div>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
              Générer
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="ai-loading-container">
            <div className="ai-spinner-box">
               <div className="ai-spinner-track"></div>
               <div className="ai-spinner-active"></div>
               <div className="ai-spinner-core"></div>
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>L'IA parcourt l'annuaire</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Matching de {allPartners.length} entreprises en cours...</p>
        </div>
      ) : recommendations.length > 0 ? (
        <div>
            <div className="ai-results-header">
               <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Top Recommandations pour vous</h3>
               <span className="badge" style={{ background: 'var(--success-ghost)', color: 'var(--success)', fontWeight: 800 }}>Mise à jour à l'instant</span>
            </div>

            <div className="ai-grid">
            {recommendations.map((p) => (
                <div key={p.id} className="animate-fade-in" style={{ position: 'relative' }}>
                   <div className="ai-match-badge">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--warning)" stroke="var(--warning)"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      {p.score}% Match
                   </div>
                   
                   <div className="ai-card">
                      <div className="ai-card-content">
                         <div className="ai-card-header" style={{ display: 'flex', gap: '1.25rem', marginBottom: '1.5rem' }}>
                            <div className="ai-avatar">
                               {p.denomination.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ flex: 1 }}>
                               <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>{p.denomination}</h4>
                               <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{p.ville}</span>
                               <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                  <span className="badge" style={{ background: 'var(--primary-ghost)', color: 'var(--primary)', padding: '0.2rem 0.6rem', fontSize: '0.7rem' }}>{p.activite}</span>
                               </div>
                            </div>
                         </div>
                         
                         <div className="ai-reason-box">
                            "{p.reason}"
                         </div>
                      </div>
                      
                      <div className="ai-card-footer">
                         {!isVisitor ? (
                            <>
                               <button 
                                  onClick={() => addToast("Sauvegardé", "Analysé ajoutée à votre historique.", "success")}
                                  className="btn btn-ghost" style={{ padding: '0.5rem', borderRadius: '10px' }}
                               >
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                               </button>
                               <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }} onClick={() => alert(`Contacter ${p.denomination}`)}>Contacter</button>
                                </div>
                            </>
                         ) : (
                            <button 
                               onClick={logout}
                               className="btn btn-primary" style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
                            >
                               Débloquer les fonctions de contact
                            </button>
                         )}
                      </div>
                   </div>
                </div>
            ))}
            </div>

            {isVisitor && (
               <div className="glass-card animate-fade-in" style={{ 
                  marginTop: '4rem', padding: '3rem', textAlign: 'center',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(236, 72, 153, 0.05))',
                  border: '1.5px dashed var(--primary-light)'
               }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔒</div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 850, marginBottom: '0.75rem' }}>Accédez à {allPartners.length - 3} autres opportunités</h3>
                  <p style={{ maxWidth: '500px', margin: '0 auto 2rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                     L'Agent IA a limité les résultats pour votre session visiteur. Rejoignez NetConnectPro pour bénéficier de l'analyse complète de l'ensemble de l'écosystème.
                  </p>
                  <button onClick={logout} className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1rem' }}>
                     Rejoindre la plateforme
                  </button>
               </div>
            )}
        </div>
      ) : (
        <div className="ai-empty-state">
            <div className="ai-empty-icon">
               <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 850, marginBottom: '0.75rem' }}>Prêt pour une Recherche Intelligente ?</h2>
            <p style={{ maxWidth: '400px', margin: '0 auto 2rem', color: 'var(--text-muted)' }}>
               Cliquez sur le bouton "Générer" ci-dessus pour lancer le moteur Mistral IA et identifier vos prochains partenaires.
            </p>
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;


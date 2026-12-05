import React, { useState } from 'react';
import AIRecommendations from './AIRecommendations';
import StrategicAssistant from './StrategicAssistant';
import PartnerComparison from './PartnerComparison';
import { useAuth } from '../context/AuthContext';
import './AIModule.css';

type AITab = 'recommendations' | 'assistant' | 'comparison';

const AIModule: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<AITab>('recommendations');
  const [showVisitorModal, setShowVisitorModal] = useState(false);

  const isVisitor = user?.role === 'Visiteur';

  const handleTabChange = (tab: AITab) => {
    if (isVisitor && tab !== 'recommendations') {
      setShowVisitorModal(true);
      return;
    }
    setActiveTab(tab);
  };

  return (
    <div className="ai-module-container animate-fade-in">
      <header className="ai-header">
        <h1 className="ai-title">Intelligence Artificielle</h1>
        <p className="ai-subtitle">
          {isVisitor 
            ? "Exploitez la puissance de l'IA pour propulser votre entreprise vers de nouveaux sommets." 
            : "Optimisez vos collaborations stratégiques grâce à nos outils d'analyse prédictive."}
        </p>
      </header>

      <nav className="ai-tabs-nav">
        <button 
          className={`ai-tab-btn ${activeTab === 'recommendations' ? 'active' : ''}`}
          onClick={() => handleTabChange('recommendations')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          Recommandations
        </button>
        <button 
          className={`ai-tab-btn ${activeTab === 'assistant' ? 'active' : ''} ${isVisitor ? 'locked' : ''}`}
          onClick={() => handleTabChange('assistant')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          Assistant Stratégique {isVisitor && '🔒'}
        </button>
        <button 
          className={`ai-tab-btn ${activeTab === 'comparison' ? 'active' : ''} ${isVisitor ? 'locked' : ''}`}
          onClick={() => handleTabChange('comparison')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 3h5v5M4 21L21 4M4 3h5v5M15 21l6-6"/></svg>
          Comparateur {isVisitor && '🔒'}
        </button>
      </nav>

      <main className="ai-content-card animate-slide-up">
        {activeTab === 'recommendations' && (
          <div className="animate-fade-in">
            <div style={{ padding: '3rem' }}>
              <AIRecommendations limit={isVisitor ? 3 : undefined} />
              
              {isVisitor && (
                <div className="ai-visitor-alert">
                  <p className="ai-visitor-text">
                    🔒 Vous utilisez actuellement la version d'essai limitée à 3 recommandations.
                  </p>
                  <button className="btn btn-primary" onClick={logout}>
                    Débloquer l'accès complet
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'assistant' && !isVisitor && (
          <div className="animate-fade-in" style={{ padding: '3rem' }}>
            <StrategicAssistant />
          </div>
        )}

        {activeTab === 'comparison' && !isVisitor && (
          <div className="animate-fade-in" style={{ padding: '3rem' }}>
            <PartnerComparison />
          </div>
        )}
      </main>

      {/* Visitor Access Modal */}
      {showVisitorModal && (
        <div className="modal-backdrop animate-fade-in" onClick={() => setShowVisitorModal(false)}>
          <div className="modal-content animate-slide-up" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <img src="/lock-icon.png" alt="Locked" style={{ width: '120px', height: '120px', objectFit: 'contain' }} />
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>Accès Restreint</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.6' }}>
              En tant que visiteur, vous n'avez accès qu'aux recommandations limitées.<br/>
              Veuillez vous connecter pour accéder à l'<strong>Assistant Stratégique</strong> ou au <strong>Comparateur</strong>.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setShowVisitorModal(false)}>Continuer l'essai</button>
              <button className="btn btn-primary" onClick={logout}>Se connecter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIModule;



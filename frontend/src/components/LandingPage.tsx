import React from 'react';

interface LandingPageProps {
  onLoginClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick }) => {
  const features = [
    {
      title: 'Annuaire intelligent',
      desc: 'Centralisez et gérez tous vos partenaires professionnels en un seul endroit.',
      color: '#2563eb',
    },
    {
      title: 'Recommandations IA',
      desc: 'L\'intelligence artificielle vous suggère les meilleures opportunités de partenariat.',
      color: '#8b5cf6',
    },
    {
      title: 'Statistiques en temps réel',
      desc: 'Analysez vos données avec des graphiques interactifs et des rapports détaillés.',
      color: '#0d9488',
    },
  ];

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-hero-content">
          <div className="landing-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1 0 10 10H12V2z"/><path d="M12 2a10 10 0 0 1 10 10"/><path d="M12 12 2.5 7.5"/>
            </svg>
            Projet de Fin d'Études 2025
          </div>
          <h1 className="landing-title">
            Bienvenue sur <span>NetConnectPro</span>
          </h1>
          <p className="landing-subtitle">
            La plateforme intelligente qui révolutionne la gestion et la mise en relation
            de vos partenaires professionnels.
          </p>
          <div className="landing-actions">
            <button className="btn btn-primary btn-lg" onClick={onLoginClick}>
              Se connecter
            </button>
          </div>
        </div>

        <div className="landing-hero-visual">
          <div className="landing-card-preview">
            <div className="landing-card-header">
              <div className="landing-dot" style={{ background: '#ef4444' }} />
              <div className="landing-dot" style={{ background: '#f59e0b' }} />
              <div className="landing-dot" style={{ background: '#22c55e' }} />
            </div>
            <div className="landing-card-body">
              <div className="landing-card-row" />
              <div className="landing-card-row short" />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <div className="landing-card-badge" />
                <div className="landing-card-badge" style={{ width: '60px' }} />
              </div>
            </div>
          </div>
          <div className="landing-floating-icon" style={{ top: '-20px', right: '-20px', background: '#e0e7ff', color: '#2563eb' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div className="landing-floating-icon" style={{ bottom: '10px', left: '-30px', background: '#f3e8ff', color: '#8b5cf6' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 1 0 10 10H12V2z"/><path d="M12 2a10 10 0 0 1 10 10"/></svg>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-section">
        <h2 className="landing-section-title">Fonctionnalités principales</h2>
        <div className="landing-features-grid">
          {features.map((f) => (
            <div key={f.title} className="landing-feature-card">
              <div className="landing-feature-icon" style={{ background: f.color + '15', color: f.color }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a10 10 0 1 0 10 10H12V2z"/><path d="M12 2a10 10 0 0 1 10 10"/><path d="M12 12 2.5 7.5"/>
                </svg>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <h2>Prêt à découvrir NetConnectPro ?</h2>
        <p>Connectez-vous pour accéder à l'annuaire complet et aux recommandations intelligentes.</p>
        <button className="btn btn-primary btn-lg" onClick={onLoginClick}>
          Accéder à l'application
        </button>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>NetConnectPro © 2025 — Projet de Fin d'Études</p>
      </footer>
    </div>
  );
};

export default LandingPage;

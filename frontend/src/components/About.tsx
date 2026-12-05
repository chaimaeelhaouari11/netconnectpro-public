import React, { useState, useEffect } from 'react';

type ViewType = 'dashboard' | 'partners' | 'profile' | 'users' | 'roles' | 'aiconfig' | 'about';

const About: React.FC<{ onViewChange: (view: ViewType) => void }> = ({ onViewChange }) => {
  const [partnerCount, setPartnerCount] = useState(0);
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  useEffect(() => {
    let start = 0;
    const end = 124; 
    if (start === end) return;

    const timer = setInterval(() => {
      start += 3;
      if (start >= end) {
        setPartnerCount(end);
        clearInterval(timer);
      } else {
        setPartnerCount(start);
      }
    }, 20);

    return () => clearInterval(timer);
  }, []);

  const features = [
    { 
      title: 'Annuaire intelligent', 
      desc: 'Gérez vos partenaires avec recherche avancée, filtres multicritères, et export PDF / Excel.',
      color: '#3b82f6',
      icon: ''
    },
    { 
      title: 'Recommandations IA', 
      desc: 'Découvrez automatiquement les meilleures opportunités de partenariat grâce au machine learning.',
      color: '#8b5cf6',
      icon: ''
    },
    { 
      title: 'Statistiques visuelles', 
      desc: 'Analysez vos données avec des graphiques interactifs et des tableaux de bord en temps réel.',
      color: '#ec4899',
      icon: ''
    },
    { 
      title: 'Sécurité & rôles', 
      desc: "Contrôle d'accès granulaire avec trois rôles : Administrateur, Membre et Visiteur.",
      color: '#10b981',
      icon: ''
    }
  ];

  const technologies = [
    { name: 'React 18', desc: 'Bibliothèque UI moderne pour une interface réactive.' },
    { name: 'TypeScript', desc: 'Typage statique pour un code robuste et maintenable.' },
    { name: 'Vite', desc: 'Outil de build ultra-rapide pour le développement.' },
    { name: 'FastAPI', desc: 'Framework Python haute performance pour le backend.' },
    { name: 'Mistral AI', desc: "Modèle de langage (LLM) pour l'analyse intelligente des partenaires." },
    { name: 'Hugging Face', desc: "Infrastructure Cloud pour l'exécution des modèles d'IA." },
    { name: 'SQLAlchemy', desc: 'Gestionnaire de base de données (ORM) pour la persistance des données.' },
    { name: 'JWT Auth', desc: 'Système de sécurité par jetons cryptographiés pour la protection des données.' }
  ];

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '1000px', paddingBottom: '6rem' }}>
      <div style={{ 
        textAlign: 'center', 
        padding: '5rem 2rem', 
        background: 'linear-gradient(135deg, #1e293b, #0f172a)', 
        borderRadius: '32px', 
        marginBottom: '4rem',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'rgba(99, 102, 241, 0.15)', filter: 'blur(80px)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', background: 'rgba(236, 72, 153, 0.15)', filter: 'blur(80px)', borderRadius: '50%' }}></div>

        <h1 style={{ 
          fontSize: '4.5rem', 
          fontWeight: 900, 
          color: 'white', 
          marginBottom: '1.5rem',
          background: 'linear-gradient(135deg, #fff, #94a3b8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.04em'
        }}>
          NetConnectPro
        </h1>
        <p style={{ 
          fontSize: '1.35rem', 
          color: '#94a3b8', 
          maxWidth: '700px', 
          margin: '0 auto 2.5rem',
          lineHeight: 1.6
        }}>
          Plateforme intelligente de networking B2B.
        </p>
        <button 
          onClick={() => onViewChange('dashboard')}
          className="btn btn-primary" 
          style={{ 
            padding: '1rem 2.5rem', 
            fontSize: '1.1rem', 
            borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
            border: 'none',
            fontWeight: 700,
            boxShadow: '0 10px 25px -5px rgba(30, 58, 95, 0.3)',
            cursor: 'pointer'
          }}
        >
          Lancer l'expérience
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginBottom: '6rem', alignItems: 'center' }}>
        <div className="animate-slide-left">
          <h2 style={{ fontSize: '2.25rem', color: '#1e293b', marginBottom: '2rem', fontWeight: 800 }}>Présentation du projet</h2>
          <p style={{ fontSize: '1.15rem', color: '#64748b', lineHeight: 1.8, marginBottom: '2rem' }}>
            NetConnectPro est une plateforme innovante qui centralise la gestion d'un annuaire de partenaires et propose des fonctionnalités 
            <strong> basées sur Mistral-7B</strong> pour optimiser vos opportunités de business.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
             <div style={{ padding: '1.25rem', background: '#f1f5f9', borderRadius: '16px', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#3b82f6' }}>100%</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Cloud Native</div>
             </div>
             <div style={{ padding: '1.25rem', background: '#f1f5f9', borderRadius: '16px', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#8b5cf6' }}>7B+</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>IA Parameters</div>
             </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {[
            { label: 'Partenaires gérés', value: partnerCount + '+', icon: '' },
            { label: 'Rôles utilisateurs', value: '3', icon: '' },
            { label: 'Exports supportés', value: 'PDF / Excel', icon: '' },
            { label: 'Version', value: 'v1.0 Final', icon: '' }
          ].map((stat, idx) => (
            <div key={idx} className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b' }}>{stat.value}</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <h2 style={{ fontSize: '2.25rem', color: '#1e293b', marginBottom: '3rem', textAlign: 'center', fontWeight: 800 }}>Fonctionnalités avancées</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', marginBottom: '6rem' }}>
        {features.map((feat, idx) => (
          <div 
            key={idx} 
            className="card" 
            style={{ 
              padding: '2.5rem', 
              borderTop: `6px solid ${feat.color}`,
            }}
          >
            <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: '#1e293b', fontWeight: 700 }}>{feat.title}</h3>
            <p style={{ fontSize: '1rem', color: '#64748b', lineHeight: 1.6 }}>{feat.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ padding: '4rem 3rem', background: '#f8fafc', borderRadius: '32px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
        <h2 style={{ fontSize: '1.75rem', color: '#1e293b', marginBottom: '1rem', fontWeight: 800 }}>Stack technologique interactif</h2>
        <p style={{ color: '#64748b', marginBottom: '2.5rem' }}>Cliquez sur une technologie pour en savoir plus</p>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
          {technologies.map((tech) => (
            <button 
              key={tech.name}
              onClick={() => setSelectedTech(tech.name)}
              style={{ 
                padding: '0.75rem 1.5rem', 
                background: selectedTech === tech.name ? 'var(--primary)' : 'white', 
                borderRadius: '16px', 
                fontSize: '0.95rem', 
                fontWeight: 600, 
                color: selectedTech === tech.name ? 'white' : '#475569',
                boxShadow: selectedTech === tech.name ? '0 10px 15px -3px rgba(30, 58, 95, 0.25)' : '0 4px 6px -1px rgba(0,0,0,0.05)',
                border: '1px solid',
                borderColor: selectedTech === tech.name ? 'var(--primary)' : '#e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {tech.name}
            </button>
          ))}
        </div>

        {selectedTech && (
          <div className="animate-fade-in" style={{ 
            padding: '1.5rem', 
            background: 'var(--card-bg)', 
            borderRadius: '16px', 
            maxWidth: '500px', 
            margin: '0 auto',
            border: '1px solid rgba(30, 58, 95, 0.2)',
            color: '#1e293b',
            fontWeight: 500,
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
          }}>
            {technologies.find(t => t.name === selectedTech)?.desc}
          </div>
        )}
      </div>
    </div>
  );
};

export default About;

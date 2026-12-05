import React from 'react';
import type { Partner } from '../services/api';

interface KpiCardsProps {
  partners: Partner[];
}

const KpiCards: React.FC<KpiCardsProps> = ({ partners }) => {
  const totalPartners = partners.length;
  
  const cities = new Set(partners.map(p => p.ville).filter(Boolean)).size;
  const sectors = new Set(partners.map(p => p.activite).filter(Boolean)).size;
  
  const avgCapital = partners.length > 0 
    ? Math.round(partners.reduce((sum, p) => {
        const cap = parseInt(p.capital?.replace(/\D/g, '') || '0');
        return sum + cap;
      }, 0) / partners.length / 10000)
    : 0;

  const stats = [
    { label: 'Partenaires Totaux', value: totalPartners, trend: '+12%', up: true, icon: '🏢' },
    { label: 'Villes Couvertes', value: cities, trend: '+5%', up: true, icon: '📍' },
    { label: 'Secteurs', value: sectors, trend: '+8%', up: true, icon: '🏭' },
    { label: 'Capital Moyen', value: `${avgCapital}k DH`, trend: '+3%', up: true, icon: '💰' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
      {stats.map((stat, i) => (
        <div key={i} style={{
          background: 'var(--card-bg)',
          borderRadius: '16px',
          padding: '1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid var(--border)',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'default'
        }} onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)';
        }} onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {stat.label}
            </span>
            <span style={{ fontSize: '1.25rem' }}>{stat.icon}</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem', lineHeight: 1 }}>
            {stat.value}
          </div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: stat.up ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>{stat.up ? '↑' : '↓'} {stat.trend}</span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>vs mois dernier</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KpiCards;

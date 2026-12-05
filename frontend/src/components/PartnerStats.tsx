import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import type { Partner } from '../services/api';

interface PartnerStatsProps {
  partners: Partner[];
}

const PartnerStats: React.FC<PartnerStatsProps> = ({ partners }) => {
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const cityCounts = partners.reduce((acc: {[key: string]: number}, p) => {
    const city = p.ville?.trim();
    if (city && city.toLowerCase() !== 'inconnue') {
      acc[city] = (acc[city] || 0) + 1;
    }
    return acc;
  }, {});

  const data = Object.entries(cityCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10); // Reduced to 10 for cleaner look

  // Premium color palette
  const COLORS = ['#3b82f6', '#60a5fa', '#8b5cf6', '#a78bfa', '#10b981', '#34d399', '#f59e0b', '#fbbf24'];

  const handleClick = (data: any) => {
    if (data && data.activeLabel) {
      setSelectedCity(data.activeLabel);
    }
  };

  const cityPartners = selectedCity ? partners.filter(p => (p.ville || 'Inconnue') === selectedCity) : [];

  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ 
        background: 'var(--card-bg)', 
        borderRadius: '1.25rem', 
        padding: '2rem', 
        boxShadow: 'var(--shadow-sm)', 
        border: '1px solid var(--border)', 
        height: '420px',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 0.25rem 0' }}>
              Répartition Géographique
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              Top villes par nombre de partenaires
            </p>
          </div>

        </div>
        
        <ResponsiveContainer width="100%" height="80%">
          <BarChart data={data} onClick={handleClick} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
            <XAxis 
              dataKey="name" 
              angle={-45} 
              textAnchor="end"
              tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter', fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              dy={10}
            />
            <YAxis 
              tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'Inter', fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
              contentStyle={{ 
                background: 'rgba(255, 255, 255, 0.95)', 
                backdropFilter: 'blur(10px)',
                border: '1px solid var(--border)', 
                borderRadius: '12px',
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                padding: '1rem',
                fontWeight: 600
              }}
              labelStyle={{ color: '#1e293b', fontWeight: 800, marginBottom: '0.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.25rem' }}
              itemStyle={{ color: '#3b82f6', fontWeight: 700 }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} cursor="pointer" animationDuration={1000} animationEasing="ease-out" maxBarSize={50}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {selectedCity && (
        <div className="modal-backdrop animate-fade-in" onClick={() => setSelectedCity(null)}>
          <div className="modal-content animate-slide-up" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', width: '90%', padding: '0', overflow: 'hidden' }}>
            <div style={{ background: 'var(--primary)', color: 'white', padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.25rem 0' }}>Partenaires à {selectedCity}</h2>
                <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>{cityPartners.length} partenaire(s) localisé(s)</div>
              </div>
              <button className="btn btn-ghost" onClick={() => setSelectedCity(null)} style={{ padding: '0.5rem', color: 'white', background: 'rgba(255,255,255,0.2)' }}>✕</button>
            </div>
            
            <div style={{ maxHeight: '400px', overflowY: 'auto', padding: '1rem 2rem 2rem 2rem', background: 'var(--background)' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cityPartners.map(p => (
                  <li key={p.id} style={{ padding: '1.25rem', background: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--primary-ghost)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                        {p.denomination?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>{p.denomination}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{p.activite || 'Activité non spécifiée'}</div>
                      </div>
                    </div>
                    <span className={`badge ${p.statut === 'Actif' ? 'badge-success' : 'badge-primary'}`} style={{ padding: '0.4rem 0.75rem' }}>
                      {p.statut || 'Actif'}
                    </span>
                  </li>
                ))}
              </ul>
              {cityPartners.length === 0 && (
                <div style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--card-bg)', borderRadius: '12px', border: '1px dashed var(--border)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🏙️</div>
                  <div style={{ fontWeight: 600 }}>Aucun partenaire trouvé.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerStats;

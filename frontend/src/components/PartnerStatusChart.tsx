import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { Partner } from '../services/api';

interface PartnerStatusChartProps {
  partners: Partner[];
}

const COLORS: {[key: string]: string} = {
  'SARL': '#3b82f6',
  'SA': '#10b981',
  'SARL AU': '#f59e0b',
  'SNC': '#ef4444',
  'default': '#8b5cf6'
};

const PartnerStatusChart: React.FC<PartnerStatusChartProps> = ({ partners }) => {
  const statusCounts = partners.reduce((acc: {[key: string]: number}, p) => {
    const status = p.statut || 'Non spécifié';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(statusCounts)
    .map(([name, value]) => ({ name, value, color: COLORS[name] || COLORS['default'] }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="card" style={{ padding: '1.5rem', height: '400px' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>
        Répartition par Statut Juridique
      </h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <XAxis type="number" hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            width={100}
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ 
              background: 'rgba(15, 23, 42, 0.9)', 
              border: 'none', 
              borderRadius: '8px',
              color: 'white'
            }}
          />
          <Bar dataKey="value" radius={[0, 8, 8, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PartnerStatusChart;

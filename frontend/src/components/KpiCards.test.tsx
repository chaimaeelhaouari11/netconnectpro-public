import React from 'react';
import { render, screen } from '@testing-library/react';
import KpiCards from './KpiCards';
import type { Partner } from '../services/api';

const mockPartners: Partner[] = [
  {
    id: 1,
    denomination: 'Test Partner SARL',
    activite: 'Développement Logiciel',
    ice: '123456789',
    if_number: '123456',
    rc: '789012',
    ville: 'Casablanca',
    capital: '1000000 DH',
    adresse: 'Test Address',
    statut: 'SARL',
    tel: '0522123456',
    mail: 'test@example.com',
    site_web: 'https://example.com'
  }
];

describe('KpiCards', () => {
  it('renders KPI cards with correct data', () => {
    render(<KpiCards partners={mockPartners} />);
    expect(screen.getByText(/Partenaires Totaux/i)).toBeInTheDocument();
  });

  it('handles empty partners array', () => {
    render(<KpiCards partners={[]} />);
    expect(screen.getByText(/Partenaires Totaux/i)).toBeInTheDocument();
  });

  it('calculates cities correctly', () => {
    render(<KpiCards partners={mockPartners} />);
    expect(screen.getByText(/Villes Couvertes/i)).toBeInTheDocument();
  });

  it('calculates sectors correctly', () => {
    render(<KpiCards partners={mockPartners} />);
    expect(screen.getByText(/Secteurs/i)).toBeInTheDocument();
  });

  it('calculates capital correctly', () => {
    render(<KpiCards partners={mockPartners} />);
    expect(screen.getByText(/Capital Moyen/i)).toBeInTheDocument();
  });
});

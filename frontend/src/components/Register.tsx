import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    company_name: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, role: 'Membre' }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Erreur inscription');
      }

      navigate('/login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '2rem', background: 'var(--card-bg)', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: '#1e3a8a' }}>Inscription Entreprise</h2>
        
        {error && <div style={{ padding: '0.75rem', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input type="text" placeholder="Nom complet" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px' }} required />
          <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px' }} required />
          <input type="password" placeholder="Mot de passe" value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px' }} required />
          <input type="text" placeholder="Nom de l'entreprise (ex: Global Textile Anfa 98 SARL AU)" value={form.company_name} onChange={e => setForm({...form, company_name: e.target.value})} style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px' }} required />
          
          <button type="submit" disabled={loading} style={{ padding: '0.875rem', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>
            {loading ? 'Inscription...' : "S'inscrire"}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
          Déjà inscrit ? <Link to="/login" style={{ color: '#1e3a8a', fontWeight: 600 }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

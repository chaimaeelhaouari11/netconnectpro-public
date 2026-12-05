import { useState } from 'react';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login: saveAuth } = useAuth();
  const { addToast } = useToast();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLoginMode) {
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);
        const data = await authService.login(formData);
        addToast("Bienvenue !", `Ravi de vous revoir, ${data.user.full_name}.`, "success");
        saveAuth(data.access_token, data.user);
      } else {
        const data = await authService.register({ full_name: fullName, email, password });
        addToast("Compte créé", "Bienvenue sur NetConnectPro !", "success");
        saveAuth(data.access_token, data.user);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(msg);
      addToast("Échec", msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await authService.loginGuest();
      addToast("Mode Visiteur", "Accès limité activé.", "info");
      saveAuth(data.access_token, data.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Accès visiteur indisponible";
      setError(msg);
      addToast("Erreur", msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      background: 'radial-gradient(circle at top right, rgba(30, 58, 95, 0.08), transparent), radial-gradient(circle at bottom left, rgba(201, 162, 39, 0.06), transparent)'
    }}>
      <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '480px', padding: '3rem', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative background circle */}
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', background: 'var(--primary-ghost)', borderRadius: '50%', zIndex: 0 }}></div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ display: 'inline-flex', padding: '0.75rem', background: 'var(--primary-ghost)', borderRadius: '16px', marginBottom: '1.5rem' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
            </div>
            <h1 className="nav-brand" style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>
              NetConnectPro
            </h1>
            <p className="page-subtitle" style={{ fontSize: '1rem', margin: 0 }}>
              {isLoginMode ? 'Accédez à votre espace professionnel' : "Rejoignez notre réseau de partenaires"}
            </p>
          </div>

          {error && (
            <div style={{
              marginBottom: '1.5rem', padding: '1rem', background: 'var(--danger-ghost)',
              color: 'var(--danger)', borderRadius: '12px', textAlign: 'center', fontSize: '0.85rem', fontWeight: 700
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} style={{ display: 'grid', gap: '1.25rem' }}>
            {!isLoginMode && (
              <div className="form-group">
                <label className="form-label">Nom Complet</label>
                <input
                  type="text"
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="ex: Shaimaa Mohamed"
                  required
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email Professionnel</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@example.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: '0.5rem', padding: '1rem', fontSize: '1rem', borderRadius: 'var(--radius-lg)' }}
            >
              {loading ? 'Authentification...' : (isLoginMode ? 'Se connecter' : "Créer mon compte")}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {isLoginMode ? "Pas encore membre ?" : "Déjà inscrit ?"}
              <button
                onClick={() => setIsLoginMode(!isLoginMode)}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 700, marginLeft: '0.5rem' }}
              >
                {isLoginMode ? "S'inscrire" : "Se connecter"}
              </button>
            </p>
          </div>

          <div style={{ margin: '2rem 0', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>OU</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
          </div>

          {isLoginMode && (
            <button
              onClick={handleGuestLogin}
              disabled={loading}
              className="btn btn-secondary"
              style={{ width: '100%', padding: '0.85rem', fontSize: '0.9rem', fontWeight: 800, borderRadius: 'var(--radius-lg)' }}
            >
              Découvrir l'Annuaire Public
            </button>
          )}

          <div style={{ marginTop: '2.5rem', textAlign: 'center', paddingTop: '1rem' }}>
            <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", textAlign: "center" }}>
              Aide : consultez le guide de démarrage du projet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

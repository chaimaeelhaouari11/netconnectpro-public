import React, { useState, useEffect } from 'react';
import { aiService, type AIConfiguration } from '../services/api';


const AIConfig: React.FC = () => {
  const [config, setConfig] = useState<AIConfiguration | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [tempConfig, setTempConfig] = useState<AIConfiguration | null>(null);
  const [saving, setSaving] = useState(false);

  // Fetch config on mount
  useEffect(() => {
    let cancelled = false;
    const loadConfig = async () => {
      try {
        const data = await aiService.getAIConfig();
        if (!cancelled) {
          setConfig(data);
          setTempConfig(data);
        }
      } catch {
        if (!cancelled) setError("Erreur lors du chargement des configurations.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadConfig();
    return () => { cancelled = true; };
  }, []);

  const startEditing = () => {
    if (config) {
      setEditing(true);
      setTempConfig({ ...config });
    }
  };

  const cancelEditing = () => {
    if (config) {
      setEditing(false);
      setTempConfig({ ...config });
    }
  };

  const updateParameter = (param: string, value: string | number | boolean) => {
    if (!tempConfig) return;
    if (param.includes('.')) {
      const [, key] = param.split('.');
      setTempConfig(prev => {
        if (!prev) return null;
        return {
          ...prev,
          parameters: {
            ...prev.parameters,
            [key]: value
          }
        };
      });
    } else {
      setTempConfig(prev => {
        if (!prev) return null;
        return {
          ...prev,
          [param]: value
        };
      });
    }
  };

  const toggleFilter = (filterId: string) => {
    setTempConfig(prev => {
      if (!prev) return null;
      return {
        ...prev,
        filters: prev.filters.map(filter =>
          filter.id === filterId ? { ...filter, active: !filter.active } : filter
        )
      };
    });
  };

  const saveConfig = async () => {
    try {
      setSaving(true);
      // Simuler la sauvegarde (remplacer par vrai appel API)
      await new Promise(resolve => setTimeout(resolve, 1500));
      if (tempConfig) {
        setConfig({ ...tempConfig });
      }
      setEditing(false);
      alert('Configuration sauvegardée avec succès !');
    } catch (err) {
      alert('Erreur lors de la sauvegarde: ' + (err instanceof Error ? err.message : 'Inconnue'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }} className="animate-pulse">Chargement des configurations IA...</div>;
  if (error) return <div style={{ padding: '2rem', color: '#ef4444', textAlign: 'center' }}>Erreur: {error}</div>;
  if (!config) return null;

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '1000px' }}>
      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="page-title">Paramétrage IA Stratégique</h1>
          <p className="page-subtitle">Consultez et supervisez les configurations du moteur de recommandation Mistral.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {editing ? (
            <>
              <button onClick={cancelEditing} className="btn btn-secondary" disabled={saving}>
                Annuler
              </button>
              <button onClick={saveConfig} className="btn btn-primary" disabled={saving} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 1rem' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
                <span style={{ fontSize: '0.75rem' }}>{saving ? 'En cours...' : 'Sauvegarder'}</span>
              </button>
            </>
          ) : (
            <button onClick={startEditing} className="btn btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.5rem' }}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Modifier
            </button>
          )}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Engine Status */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Statut du Moteur</h3>
            <span style={{ 
              padding: '0.3rem 0.8rem', 
              borderRadius: '999px', 
              fontSize: '0.75rem', 
              fontWeight: 800, 
              background: ((editing ? tempConfig : config)?.status || '').includes('Operational') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', 
              color: ((editing ? tempConfig : config)?.status || '').includes('Operational') ? '#10b981' : '#ef4444' 
            }}>
              {(editing ? tempConfig : config)?.status}
            </span>
          </div>
          <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
            <div style={{ marginBottom: '0.5rem' }}>
              Nom: {editing ? (
                <input 
                  type="text" 
                  className="form-input" 
                  style={{ display: 'inline-block', width: '200px', padding: '0.25rem 0.5rem' }}
                  value={tempConfig?.engine_name || ''} 
                  onChange={(e) => updateParameter('engine_name', e.target.value)}
                />
              ) : (
                <strong style={{ color: '#1e293b' }}>{config.engine_name}</strong>
              )}
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              Hébergeur: {editing ? (
                <input 
                  type="text" 
                  className="form-input" 
                  style={{ display: 'inline-block', width: '200px', padding: '0.25rem 0.5rem' }}
                  value={tempConfig?.provider || ''} 
                  onChange={(e) => updateParameter('provider', e.target.value)}
                />
              ) : (
                <strong style={{ color: '#10b981' }}>{config.provider}</strong>
              )}
            </div>
          </div>
        </div>

        {/* Model ID */}
        <div className="card" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Modèle Actif</h3>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>{config.model_id}</div>
          <p style={{ fontSize: '0.75rem', opacity: 0.9, margin: 0 }}>Modèle de langage large (LLM) optimisé pour les instructions complexes.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
        {/* Parameters Section */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
            Hyperparamètres d'Inférence
          </h3>
          
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {[
              { label: 'Température', key: 'temperature', desc: 'Contrôle la créativité des réponses (0=déterministe, 1=créatif)', min: 0, max: 2, step: 0.1 },
              { label: 'Top P', key: 'top_p', desc: 'Séchantillonage par noyau pour la diversité linguistique', min: 0, max: 1, step: 0.1 },
              { label: 'Tokens Assistant', key: 'max_new_tokens_assistant', desc: 'Limite de longueur pour le chat stratégique', min: 100, max: 4000, step: 100 },
              { label: 'Tokens Recommandation', key: 'max_new_tokens_recommend', desc: 'Limite de longueur pour le scoring JSON', min: 100, max: 2000, step: 100 },
            ].map((p, i) => (
              <div key={i} style={{ padding: '1rem', background: '#f8fafc', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{p.label}</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#6366f1' }}>
                    {(editing ? tempConfig! : config).parameters[p.key as keyof typeof config.parameters]}
                  </span>
                </div>
                {editing ? (
                  <div>
                    <input
                      type={p.key.includes('tokens') ? 'number' : 'range'}
                      className="form-input"
                      min={p.min}
                      max={p.max}
                      step={p.step}
                      value={tempConfig?.parameters?.[p.key as keyof AIConfiguration['parameters']] as string | number || 0}
                      onChange={(e) => updateParameter(`parameters.${p.key}`, 
                        p.key.includes('tokens') ? parseInt(e.target.value) : parseFloat(e.target.value)
                      )}
                      style={{ width: '100%' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                      <span>{p.min}</span>
                      <span>{p.max}</span>
                    </div>
                  </div>
                ) : null}
                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.5rem 0 0' }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Filters Section */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            Filtres de Pondération IA
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(editing ? tempConfig?.filters : config.filters)?.map(filter => (
              <div key={filter.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>{filter.label}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>ID: {filter.id}</div>
                </div>
                {editing ? (
                  <button
                    onClick={() => toggleFilter(filter.id)}
                    style={{
                      padding: '0.4rem 0.8rem',
                      borderRadius: '999px',
                      border: `2px solid ${filter.active ? '#10b981' : '#cbd5e1'}`,
                      background: filter.active ? '#10b981' : 'transparent',
                      color: filter.active ? 'white' : '#94a3b8',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {filter.active ? '✓ ACTIF' : 'INACTIF'}
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ 
                      width: '10px', 
                      height: '10px', 
                      borderRadius: '50%', 
                      background: filter.active ? '#10b981' : '#cbd5e1' 
                    }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: filter.active ? '#10b981' : '#94a3b8' }}>
                      {filter.active ? 'ACTIF' : 'INACTIF'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '2.5rem', padding: '1.25rem', borderRadius: '12px', background: editing ? 'rgba(16,185,129,0.05)' : 'rgba(99, 102, 241, 0.05)', border: editing ? '1px dashed #10b981' : '1px dashed #6366f1' }}>
            <p style={{ fontSize: '0.78rem', color: editing ? '#10b981' : '#6366f1', margin: 0, fontStyle: 'italic' }}>
              <strong>{editing ? '📝 Mode Édition' : '📋 Mode Lecture'} :</strong> 
              {editing ? ' Vous pouvez maintenant modifier les paramètres IA. Les changements seront appliqués après sauvegarde.' : ' Cliquez sur "Modifier" pour ajuster les paramètres du moteur IA.'}
            </p>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem', padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ width: '40px', height: '40px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>Endpoint API Hugging Face</div>
          <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#64748b', wordBreak: 'break-all' }}>{config.endpoint_url}</div>
        </div>
        <button className="btn btn-ghost" style={{ fontSize: '0.8rem', color: '#6366f1' }} onClick={() => window.open('https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.2', '_blank')}>
          Voir Doc
        </button>
      </div>
    </div>
  );
};

export default AIConfig;

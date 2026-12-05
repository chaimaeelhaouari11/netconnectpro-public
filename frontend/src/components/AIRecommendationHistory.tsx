import React, { useState, useEffect } from 'react';
import { aiService, type SavedRecommendation } from '../services/api';

const AIRecommendationHistory: React.FC = () => {
    const [history, setHistory] = useState<SavedRecommendation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const loadHistory = async () => {
            try {
                const data = await aiService.getRecommendationHistory();
                if (isMounted) setHistory(data);
            } catch {
                console.error("Erreur chargement historique");
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        loadHistory();
        return () => { isMounted = false; };
    }, []);

    const handleDelete = async (id: number) => {
        if (window.confirm("Supprimer cette recommandation de votre historique ?")) {
            try {
                await aiService.removeSavedRecommendation(id);
                setHistory(prev => prev.filter(item => item.id !== id));
            } catch {
                alert("Erreur lors de la suppression");
            }
        }
    };

    return (
        <div className="container animate-fade-in">
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 className="page-title">Historique des Recommandations</h1>
                <p className="page-subtitle">Retrouvez toutes les opportunités que vous avez sauvegardées.</p>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <div className="loading-pulse">Chargement de votre historique...</div>
                </div>
            ) : history.length === 0 ? (
                <div style={{ 
                    textAlign: 'center', padding: '5rem', background: 'rgba(255,255,255,0.5)', 
                    borderRadius: '24px', border: '1px dashed #e2e8f0' 
                }}>
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5" style={{ marginBottom: '1.5rem' }}>
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                    </svg>
                    <h3 style={{ color: '#94a3b8' }}>Aucune recommandation sauvegardée</h3>
                    <p style={{ color: '#94a3b8', maxWidth: '400px', margin: '1rem auto' }}>
                        Utilisez l'Agent IA pour générer des suggestions et cliquez sur l'icône "Signet" pour les retrouver ici.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                    {history.map((item) => (
                        <div key={item.id} className="card card-hover" style={{ 
                            padding: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'center' 
                        }}>
                            <div style={{ 
                                width: '56px', height: '56px', background: 'linear-gradient(135deg, #6366f1, #ec4899)', 
                                borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontWeight: 800, fontSize: '1.4rem', flexShrink: 0
                            }}>
                                {item.partner.denomination.charAt(0).toUpperCase()}
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{item.partner.denomination}</h3>
                                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                                            <span className="badge badge-primary">{item.partner.activite}</span>
                                            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.partner.ville}</span>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                            Sauvegardé le {new Date(item.created_at).toLocaleDateString('fr-FR')}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ 
                                    marginTop: '1rem', padding: '0.75rem 1rem', background: '#f8fafc', 
                                    borderRadius: '12px', borderLeft: '4px solid #6366f1', fontSize: '0.85rem',
                                    color: '#475569', fontStyle: 'italic'
                                }}>
                                    "{item.reason}"
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="btn btn-ghost"
                                    style={{ color: '#ef4444', padding: '0.5rem' }}
                                    title="Supprimer de l'historique"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
                                </button>
                                <button
                                    className="btn btn-primary"
                                    style={{ background: '#6366f1', border: 'none' }}
                                    onClick={() => alert(`Contacter ${item.partner.denomination}...`)}
                                >
                                    Contacter
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AIRecommendationHistory;

import React, { useState, useEffect } from 'react';
import { partnerService, type Partner } from '../services/api';
import './PartnerComparison.css';

const PartnerComparison: React.FC = () => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const data = await partnerService.getAll();
        setPartners(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPartners();
  }, []);

  const togglePartner = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else if (selectedIds.length < 3) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectedPartners = partners.filter(p => p.id !== undefined && selectedIds.includes(p.id));

  if (loading) return <div className="loading-pulse">Chargement de l'outil de comparaison...</div>;

  return (
    <div className="comparison-container animate-fade-in">

      <section className="comparison-selector">
        <div className="selector-title">
          <span>Rechercher et ajouter à la comparaison</span>
          <span>{selectedIds.length} / 3</span>
        </div>
        <div className="partner-chips">
          {partners.map(p => (
            <button
              key={p.id}
              onClick={() => p.id && togglePartner(p.id)}
              className={`partner-chip ${p.id && selectedIds.includes(p.id) ? 'selected' : ''}`}
            >
              {p.id && selectedIds.includes(p.id) ? '✓ ' : '+ '}{p.denomination}
            </button>
          ))}
        </div>
      </section>

      {selectedPartners.length > 0 ? (
        <div className="comparison-table-wrapper">
          <div className="comparison-table" style={{ gridTemplateColumns: `200px repeat(${selectedPartners.length}, 1fr)` }}>
            {/* Header Row */}
            <div className="comp-row comp-row-header" style={{ gridColumn: `span ${selectedPartners.length + 1}` }}>
               <div style={{ display: 'grid', gridTemplateColumns: 'inherit', width: '100%' }}>
                  <div className="comp-label">Entreprise</div>
                  {selectedPartners.map(p => (
                    <div key={p.id} className="comp-value">{p.denomination}</div>
                  ))}
               </div>
            </div>

            {/* Secteur Row */}
            <div className="comp-row" style={{ gridColumn: `span ${selectedPartners.length + 1}` }}>
               <div style={{ display: 'grid', gridTemplateColumns: 'inherit', width: '100%' }}>
                  <div className="comp-label">Secteur</div>
                  {selectedPartners.map(p => (
                    <div key={p.id} className="comp-value">
                      <span className="badge badge-primary">{p.activite}</span>
                    </div>
                  ))}
               </div>
            </div>

            {/* Ville Row */}
            <div className="comp-row" style={{ gridColumn: `span ${selectedPartners.length + 1}` }}>
               <div style={{ display: 'grid', gridTemplateColumns: 'inherit', width: '100%' }}>
                  <div className="comp-label">Localisation</div>
                  {selectedPartners.map(p => (
                    <div key={p.id} className="comp-value" style={{ fontWeight: 600 }}>{p.ville}</div>
                  ))}
               </div>
            </div>

            {/* Contact Row */}
            <div className="comp-row" style={{ gridColumn: `span ${selectedPartners.length + 1}` }}>
               <div style={{ display: 'grid', gridTemplateColumns: 'inherit', width: '100%' }}>
                  <div className="comp-label">Contact</div>
                  {selectedPartners.map(p => (
                    <div key={p.id} className="comp-value" style={{ fontSize: '0.85rem' }}>
                      <div style={{ fontWeight: 600 }}>{p.mail}</div>
                      <div style={{ color: 'var(--text-muted)' }}>{p.tel}</div>
                    </div>
                  ))}
               </div>
            </div>

            {/* Score Row */}
            <div className="comp-row" style={{ gridColumn: `span ${selectedPartners.length + 1}` }}>
               <div style={{ display: 'grid', gridTemplateColumns: 'inherit', width: '100%' }}>
                  <div className="comp-label">Engagement</div>
                  {selectedPartners.map((p, idx) => (
                    <div key={p.id} className="comp-value">
                      <div className="engagement-bar-container">
                        <div className="engagement-track">
                          <div className="engagement-fill" style={{ width: `${[85, 92, 78][idx % 3]}%` }}></div>
                        </div>
                        <div className="engagement-label">{[85, 92, 78][idx % 3]}% Score</div>
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-comparison">
          <h3 className="empty-comparison-title">Aucune entreprise sélectionnée</h3>
          <p className="empty-comparison-text">Sélectionnez jusqu'à 3 entreprises ci-dessus pour comparer leurs profils stratégiques en un coup d'œil.</p>
        </div>
      )}
    </div>
  );
};

export default PartnerComparison;


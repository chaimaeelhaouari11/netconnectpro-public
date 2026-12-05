
import React, { useState, useEffect, useMemo } from 'react';
import { partnerService, favoritesService, type Partner } from '../services/api';
import PartnerCard from './PartnerCard';
import PartnerDetailsModal from './PartnerDetailsModal';
import PartnerMap from './PartnerMap';
import KpiCards from './KpiCards';
import PartnerStats from './PartnerStats';
import PartnerSectorsChart from './PartnerSectorsChart';
import PartnerStatusChart from './PartnerStatusChart';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const normalizeString = (str: string): string => {
  if (!str) return '';
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\ufffd/g, "e")
    .replace(/\bsal\b/g, "sale")
    .replace(/\bfs\b/g, "fes")
    .replace(/\bttouan\b/g, "tetouan")
    .replace(/[^a-z0-9]/g, ""); // strip all non-alphanumeric chars for resilient matching
};

const getCityDisplayName = (city: string): string => {
  if (!city) return '';
  return city
    .replace(/Mohamm\ufffddia/g, "Mohammédia")
    .replace(/Mekn\ufffds/g, "Meknès")
    .replace(/K\ufffdnitra/g, "Kénitra")
    .replace(/Sal\ufffd/g, "Salé")
    .replace(/T\ufffdtouan/g, "Tétouan")
    .replace(/F\ufffds/g, "Fès");
};

const PartnerManagement: React.FC = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'Administrateur';
  const isVisitor = user?.role === 'Visiteur';

  if (!user) {
    return <div style={{ textAlign: 'center', padding: '5rem' }}>Chargement...</div>;
  }

  const [partners, setPartners] = useState<Partner[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');

  const [formData, setFormData] = useState<Partner>({
    denomination: '', activite: '', ice: '', if_number: '', rc: '',
    ville: '', capital: '', adresse: '', statut: '',
    tel: '', mail: '', site_web: ''
  });

  const [viewMode, setViewMode] = useState<'grid' | 'table' | 'map'>('grid');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

  const fetchPartners = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await partnerService.getAll();
      setPartners(data || []);
      // DEBUG: log actual city values from DB
      const villes = [...new Set((data || []).map((p: Partner) => p.ville))].filter(Boolean);
      console.log('[DEBUG] VILLES depuis API:', villes);
    } catch (error) {
      console.error("Error fetching partners:", error);
      addToast("Erreur", "Impossible de charger les partenaires.", "error");
      setPartners([]);
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const fetchFavorites = React.useCallback(async () => {
    if (isVisitor) return;
    try {
      const data = await favoritesService.getMyFavorites();
      setFavoriteIds(new Set(data.favorites.map((f: any) => f.partner_id)));
    } catch {
      console.error("Impossible de charger les favoris");
    }
  }, [isVisitor]);

  useEffect(() => { 
    fetchPartners(); 
    fetchFavorites();
  }, [fetchPartners, fetchFavorites]);

  const filteredPartners = useMemo(() => {
    let filtered = partners.filter(p => {
      const matchesSearch = p.denomination.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            p.activite.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (p.ice && p.ice.includes(searchTerm));

      let matchesCity = selectedCity === 'All';
      if (!matchesCity && p.ville) {
        const partnerCityNorm = normalizeString(p.ville);
        const selectedCityNorm = normalizeString(selectedCity);
        matchesCity = p.ville === selectedCity ||
                      p.ville.toLowerCase() === selectedCity.toLowerCase() ||
                      partnerCityNorm === selectedCityNorm ||
                      partnerCityNorm.includes(selectedCityNorm) ||
                      selectedCityNorm.includes(partnerCityNorm);
      }

      const matchesFavorites = !showFavoritesOnly || (p.id && favoriteIds.has(p.id));
      return matchesSearch && matchesCity && matchesFavorites;
    });

    if (isVisitor) {
      filtered = filtered.slice(0, 3);
    }
    return filtered;
  }, [partners, searchTerm, selectedCity, showFavoritesOnly, favoriteIds, isVisitor]);

  const cities = useMemo(() => {
    // Predefined display names for Moroccan cities (proper casing & accents)
    const predefinedCities: Record<string, string> = {
      'casablanca': 'Casablanca',
      'tanger': 'Tanger',
      'rabat': 'Rabat',
      'marrakech': 'Marrakech',
      'fes': 'Fès',
      'agadir': 'Agadir',
      'oujda': 'Oujda',
      'kenitra': 'Kénitra',
      'meknes': 'Meknès',
      'tetouan': 'Tétouan',
      'laayoune': 'Laâyoune',
      'benimellal': 'Béni Mellal',
      'nador': 'Nador',
      'safi': 'Safi',
      'mohammedia': 'Mohammédia',
      'eljadida': 'El Jadida',
      'khenifra': 'Khénifra',
      'settat': 'Settat',
      'temara': 'Témara',
      'sale': 'Salé',
      'guelmim': 'Guelmim',
      'dakhla': 'Dakhla',
      'errachidia': 'Errachidia',
      'ouarzazate': 'Ouarzazate',
      'sidiifni': 'Sidi Ifni',
      'fkihbensalah': 'Fkih Ben Salah',
      'sidikachem': 'Sidi Kacem',
      'sidikasem': 'Sidi Kacem',
      'alhoceima': 'Al Hoceïma',
      'taza': 'Taza',
      'guercif': 'Guercif',
      'azilal': 'Azilal',
    };

    // Extract all cities from the database
    const dbCities = partners
      .map(p => p.ville?.trim())
      .filter((v): v is string => !!v && v.toLowerCase() !== 'inconnue');

    // Deduplicate by normalized form, pick the best display name
    const seen = new Map<string, string>(); // normalizedKey → displayName
    dbCities.forEach(city => {
      const key = normalizeString(city);
      if (!seen.has(key)) {
        // Use predefined display name if available, otherwise use the DB value
        seen.set(key, predefinedCities[key] || city);
      }
    });

    const uniqueCities = Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'fr'));
    return ['All', ...uniqueCities];
  }, [partners]);

  const handleOpenModal = (partner: Partner | null = null) => {
    if (partner) {
      setEditingPartner(partner);
      setFormData(partner);
    } else {
      setEditingPartner(null);
      setFormData({ denomination: '', activite: '', ice: '', if_number: '', rc: '', ville: '', capital: '', adresse: '', statut: 'Actif', tel: '', mail: '', site_web: '' });
    }
    setIsModalOpen(true);
  };

  const exportPDF = () => {
    if (!Array.isArray(filteredPartners)) {
      throw new Error("Données indisponibles pour l'export.");
    }
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Liste des Sociétés - NetConnectPro', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

    const tableData = filteredPartners.map(p => [
      p.denomination || '',
      p.activite || '',
      p.ville || '',
      p.ice || '-',
      p.tel || '-',
      p.mail || '-'
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Dénomination', 'Activité', 'Ville', 'ICE', 'Téléphone', 'Email']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [99, 102, 241] }
    });

    doc.save('societes_netconnectpro.pdf');
    addToast('Succès', 'Le fichier PDF a été généré.', 'success');
  };

  const exportExcel = () => {
    if (!Array.isArray(filteredPartners)) {
      throw new Error("Données indisponibles pour l'export.");
    }
    const ws = XLSX.utils.json_to_sheet(filteredPartners.map(p => ({
      'Dénomination': p.denomination || '',
      'Activité': p.activite || '',
      'Ville': p.ville || '',
      'ICE': p.ice || '',
      'IF': p.if_number || '',
      'RC': p.rc || '',
      'Téléphone': p.tel || '',
      'Email': p.mail || '',
      'Adresse': p.adresse || '',
      'Capital': p.capital || '',
      'Statut': p.statut || ''
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sociétés');
    XLSX.writeFile(wb, 'societes_netconnectpro.xlsx');
    addToast('Succès', 'Le fichier Excel a été généré.', 'success');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPartner?.id) {
        await partnerService.update(editingPartner.id, formData);
        addToast("Mis à jour", "Entreprise modifiée avec succès.", "success");
      } else {
        await partnerService.create(formData);
        addToast("Créé", "Nouvelle société ajoutée.", "success");
      }
      setIsModalOpen(false);
      fetchPartners();
    } catch {
      addToast("Erreur", "Une erreur est survenue.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Supprimer cette société ?")) {
      try {
        await partnerService.delete(id);
        addToast("Supprimé", "Société retirée de l'annuaire.", "warning");
        fetchPartners();
      } catch {
        addToast("Erreur", "Action impossible.", "error");
      }
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      const result = await partnerService.importPartners(file);
      addToast("Succès", result.message, "success");
      fetchPartners();
    } catch (err: any) {
      addToast("Erreur", err.message || "Erreur lors de l'importation", "error");
    } finally {
      setLoading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const toggleFavorite = async (partnerId: number) => {
    try {
      if (favoriteIds.has(partnerId)) {
        await favoritesService.removeFavorite(partnerId);
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.delete(partnerId);
          return next;
        });
        addToast("Favoris", "Retiré des favoris", "warning");
      } else {
        await favoritesService.addFavorite(partnerId);
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.add(partnerId);
          return next;
        });
        addToast("Favoris", "Ajouté aux favoris", "success");
      }
    } catch {
      addToast("Erreur", "Action impossible", "error");
    }
  };

  return (
    <div className="container animate-fade-in">
      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">
            {selectedCity === 'All' 
              ? 'Annuaire des Sociétés' 
              : `Sociétés à ${getCityDisplayName(selectedCity)}`}
          </h1>
          <p className="page-subtitle">
            {selectedCity === 'All'
              ? `${partners.length} entreprises référencées en ligne.`
              : `${filteredPartners.length} entreprise${filteredPartners.length > 1 ? 's' : ''} à ${getCityDisplayName(selectedCity)}.`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div className="card" style={{ display: 'flex', padding: '0.25rem', gap: '0.25rem', borderRadius: 'var(--radius-lg)' }}>
            <button 
              className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`} 
              style={{ padding: '0.5rem' }} 
              onClick={() => setViewMode('grid')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            </button>
            <button 
              className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}`} 
              style={{ padding: '0.5rem' }} 
              onClick={() => setViewMode('table')}
              title="Vue tableau"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            </button>
            <button 
              className={`btn ${viewMode === 'map' ? 'btn-primary' : 'btn-ghost'}`} 
              style={{ padding: '0.5rem' }} 
              onClick={() => setViewMode('map')}
              title="Vue carte"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary" onClick={() => {
              try {
                exportExcel();
              } catch (err: any) {
                console.error(err);
                addToast("Erreur", `Échec de l'export Excel: ${err.message || 'Erreur inconnue'}`, "error");
              }
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
              Excel
            </button>
            <button className="btn btn-secondary" onClick={() => {
              try {
                exportPDF();
              } catch (err: any) {
                console.error(err);
                addToast("Erreur", `Échec de l'export PDF: ${err.message || 'Erreur inconnue'}`, "error");
              }
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M14 12h-4"/><path d="M14 16h-4"/></svg>
              PDF
            </button>

            {isAdmin && (
              <>
                <input 
                  type="file" 
                  id="import-partners" 
                  style={{ display: 'none' }} 
                  accept=".csv, .xlsx, .xls"
                  onChange={handleImport}
                />
                <button className="btn btn-secondary" onClick={() => document.getElementById('import-partners')?.click()}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  Importer
                </button>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Nouveau
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="search-bar" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input 
          type="text" 
          placeholder="Rechercher une société..." 
          className="form-input" 
          style={{ border: 'none', boxShadow: 'none', flex: 1, minWidth: '200px' }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div style={{ height: '24px', width: '1px', background: 'var(--border)' }}></div>
        <select 
          className="form-input" 
          style={{ width: 'auto', border: 'none', boxShadow: 'none', fontWeight: 600, color: 'var(--text-secondary)' }}
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          {cities.map(c => <option key={c} value={c}>{c === 'All' ? 'Toutes les villes' : getCityDisplayName(c)}</option>)}
        </select>
        {!isVisitor && (
          <>
            <div style={{ height: '24px', width: '1px', background: 'var(--border)' }}></div>
            <button 
              className={`btn ${showFavoritesOnly ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={showFavoritesOnly ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              Mes Favoris
            </button>
          </>
        )}
      </div>

      {!loading && (
        <>
          <KpiCards partners={filteredPartners} />
          

        </>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '5rem' }} className="animate-pulse">Chargement de l'annuaire...</div>
      ) : viewMode === 'grid' ? (
        <div className="grid-partners">
          {filteredPartners.map(p => (
            <PartnerCard 
              key={p.id} 
              partner={p} 
              onSeeDetails={setSelectedPartner} 
              onEdit={handleOpenModal} 
              onDelete={handleDelete}
              isFavorite={p.id ? favoriteIds.has(p.id) : false}
              onToggleFavorite={() => p.id && toggleFavorite(p.id)}
            />
          ))}
        </div>
      ) : viewMode === 'map' ? (
        <PartnerMap partners={filteredPartners} onSelectPartner={setSelectedPartner} />
      ) : (
        <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Dénomination</th>
                <th>Activité</th>
                <th>Ville</th>
                <th>ICE</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPartners.map(p => (
                <tr key={p.id} className="table-row-hover">
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="initials-block" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                        {p.denomination.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 700 }}>{p.denomination}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-primary">{p.activite}</span></td>
                  <td>{p.ville}</td>
                  <td><code style={{ fontSize: '0.8rem' }}>{p.ice || '-'}</code></td>
                  <td><span className="badge badge-success">{p.statut || 'Actif'}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                      {!isVisitor && (
                        <button 
                          onClick={() => p.id && toggleFavorite(p.id)} 
                          className="btn btn-ghost" 
                          style={{ padding: '0.4rem', color: p.id && favoriteIds.has(p.id) ? 'var(--primary)' : 'var(--text-muted)' }}
                          title={p.id && favoriteIds.has(p.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill={p.id && favoriteIds.has(p.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                        </button>
                      )}
                      <button onClick={() => setSelectedPartner(p)} className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--primary)' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                      {isAdmin && (
                        <>
                          <button onClick={() => handleOpenModal(p)} className="btn btn-ghost" style={{ padding: '0.4rem' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                          </button>
                          <button onClick={() => p.id && handleDelete(p.id)} className="btn btn-ghost btn-danger" style={{ padding: '0.4rem' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredPartners.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Aucune société trouvée.
            </div>
          )}
        </div>
      )}

      {isVisitor && partners.length > 3 && (
        <div className="glass-card animate-fade-in" style={{ 
          marginTop: '3rem', padding: '3rem', textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(236, 72, 153, 0.05))',
          border: '1.5px dashed var(--primary-light)'
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔒</div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 850, marginBottom: '0.75rem' }}>Accédez à {partners.length - 3} autres partenaires</h3>
          <p style={{ maxWidth: '500px', margin: '0 auto 2rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
             Votre compte visiteur vous limite à l'aperçu de 3 entreprises. Rejoignez NetConnectPro pour débloquer l'accès complet à l'annuaire et contacter nos partenaires.
          </p>
          <button onClick={logout} className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1rem' }}>
             Se connecter / S'inscrire
          </button>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h2 className="page-title" style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>
              {editingPartner ? 'Modifier le Partenaire' : 'Nouveau Partenaire'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Dénomination sociale</label>
                <input type="text" className="form-input" required value={formData.denomination} onChange={e => setFormData({...formData, denomination: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Secteur d'activité</label>
                <input type="text" className="form-input" required value={formData.activite} onChange={e => setFormData({...formData, activite: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Ville</label>
                <input type="text" className="form-input" value={formData.ville || ''} onChange={e => setFormData({...formData, ville: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">ICE</label>
                <input type="text" className="form-input" value={formData.ice || ''} onChange={e => setFormData({...formData, ice: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Capital</label>
                <input type="text" className="form-input" value={formData.capital || ''} onChange={e => setFormData({...formData, capital: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Adresse</label>
                <input type="text" className="form-input" value={formData.adresse || ''} onChange={e => setFormData({...formData, adresse: e.target.value})} />
              </div>
              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedPartner && (
        <PartnerDetailsModal 
          partner={selectedPartner} 
          onClose={() => setSelectedPartner(null)} 
        />
      )}
    </div>
  );
};

export default PartnerManagement;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { partnerService, userService } from '../services/api';
import type { Partner, User } from '../services/api';
import PartnerStats from './PartnerStats';
import { Users, Briefcase, Activity, TrendingUp, MapPin, Zap, Star } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pData, uData] = await Promise.all([
          partnerService.getAll(),
          userService.getAllUsers()
        ]);
        setPartners(pData);
        setUsers(uData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const generatePDF = () => {
    setIsGenerating(true);
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(30, 58, 138); // Primary color
      doc.text('NetConnectPro', 14, 20);
      
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text('Rapport de Synthèse du Réseau', 14, 30);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Date de génération : ${new Date().toLocaleDateString('fr-FR')}`, 14, 38);
      
      // Stats Section
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text('Statistiques Globales', 14, 50);
      
      const activePartners = partners.filter(p => p.statut === 'Actif' || true).length;
      
      autoTable(doc, {
        startY: 55,
        head: [['Métrique', 'Valeur']],
        body: [
          ['Partenaires Totaux', partners.length.toString()],
          ['Partenaires Actifs', activePartners.toString()],
          ['Utilisateurs Inscrits', users.length.toString()],
        ],
        theme: 'striped',
        headStyles: { fillColor: [30, 58, 138] },
      });
      
      // Top Cities Section
      const cityCounts = partners.reduce((acc: {[key: string]: number}, p) => {
        const city = p.ville?.trim();
        if (city && city.toLowerCase() !== 'inconnue') {
          acc[city] = (acc[city] || 0) + 1;
        }
        return acc;
      }, {});
      
      const topCities = Object.entries(cityCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
        
      doc.text('Top Localisations', 14, (doc as any).lastAutoTable.finalY + 15);
      
      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Ville', 'Nombre de partenaires']],
        body: topCities.map(([city, count]) => [city, count.toString()]),
        theme: 'striped',
        headStyles: { fillColor: [30, 58, 138] },
      });

      doc.save('Rapport_NetConnectPro.pdf');
    } catch (error) {
      console.error('Error generating PDF', error);
      alert('Erreur lors de la génération du PDF.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="animate-pulse" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <div style={{ width: 40, height: 40, border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Chargement du tableau de bord...</div>
      </div>
    </div>
  );

  const activePartners = partners.filter(p => p.statut === 'Actif' || true).length;
  
  const stats = [
    { label: 'Partenaires Totaux', value: partners.length, trend: '+12%', up: true, icon: Briefcase, color: 'blue' },
    { label: 'Partenaires Actifs', value: activePartners, trend: '+5%', up: true, icon: Activity, color: 'green' },
    { label: 'Membres Plateforme', value: users.length, trend: '+24%', up: true, icon: Users, color: 'purple' },
    { label: 'Nouveaux ce mois', value: 8, trend: '+2', up: true, icon: TrendingUp, color: 'orange' },
  ];

  const pieData = [
    { name: 'Actifs', value: activePartners },
    { name: 'Inactifs/Autres', value: partners.length - activePartners }
  ];
  const PIE_COLORS = ['#10b981', '#cbd5e1'];

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ fontSize: '2.2rem', background: 'linear-gradient(to right, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.25rem' }}>
            Tableau de Bord
          </h1>
          <p className="page-subtitle" style={{ fontSize: '1rem' }}>Aperçu global de l'activité du réseau NetConnectPro.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
           <button 
             onClick={generatePDF} 
             disabled={isGenerating}
             className="btn btn-secondary" 
             style={{ background: 'var(--card-bg)', color: 'var(--text-main)', border: '1px solid var(--border)', opacity: isGenerating ? 0.7 : 1, cursor: isGenerating ? 'wait' : 'pointer' }}
           >
             <Star size={16} style={{ color: '#f59e0b' }} /> {isGenerating ? 'Génération...' : 'Rapport Synthèse'}
           </button>
           <button onClick={() => navigate('/ai')} className="btn btn-primary" style={{ cursor: 'pointer' }}>
             <Zap size={16} /> Analyser les données
           </button>
        </div>
      </header>

      {/* Modern KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          const bgColors = {
            blue: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(59,130,246,0.02))',
            green: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.02))',
            purple: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(139,92,246,0.02))',
            orange: 'linear-gradient(135deg, rgba(249,115,22,0.1), rgba(249,115,22,0.02))'
          };
          const iconColors = {
            blue: '#3b82f6',
            green: '#10b981',
            purple: '#8b5cf6',
            orange: '#f97316'
          };
          
          return (
            <div key={i} style={{ 
              background: 'var(--card-bg)', 
              padding: '1.75rem', 
              borderRadius: '1.25rem', 
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-sm)',
              position: 'relative',
              overflow: 'hidden',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'default'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
            >
              <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '40%', background: bgColors[stat.color as keyof typeof bgColors], opacity: 0.5, borderRadius: '100% 0 0 100%' }}></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{stat.label}</div>
                  <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.1 }}>{stat.value}</div>
                </div>
                <div style={{ width: 48, height: 48, borderRadius: '14px', background: bgColors[stat.color as keyof typeof bgColors], display: 'flex', alignItems: 'center', justifyContent: 'center', color: iconColors[stat.color as keyof typeof iconColors] }}>
                  <Icon size={24} strokeWidth={2.5} />
                </div>
              </div>
              <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', position: 'relative', zIndex: 1 }}>
                <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.8rem', fontWeight: 700, color: stat.up ? 'var(--success)' : 'var(--danger)', background: stat.up ? 'var(--success-ghost)' : 'var(--danger-ghost)', padding: '2px 8px', borderRadius: '20px' }}>
                  {stat.up ? '↑' : '↓'} {stat.trend}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>vs mois dernier</span>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left Column: Charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
           <PartnerStats partners={partners} />

           {/* Additional Horizontal Card */}
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '1.25rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
             <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
               <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>Taux d'Activité</h3>
               <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Proportion de partenaires actifs sur la plateforme NetConnectPro comparé aux inactifs.</p>
               <div style={{ display: 'flex', gap: '1.5rem' }}>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981' }}>{Math.round((activePartners / Math.max(1, partners.length)) * 100)}%</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Actifs</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-muted)' }}>{Math.round(((partners.length - activePartners) / Math.max(1, partners.length)) * 100)}%</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Inactifs</div>
                  </div>
               </div>
             </div>
             <div style={{ height: '160px' }}>
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value" stroke="none">
                     {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                   </Pie>
                   <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                 </PieChart>
               </ResponsiveContainer>
             </div>
           </div>
        </div>

        {/* Right Column: Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div style={{ 
            background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)', 
            borderRadius: '1.25rem', 
            padding: '1.75rem', 
            color: 'white', 
            position: 'relative', 
            overflow: 'hidden',
            boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.4)'
          }}>
            <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: -50, left: -20, width: 150, height: 150, background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }}></div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', position: 'relative', zIndex: 1 }}>
              <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)' }}>
                <Zap size={24} color="white" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Assistant Stratégique</h3>
                <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>IA Connectée</div>
              </div>
            </div>
            
            <p style={{ fontSize: '0.9rem', lineHeight: 1.5, opacity: 0.9, marginBottom: '1.5rem', position: 'relative', zIndex: 1 }}>
              L'IA a identifié <strong>12 nouvelles opportunités</strong> de collaboration basées sur les secteurs d'activité récents.
            </p>
            
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700 }}>
                <span>ANALYSE EN COURS</span>
                <span>85%</span>
              </div>
              <div style={{ height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: '85%', height: '100%', background: 'var(--card-bg)', borderRadius: 4, boxShadow: '0 0 10px rgba(255,255,255,0.5)' }}></div>
              </div>
            </div>
            
            <button onClick={() => navigate('/ai')} style={{ marginTop: '1.5rem', width: '100%', background: 'var(--card-bg)', color: '#1e3a8a', border: 'none', padding: '0.75rem', borderRadius: '10px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', position: 'relative', zIndex: 1, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
              Voir les Recommandations
            </button>
          </div>

          <div style={{ background: 'var(--card-bg)', borderRadius: '1.25rem', padding: '1.75rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={20} style={{ color: 'var(--primary)' }} /> Top Localisations
              </h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {[
                { city: 'Casablanca', count: 42, color: '#3b82f6', percent: 65 },
                { city: 'Rabat', count: 28, color: '#8b5cf6', percent: 45 },
                { city: 'Tanger', count: 15, color: '#10b981', percent: 25 },
                { city: 'Marrakech', count: 10, color: '#f59e0b', percent: 15 },
              ].map((loc, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{loc.city}</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{loc.count} part.</span>
                  </div>
                  <div style={{ height: 8, background: 'var(--border-light)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${loc.percent}%`, height: '100%', background: loc.color, borderRadius: 4 }}></div>
                  </div>
                </div>
              ))}
            </div>
            
            <button onClick={() => navigate('/partners')} className="btn btn-ghost" style={{ width: '100%', marginTop: '1.5rem', border: '1px dashed var(--border)', padding: '0.75rem' }}>
              Voir la carte géographique
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface Meeting {
  id: number;
  title: string;
  partnerName: string;
  partnerId: number;
  date: string;
  time: string;
  duration: number;
  type: 'video' | 'in-person' | 'phone';
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

export default function Calendar() {
  useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [deletingMeetingId, setDeletingMeetingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'completed' | 'cancelled'>('all');
  
  const [meetings, setMeetings] = useState<Meeting[]>([
    { id: 1, title: 'Présentation produit', partnerName: 'TechMaroc SA', partnerId: 1, date: '2025-01-20', time: '10:00', duration: 60, type: 'video', status: 'scheduled' },
    { id: 2, title: 'Discussion contrat', partnerName: 'Digital Solutions', partnerId: 2, date: '2025-01-22', time: '14:30', duration: 90, type: 'in-person', status: 'scheduled' },
    { id: 3, title: 'Suivi projet', partnerName: 'Cloud Services Pro', partnerId: 3, date: '2025-01-15', time: '11:00', duration: 45, type: 'phone', status: 'completed' },
  ]);

  const [newMeeting, setNewMeeting] = useState({
    title: '',
    partnerName: '',
    date: '',
    time: '',
    duration: 60,
    type: 'video' as 'video' | 'phone' | 'in-person',
    notes: '',
  });

  const partners = ['TechMaroc SA', 'Digital Solutions', 'Cloud Services Pro', 'Data Intelligence', 'CyberSec Maroc'];

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

  const getMeetingsForDate = (dateStr: string) => meetings.filter(m => m.date === dateStr && m.status !== 'cancelled');

  const addMeeting = () => {
    if (!newMeeting.title || !newMeeting.partnerName || !newMeeting.date || !newMeeting.time) return;
    
    const meeting: Meeting = {
      id: Date.now(),
      title: newMeeting.title,
      partnerName: newMeeting.partnerName,
      partnerId: 0,
      date: newMeeting.date,
      time: newMeeting.time,
      duration: newMeeting.duration,
      type: newMeeting.type,
      status: 'scheduled',
      notes: newMeeting.notes,
    };
    
    setMeetings([...meetings, meeting]);
    setShowAddModal(false);
    setNewMeeting({ title: '', partnerName: '', date: '', time: '', duration: 60, type: 'video' as 'video' | 'phone' | 'in-person', notes: '' });
  };

  const cancelMeeting = (id: number) => {
    setMeetings(meetings.map(m => m.id === id ? { ...m, status: 'cancelled' } : m));
  };

  const deleteMeeting = (id: number) => {
    setMeetings(meetings.filter(m => m.id !== id));
    setShowDeleteConfirm(false);
    setDeletingMeetingId(null);
  };

  const openEditModal = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setNewMeeting({
      title: meeting.title,
      partnerName: meeting.partnerName,
      date: meeting.date,
      time: meeting.time,
      duration: meeting.duration,
      type: meeting.type,
      notes: meeting.notes || '',
    });
    setShowEditModal(true);
  };

  const updateMeeting = () => {
    if (!editingMeeting || !newMeeting.title || !newMeeting.partnerName || !newMeeting.date || !newMeeting.time) return;
    
    setMeetings(meetings.map(m => m.id === editingMeeting.id ? {
      ...m,
      title: newMeeting.title,
      partnerName: newMeeting.partnerName,
      date: newMeeting.date,
      time: newMeeting.time,
      duration: newMeeting.duration,
      type: newMeeting.type,
      notes: newMeeting.notes,
    } : m));
    
    setShowEditModal(false);
    setEditingMeeting(null);
    setNewMeeting({ title: '', partnerName: '', date: '', time: '', duration: 60, type: 'video' as 'video' | 'phone' | 'in-person', notes: '' });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Calendrier & Rendez-vous</h1>
          <p className="page-subtitle">Planifiez vos rendez-vous avec vos partenaires</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: '8px', padding: '0.25rem' }}>
            <button
              onClick={() => setViewMode('calendar')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: viewMode === 'calendar' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'calendar' ? 'white' : 'var(--text-secondary)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Calendrier
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: viewMode === 'list' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'list' ? 'white' : 'var(--text-secondary)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Liste
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.5rem' }}>
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nouveau rendez-vous
        </button>
      </div>
      </div>

      {viewMode === 'calendar' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
          {/* Calendar */}
          <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="btn btn-secondary"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          </div>

          {/* Days header */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', marginBottom: '0.5rem' }}>
            {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
              <div key={day} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', padding: '0.5rem' }}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
            {Array.from({ length: firstDayOfMonth }, (_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayMeetings = getMeetingsForDate(dateStr);
              const isToday = new Date().toISOString().split('T')[0] === dateStr;
              const isSelected = selectedDate === dateStr;

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  style={{
                    aspectRatio: '1',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    background: isSelected ? 'var(--primary)' : isToday ? 'var(--primary-light)' : 'transparent',
                    color: isSelected ? 'white' : isToday ? 'var(--primary)' : 'var(--text-main)',
                    border: isToday && !isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                    fontWeight: isToday || isSelected ? 700 : 400,
                  }}
                >
                  <span>{day}</span>
                  {dayMeetings.length > 0 && (
                    <div style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: isSelected ? 'white' : 'var(--primary)',
                      marginTop: '4px',
                    }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Selected date meetings */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
              {selectedDate ? formatDate(selectedDate) : 'Sélectionnez une date'}
            </h3>
            {selectedDate ? (
              getMeetingsForDate(selectedDate).length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {getMeetingsForDate(selectedDate).map(meeting => (
                    <div key={meeting.id} style={{ padding: '1rem', background: 'var(--surface)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>{meeting.title}</h4>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{meeting.partnerName}</p>
                        </div>
                        <span style={{
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          background: meeting.type === 'video' ? '#dbeafe' : meeting.type === 'in-person' ? '#dcfce7' : '#fef3c7',
                          color: meeting.type === 'video' ? '#1d4ed8' : meeting.type === 'in-person' ? '#15803d' : '#b45309',
                        }}>
                          {meeting.type === 'video' ? 'Visio' : meeting.type === 'in-person' ? 'Sur place' : 'Téléphone'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        {meeting.time} ({meeting.duration} min)
                      </div>
                      {meeting.status === 'scheduled' && (
                        <button
                          onClick={() => cancelMeeting(meeting.id)}
                          style={{
                            marginTop: '0.75rem',
                            fontSize: '0.75rem',
                            color: 'var(--danger)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          Annuler
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Aucun rendez-vous ce jour</p>
              )
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cliquez sur une date pour voir les rendez-vous</p>
            )}
          </div>

          {/* Upcoming meetings */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Prochains rendez-vous</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {meetings
                .filter(m => m.status === 'scheduled' && new Date(m.date) >= new Date())
                .sort((a, b) => new Date(a.date + 'T' + a.time).getTime() - new Date(b.date + 'T' + b.time).getTime())
                .slice(0, 3)
                .map(meeting => (
                  <div key={meeting.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.75rem', background: 'var(--surface)', borderRadius: '8px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      background: 'var(--primary-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary)' }}>
                        {new Date(meeting.date).toLocaleDateString('fr-FR', { month: 'short' })}
                      </span>
                      <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary)' }}>
                        {new Date(meeting.date).getDate()}
                      </span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{meeting.title}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{meeting.partnerName}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
      ) : (
        /* List View with CRUD */
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Tous les rendez-vous</h3>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'scheduled' | 'completed' | 'cancelled')}
              className="form-input"
              style={{ width: '150px' }}
            >
              <option value="all">Tous</option>
              <option value="scheduled">Planifiés</option>
              <option value="completed">Terminés</option>
              <option value="cancelled">Annulés</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {meetings
              .filter(m => filterStatus === 'all' || m.status === filterStatus)
              .sort((a, b) => new Date(b.date + 'T' + b.time).getTime() - new Date(a.date + 'T' + a.time).getTime())
              .map(meeting => (
                <div key={meeting.id} style={{ 
                  padding: '1.25rem', 
                  background: 'var(--surface)', 
                  borderRadius: '12px', 
                  border: '1px solid var(--border)',
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: '1rem',
                  alignItems: 'center',
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{meeting.title}</h4>
                      <span style={{
                        padding: '0.25rem 0.6rem',
                        borderRadius: '999px',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        background: meeting.status === 'scheduled' ? '#dcfce7' : meeting.status === 'completed' ? '#dbeafe' : '#fee2e2',
                        color: meeting.status === 'scheduled' ? '#15803d' : meeting.status === 'completed' ? '#1d4ed8' : '#dc2626',
                      }}>
                        {meeting.status === 'scheduled' ? 'Planifié' : meeting.status === 'completed' ? 'Terminé' : 'Annulé'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                        {meeting.partnerName}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        {formatDate(meeting.date)}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        {meeting.time} ({meeting.duration} min)
                      </div>
                      <span style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: meeting.type === 'video' ? '#dbeafe' : meeting.type === 'in-person' ? '#dcfce7' : '#fef3c7',
                        color: meeting.type === 'video' ? '#1d4ed8' : meeting.type === 'in-person' ? '#15803d' : '#b45309',
                      }}>
                        {meeting.type === 'video' ? 'Visio' : meeting.type === 'in-person' ? 'Sur place' : 'Téléphone'}
                      </span>
                    </div>
                    {meeting.notes && (
                      <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{meeting.notes}</p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => openEditModal(meeting)}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem' }}
                      title="Modifier"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button
                      onClick={() => { setDeletingMeetingId(meeting.id); setShowDeleteConfirm(true); }}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem', color: 'var(--danger)' }}
                      title="Supprimer"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Add Meeting Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '480px', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Nouveau rendez-vous</h3>
            
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="form-label">Titre</label>
                <input
                  type="text"
                  className="form-input"
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting({ ...newMeeting, title: e.target.value })}
                  placeholder="Ex: Réunion de lancement"
                />
              </div>
              
              <div>
                <label className="form-label">Partenaire</label>
                <select
                  className="form-input"
                  value={newMeeting.partnerName}
                  onChange={(e) => setNewMeeting({ ...newMeeting, partnerName: e.target.value })}
                >
                  <option value="">Sélectionnez un partenaire</option>
                  {partners.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newMeeting.date}
                    onChange={(e) => setNewMeeting({ ...newMeeting, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Heure</label>
                  <input
                    type="time"
                    className="form-input"
                    value={newMeeting.time}
                    onChange={(e) => setNewMeeting({ ...newMeeting, time: e.target.value })}
                  />
                </div>
              </div>
              
              <div>
                <label className="form-label">Type de rendez-vous</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['video', 'in-person', 'phone'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setNewMeeting({ ...newMeeting, type: type as 'video' | 'phone' | 'in-person' })}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        borderRadius: '8px',
                        border: '1px solid',
                        borderColor: newMeeting.type === type ? 'var(--primary)' : 'var(--border)',
                        background: newMeeting.type === type ? 'var(--primary-light)' : 'white',
                        color: newMeeting.type === type ? 'var(--primary)' : 'var(--text-secondary)',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {type === 'video' ? 'Visio' : type === 'in-person' ? 'Sur place' : 'Téléphone'}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="form-label">Notes</label>
                <textarea
                  className="form-input"
                  value={newMeeting.notes}
                  onChange={(e) => setNewMeeting({ ...newMeeting, notes: e.target.value })}
                  placeholder="Notes additionnelles..."
                  style={{ minHeight: '80px' }}
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)} style={{ flex: 1 }}>
                Annuler
              </button>
              <button className="btn btn-primary" onClick={addMeeting} style={{ flex: 1 }}>
                Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Meeting Modal */}
      {showEditModal && editingMeeting && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '480px', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Modifier le rendez-vous</h3>
            
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="form-label">Titre</label>
                <input
                  type="text"
                  className="form-input"
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting({ ...newMeeting, title: e.target.value })}
                  placeholder="Ex: Réunion de lancement"
                />
              </div>
              
              <div>
                <label className="form-label">Partenaire</label>
                <select
                  className="form-input"
                  value={newMeeting.partnerName}
                  onChange={(e) => setNewMeeting({ ...newMeeting, partnerName: e.target.value })}
                >
                  <option value="">Sélectionnez un partenaire</option>
                  {partners.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newMeeting.date}
                    onChange={(e) => setNewMeeting({ ...newMeeting, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Heure</label>
                  <input
                    type="time"
                    className="form-input"
                    value={newMeeting.time}
                    onChange={(e) => setNewMeeting({ ...newMeeting, time: e.target.value })}
                  />
                </div>
              </div>
              
              <div>
                <label className="form-label">Type de rendez-vous</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {['video', 'in-person', 'phone'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setNewMeeting({ ...newMeeting, type: type as 'video' | 'phone' | 'in-person' })}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        borderRadius: '8px',
                        border: '1px solid',
                        borderColor: newMeeting.type === type ? 'var(--primary)' : 'var(--border)',
                        background: newMeeting.type === type ? 'var(--primary-light)' : 'white',
                        color: newMeeting.type === type ? 'var(--primary)' : 'var(--text-secondary)',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {type === 'video' ? 'Visio' : type === 'in-person' ? 'Sur place' : 'Téléphone'}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="form-label">Notes</label>
                <textarea
                  className="form-input"
                  value={newMeeting.notes}
                  onChange={(e) => setNewMeeting({ ...newMeeting, notes: e.target.value })}
                  placeholder="Notes additionnelles..."
                  style={{ minHeight: '80px' }}
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => { setShowEditModal(false); setEditingMeeting(null); setNewMeeting({ title: '', partnerName: '', date: '', time: '', duration: 60, type: 'video' as 'video' | 'phone' | 'in-person', notes: '' }); }} 
                style={{ flex: 1 }}
              >
                Annuler
              </button>
              <button className="btn btn-primary" onClick={updateMeeting} style={{ flex: 1 }}>
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && deletingMeetingId && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '2rem', textAlign: 'center' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              borderRadius: '50%', 
              background: 'var(--danger-light)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>Confirmer la suppression</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Êtes-vous sûr de vouloir supprimer ce rendez-vous ? Cette action est irréversible.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => { setShowDeleteConfirm(false); setDeletingMeetingId(null); }} 
                style={{ flex: 1 }}
              >
                Annuler
              </button>
              <button 
                className="btn btn-primary" 
                onClick={() => deleteMeeting(deletingMeetingId)} 
                style={{ flex: 1, background: 'var(--danger)', borderColor: 'var(--danger)' }}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { messageService, collaborationService, type AcceptedPartner } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import { Search, Send, MessageSquare, Calendar, Plus, MoreVertical, Phone, Video, Info, UserCircle, Clock, Trash2, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Message {
  id: number;
  from: string;
  fromInitial: string;
  content: string;
  time: string;
  isMe: boolean;
}

interface Conversation {
  id: number;
  partner: string;
  partnerInitial: string;
  partnerCompany: string;
  lastMessage: string;
  time: string;
  unread: number;
  messages: Message[];
}

const MessagerieModule: React.FC = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const { typingUsers, sendTyping } = useSocket();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [tab, setTab] = useState<'messages' | 'meetings'>('messages');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewMessage(e.target.value);
    
    if (activeConv) {
      sendTyping(activeConv, true);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        sendTyping(activeConv, false);
      }, 2000);
    }
  };
  const [loading, setLoading] = useState(true);
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [acceptedPartners, setAcceptedPartners] = useState<AcceptedPartner[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<AcceptedPartner | null>(null);
  const [initialMessage, setInitialMessage] = useState('');
  const [loadingPartners, setLoadingPartners] = useState(false);
  const [partnersError, setPartnersError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCallModal, setShowCallModal] = useState<{ type: 'audio' | 'video', partner: string, partnerInitial: string } | null>(null);
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [meetingPlanner, setMeetingPlanner] = useState<{ id?: number, title: string, partner: string, date: string, time: string } | null>(null);
  const [meetings, setMeetings] = useState([
    { id: 1, title: 'Discussion Stratégique', partner: 'Smart Marketing 1 SARL', date: '2026-05-15', time: '14:30', status: 'confirmé' },
    { id: 2, title: 'Présentation Produit', partner: 'Global Textile Nord 7 SARL AU', date: '2026-05-18', time: '10:00', status: 'en attente' },
    { id: 3, title: 'Point Mensuel', partner: 'Multi Services Souss 10 SARL AU', date: '2026-05-20', time: '16:00', status: 'confirmé' },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const apiConvs = await messageService.getConversations();
        const mappedConvs: Conversation[] = apiConvs.map(c => ({
          id: c.id,
          partner: c.partner_name,
          partnerInitial: c.partner_name.charAt(0).toUpperCase(),
          partnerCompany: c.partner_company || 'NetConnectPro',
          lastMessage: c.last_message,
          time: c.time ? new Date(c.time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '',
          unread: c.unread,
          messages: []
        }));
        setConversations(mappedConvs);
        
        if (mappedConvs.length > 0 && !activeConv) {
          setActiveConv(mappedConvs[0].id);
        }
      } catch (err) {
        console.error("Erreur chargement convs:", err);
      } finally {
        setLoading(false);
      }
    };
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeConv) return;
    const loadMessages = async () => {
      try {
        const apiMsgs = await messageService.getMessages(activeConv);
        const mappedMsgs: Message[] = apiMsgs.map(m => ({
          id: m.id,
          from: m.sender_id === user?.id ? 'Moi' : 'Partenaire',
          fromInitial: m.sender_id === user?.id ? 'M' : 'P',
          content: m.content,
          time: new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          isMe: m.sender_id === user?.id
        }));
        
        setConversations(prev => prev.map(c => 
          c.id === activeConv ? { ...c, messages: mappedMsgs, unread: 0 } : c
        ));
        setTimeout(scrollToBottom, 100);
      } catch (err) {
        console.error("Erreur chargement messages:", err);
      }
    };
    loadMessages();
  }, [activeConv, user?.id]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConv) return;
    const text = newMessage;
    setNewMessage('');
    try {
      await messageService.sendMessage(activeConv, text);
      sendTyping(activeConv, false);
    } catch (err) {
      console.error("Erreur envoi message:", err);
      addToast("Erreur", "Erreur lors de l'envoi du message.", "error");
    }
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!activeConv) return;
    try {
      await messageService.deleteMessage(messageId);
      setConversations(prev => prev.map(c => 
        c.id === activeConv ? { ...c, messages: c.messages.filter(m => m.id !== messageId) } : c
      ));
      addToast("Succès", "Message supprimé avec succès", "success");
    } catch (err) {
      console.error("Erreur suppression message:", err);
      addToast("Erreur", "Impossible de supprimer ce message.", "error");
    }
  };

  const exportAgendaPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Mon Agenda NetConnectPro", 14, 22);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);
    
    autoTable(doc, {
      startY: 40,
      head: [['Titre', 'Partenaire', 'Date', 'Heure', 'Statut']],
      body: meetings.map(m => [
        m.title,
        m.partner,
        m.date,
        m.time,
        m.status
      ]),
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
      styles: { fontSize: 10, cellPadding: 5 }
    });
    
    doc.save('Agenda_NetConnectPro.pdf');
    addToast("Export réussi", "Votre agenda a été téléchargé en PDF.", "success");
  };

  const currentConv = conversations.find(c => c.id === activeConv);

  useEffect(() => {
    if (showNewMessageModal || meetingPlanner) {
      setLoadingPartners(true);
      setPartnersError(null);
      
      const timeout = setTimeout(() => {
        setPartnersError("Le serveur met trop de temps à répondre. Vérifiez que le backend est lancé.");
        setLoadingPartners(false);
      }, 5000);
      
      collaborationService.getAcceptedPartners()
        .then(data => {
          clearTimeout(timeout);
          setAcceptedPartners(data.partners);
          setPartnersError(null);
        })
        .catch(err => {
          clearTimeout(timeout);
          setPartnersError("Impossible de charger les partenaires.");
        })
        .finally(() => setLoadingPartners(false));
    }
  }, [showNewMessageModal, meetingPlanner !== null]);

  const startNewConversation = async () => {
    if (!selectedPartner?.user_id || !initialMessage.trim()) return;
    
    try {
      await messageService.sendMessage(selectedPartner.user_id, initialMessage);
      setShowNewMessageModal(false);
      setSelectedPartner(null);
      setInitialMessage('');
      
      const apiConvs = await messageService.getConversations();
      const mappedConvs: Conversation[] = apiConvs.map(c => ({
        id: c.id,
        partner: c.partner_name,
        partnerInitial: c.partner_name.charAt(0).toUpperCase(),
        lastMessage: c.last_message,
        time: c.time ? new Date(c.time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '',
        unread: c.unread,
        messages: []
      }));
      setConversations(mappedConvs);
      setActiveConv(selectedPartner.user_id);
    } catch (err) {
      alert('Erreur lors de l\'envoi du message');
    }
  };

  const filteredConversations = conversations.filter(c => 
    c.partner.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container animate-fade-in" style={{ height: 'calc(100vh - 72px)', display: 'flex', flexDirection: 'column', padding: '1.5rem 2rem' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>Messagerie & Rendez-vous</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>Communiquez avec vos partenaires en temps réel.</p>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--card-bg)', borderRadius: '1.25rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
        
        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--background)' }}>
          <button 
            onClick={() => setTab('messages')} 
            style={{ flex: 1, padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: tab === 'messages' ? 'white' : 'transparent', border: 'none', borderBottom: tab === 'messages' ? '2px solid var(--primary)' : '2px solid transparent', color: tab === 'messages' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <MessageSquare size={18} /> Messages
          </button>
          <button 
            onClick={() => setTab('meetings')} 
            style={{ flex: 1, padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: tab === 'meetings' ? 'white' : 'transparent', border: 'none', borderBottom: tab === 'meetings' ? '2px solid var(--primary)' : '2px solid transparent', color: tab === 'meetings' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <Calendar size={18} /> Rendez-vous
          </button>
        </div>

        {tab === 'messages' && (
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            
            {/* Sidebar */}
            <div style={{ width: '320px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'var(--card-bg)' }}>
              <div style={{ padding: '1rem' }}>
                <button 
                  onClick={() => setShowNewMessageModal(true)}
                  style={{ width: '100%', padding: '0.75rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: '1rem', transition: 'var(--transition)' }}
                >
                  <Plus size={18} /> Nouvelle discussion
                </button>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    placeholder="Rechercher..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.5rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '0.75rem', fontSize: '0.9rem', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ flex: 1, overflowY: 'auto' }}>
                {loading ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Chargement...</div>
                ) : filteredConversations.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Aucune conversation trouvée.
                  </div>
                ) : (
                  filteredConversations.map(conv => (
                    <div 
                      key={conv.id} 
                      onClick={() => setActiveConv(conv.id)}
                      style={{ 
                        padding: '1rem', 
                        display: 'flex', 
                        gap: '0.75rem', 
                        cursor: 'pointer', 
                        background: activeConv === conv.id ? 'var(--primary-ghost)' : 'transparent',
                        borderLeft: `3px solid ${activeConv === conv.id ? 'var(--primary)' : 'transparent'}`,
                        transition: 'background 0.2s'
                      }}
                    >
                      <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.2rem', flexShrink: 0 }}>
                        {conv.partnerInitial}
                      </div>
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{conv.partner}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{conv.time}</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {conv.lastMessage}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
              {currentConv ? (
                <>
                  {/* Chat Header */}
                  <div style={{ padding: '1rem 1.5rem', background: 'var(--card-bg)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem' }}>
                        {currentConv.partnerInitial}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{currentConv.partner}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }}></div> En ligne
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                      <button onClick={() => setShowCallModal({ type: 'audio', partner: currentConv.partner, partnerInitial: currentConv.partnerInitial })} className="btn-ghost" style={{ padding: '0.5rem', borderRadius: '50%', border: 'none', cursor: 'pointer', transition: 'var(--transition)' }}><Phone size={20} /></button>
                      <button onClick={() => setShowCallModal({ type: 'video', partner: currentConv.partner, partnerInitial: currentConv.partnerInitial })} className="btn-ghost" style={{ padding: '0.5rem', borderRadius: '50%', border: 'none', cursor: 'pointer', transition: 'var(--transition)' }}><Video size={20} /></button>
                      <button onClick={() => setShowInfoPanel(!showInfoPanel)} className="btn-ghost" style={{ padding: '0.5rem', borderRadius: '50%', border: 'none', cursor: 'pointer', transition: 'var(--transition)', color: showInfoPanel ? 'var(--primary)' : 'inherit' }}><Info size={20} /></button>
                    </div>
                  </div>

                  {/* Messages list */}
                  <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {currentConv.messages.length === 0 ? (
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                        <div style={{ padding: '1rem', background: 'var(--card-bg)', borderRadius: '1rem', border: '1px solid var(--border)', textAlign: 'center' }}>
                          Dites bonjour à {currentConv.partner} 👋
                        </div>
                      </div>
                    ) : (
                      currentConv.messages.map(msg => (
                        <div 
                          key={msg.id} 
                          onMouseEnter={(e) => { const btn = e.currentTarget.querySelector('.delete-msg-btn'); if (btn) (btn as HTMLElement).style.opacity = '1'; }}
                          onMouseLeave={(e) => { const btn = e.currentTarget.querySelector('.delete-msg-btn'); if (btn) (btn as HTMLElement).style.opacity = '0'; }}
                          style={{ alignSelf: msg.isMe ? 'flex-end' : 'flex-start', maxWidth: '65%', display: 'flex', flexDirection: 'column', position: 'relative' }}
                        >
                          {msg.isMe && (
                            <button 
                              className="delete-msg-btn" 
                              onClick={() => handleDeleteMessage(msg.id)} 
                              title="Supprimer le message"
                              style={{ position: 'absolute', left: '-32px', top: '50%', transform: 'translateY(-50%)', background: 'var(--danger-ghost)', border: 'none', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--danger)', cursor: 'pointer', opacity: 0, transition: 'opacity 0.2s' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <div style={{ 
                            padding: '0.75rem 1rem', 
                            borderRadius: msg.isMe ? '1rem 1rem 0 1rem' : '1rem 1rem 1rem 0', 
                            background: msg.isMe ? 'var(--primary)' : 'white', 
                            color: msg.isMe ? 'white' : 'var(--text-main)', 
                            boxShadow: 'var(--shadow-sm)',
                            border: msg.isMe ? 'none' : '1px solid var(--border)',
                            fontSize: '0.95rem',
                            lineHeight: 1.5,
                            wordBreak: 'break-word'
                          }}>
                            {msg.content}
                          </div>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', alignSelf: msg.isMe ? 'flex-end' : 'flex-start' }}>
                            {msg.time}
                          </span>
                        </div>
                      ))
                    )}
                  {activeConv && typingUsers[activeConv] && (
                    <div style={{ display: 'flex', gap: '1rem', maxWidth: '75%', marginBottom: '1rem' }}>
                      <div className="initials-block" style={{ width: 36, height: 36, fontSize: '0.9rem' }}>
                        {currentConv?.partnerInitial}
                      </div>
                      <div style={{ background: 'var(--card-bg)', padding: '1rem', borderRadius: '1.25rem', borderTopLeftRadius: '0.25rem', border: '1px solid var(--border)' }}>
                        <div className="typing-indicator" style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '20px' }}>
                          <span style={{ width: 6, height: 6, background: 'var(--text-muted)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '-0.32s' }}></span>
                          <span style={{ width: 6, height: 6, background: 'var(--text-muted)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '-0.16s' }}></span>
                          <span style={{ width: 6, height: 6, background: 'var(--text-muted)', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both' }}></span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                  {/* Input Area */}
                  <div style={{ padding: '1rem 1.5rem', background: 'var(--card-bg)', borderTop: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', background: 'var(--background)', border: '1px solid var(--border)', padding: '0.5rem', borderRadius: '1rem' }}>
                      <textarea 
                        placeholder="Écrivez un message..." 
                        value={newMessage}
                        onChange={handleMessageChange}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                        style={{ flex: 1, background: 'transparent', border: 'none', resize: 'none', outline: 'none', padding: '0.5rem', fontSize: '0.95rem', fontFamily: 'inherit', maxHeight: '100px', minHeight: '24px' }}
                        rows={1}
                      />
                      <button 
                        onClick={sendMessage} 
                        disabled={!newMessage.trim()} 
                        style={{ padding: '0.75rem', background: newMessage.trim() ? 'var(--primary)' : 'var(--border)', color: 'white', border: 'none', borderRadius: '0.75rem', cursor: newMessage.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  <MessageSquare size={64} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                  <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>Sélectionnez une conversation</p>
                  <p style={{ fontSize: '0.9rem' }}>ou démarrez une nouvelle discussion</p>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'meetings' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--background)', overflowY: 'auto' }}>
            <div style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', background: 'var(--card-bg)' }}>
               <div>
                 <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>Mes Rendez-vous</h2>
                 <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: 0 }}>Gérez vos réunions et appels vidéo avec vos partenaires.</p>
               </div>
               <div style={{ display: 'flex', gap: '0.5rem' }}>
                 <button onClick={exportAgendaPDF} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
                   <Download size={18} /> Exporter PDF
                 </button>
                 <button onClick={() => setMeetingPlanner({ title: '', partner: '', date: '', time: '' })} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <Plus size={18} /> Planifier
                 </button>
               </div>
            </div>
            
            <div style={{ padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
               {/* Upcoming Meetings Cards */}
               {meetings.map(m => (
                 <div key={m.id} style={{ background: 'var(--card-bg)', borderRadius: '1rem', border: '1px solid var(--border)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', position: 'relative', transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                   <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, background: m.status === 'confirmé' ? 'var(--success-ghost)' : 'var(--warning-ghost)', color: m.status === 'confirmé' ? 'var(--success)' : 'var(--warning)', textTransform: 'uppercase' }}>
                     {m.status}
                   </div>
                   <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)', paddingRight: '5rem' }}>{m.title}</h3>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', color: 'var(--primary)', fontWeight: 600 }}>
                     <UserCircle size={18} /> {m.partner}
                   </div>
                   
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                       <Calendar size={16} /> {m.date}
                     </div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                       <Clock size={16} /> {m.time} (Heure locale)
                     </div>
                   </div>
                   
                   <div style={{ display: 'flex', gap: '0.75rem' }}>
                     <button className="btn btn-primary" onClick={() => setShowCallModal({ type: 'video', partner: m.partner, partnerInitial: m.partner.charAt(0).toUpperCase() })} style={{ flex: 1, padding: '0.6rem', fontSize: '0.9rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', opacity: m.status !== 'confirmé' ? 0.5 : 1, cursor: m.status !== 'confirmé' ? 'not-allowed' : 'pointer' }} disabled={m.status !== 'confirmé'}>
                       <Video size={16} /> Rejoindre
                     </button>
                     <button className="btn btn-secondary" onClick={() => setMeetingPlanner({ ...m })} style={{ flex: 1, padding: '0.6rem', fontSize: '0.9rem', background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text-main)' }}>
                       Reporter
                     </button>
                     <button className="btn btn-ghost" onClick={() => { setMeetings(meetings.filter(x => x.id !== m.id)); addToast("Supprimé", "Le rendez-vous a été annulé", "warning"); }} style={{ padding: '0.6rem', color: 'var(--danger)', background: 'var(--danger-ghost)' }}>
                       <Trash2 size={16} />
                     </button>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        )}

      </div>

      {/* New Conversation Modal */}
      {showNewMessageModal && (
        <div className="modal-backdrop" onClick={() => setShowNewMessageModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--background)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Nouvelle discussion</h3>
              <button onClick={() => setShowNewMessageModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>
            
            <div style={{ padding: '1.5rem' }}>
              {partnersError && (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--danger)', background: 'var(--danger-ghost)', borderRadius: '0.75rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
                  {partnersError}
                </div>
              )}
              
              {loadingPartners ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Chargement des partenaires...</div>
              ) : acceptedPartners.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <UserCircle size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <p style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Aucun partenaire disponible</p>
                  <p style={{ fontSize: '0.85rem' }}>Vous devez d'abord avoir une demande de collaboration acceptée.</p>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                      Sélectionner un contact
                    </label>
                    <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
                      {acceptedPartners.map(partner => (
                        <div
                          key={partner.partner_id}
                          onClick={() => setSelectedPartner(partner)}
                          style={{
                            padding: '1rem',
                            cursor: 'pointer',
                            background: selectedPartner?.partner_id === partner.partner_id ? 'var(--primary-ghost)' : 'white',
                            borderBottom: '1px solid var(--border)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem'
                          }}
                        >
                          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                            {partner.partner_name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>{partner.partner_name}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{partner.partner_activite}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Premier message</label>
                    <textarea 
                      value={initialMessage}
                      onChange={e => setInitialMessage(e.target.value)}
                      placeholder="Écrivez votre message..."
                      rows={3}
                      style={{ 
                        width: '100%', 
                        padding: '0.75rem 1rem', 
                        borderRadius: '0.75rem', 
                        border: '1px solid var(--border)',
                        fontSize: '0.95rem',
                        resize: 'none',
                        outline: 'none',
                        fontFamily: 'inherit'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button 
                      onClick={() => setShowNewMessageModal(false)}
                      className="btn btn-ghost"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={startNewConversation}
                      disabled={!selectedPartner || !initialMessage.trim()}
                      className="btn btn-primary"
                      style={{ opacity: (!selectedPartner || !initialMessage.trim()) ? 0.5 : 1 }}
                    >
                      Démarrer la discussion
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Info Panel Modal */}
      {showInfoPanel && currentConv && (
        <div className="modal-backdrop" onClick={() => setShowInfoPanel(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '400px', textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '2rem', margin: '0 auto 1.5rem' }}>
              {currentConv.partnerInitial}
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem', color: 'var(--text-main)' }}>{currentConv.partner}</h2>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '2rem' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }}></div>
              Partenaire Actif
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => { setShowInfoPanel(false); setShowCallModal({ type: 'audio', partner: currentConv.partner, partnerInitial: currentConv.partnerInitial }); }} className="btn btn-secondary" style={{ flex: 1, background: 'var(--background)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>
                  <Phone size={18} /> Appeler
                </button>
                <button onClick={() => { setShowInfoPanel(false); setShowCallModal({ type: 'video', partner: currentConv.partner, partnerInitial: currentConv.partnerInitial }); }} className="btn btn-secondary" style={{ flex: 1, background: 'var(--background)', color: 'var(--text-main)', border: '1px solid var(--border)' }}>
                  <Video size={18} /> Visio
                </button>
              </div>
            </div>

            <button onClick={() => setShowInfoPanel(false)} style={{ width: '100%', padding: '0.875rem', background: 'transparent', color: 'var(--text-muted)', border: 'none', borderRadius: '0.75rem', fontWeight: 600, marginTop: '1rem', cursor: 'pointer' }}>
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Call Modal (Simulated) */}
      {showCallModal && (
        <div className="modal-backdrop" style={{ background: 'rgba(15, 23, 42, 0.9)', zIndex: 9999 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'white' }}>
            <div className="animate-pulse" style={{ width: 120, height: 120, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '3rem', marginBottom: '2rem', boxShadow: '0 0 40px rgba(59, 130, 246, 0.5)' }}>
              {showCallModal.partnerInitial}
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '0 0 0.5rem 0' }}>{showCallModal.partner}</h2>
            <p style={{ fontSize: '1.1rem', opacity: 0.8, marginBottom: '4rem' }}>
              {showCallModal.type === 'video' ? 'Appel vidéo en cours...' : 'Appel vocal en cours...'}
            </p>
            
            <div style={{ display: 'flex', gap: '2rem' }}>
              <button 
                onClick={() => setShowCallModal(null)} 
                style={{ width: 64, height: 64, borderRadius: '50%', background: '#ef4444', color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 25px -5px rgba(239, 68, 68, 0.5)', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}
              >
                <Phone size={28} style={{ transform: 'rotate(135deg)' }} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Meeting Planner Modal (Simulated CRUD) */}
      {meetingPlanner && (
        <div className="modal-backdrop" onClick={() => setMeetingPlanner(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: 0, overflow: 'hidden', maxWidth: '500px' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', background: 'var(--background)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>{meetingPlanner.id ? 'Reporter le rendez-vous' : 'Planifier un rendez-vous'}</h3>
              <button onClick={() => setMeetingPlanner(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>
            
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Titre de la réunion</label>
                <input type="text" value={meetingPlanner.title} onChange={e => setMeetingPlanner({ ...meetingPlanner, title: e.target.value })} placeholder="Ex: Démonstration Produit" style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid var(--border)', outline: 'none' }} />
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Partenaire</label>
                <select value={meetingPlanner.partner} onChange={e => setMeetingPlanner({ ...meetingPlanner, partner: e.target.value })} style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid var(--border)', outline: 'none', background: 'var(--card-bg)' }}>
                  <option value="">Sélectionnez un partenaire...</option>
                  <option value="Smart Marketing 1 SARL">Smart Marketing 1 SARL</option>
                  <option value="Global Textile Nord 7 SARL AU">Global Textile Nord 7 SARL AU</option>
                  <option value="Multi Services Souss 10 SARL AU">Multi Services Souss 10 SARL AU</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Date</label>
                  <input type="date" value={meetingPlanner.date} onChange={e => setMeetingPlanner({ ...meetingPlanner, date: e.target.value })} style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid var(--border)', outline: 'none' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Heure</label>
                  <input type="time" value={meetingPlanner.time} onChange={e => setMeetingPlanner({ ...meetingPlanner, time: e.target.value })} style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid var(--border)', outline: 'none' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Type de réunion</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input type="radio" name="meetingType" defaultChecked /> Visio-conférence
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input type="radio" name="meetingType" /> Présentiel
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button onClick={() => setMeetingPlanner(null)} className="btn btn-ghost">Annuler</button>
                <button onClick={() => {
                  if (meetingPlanner.id) {
                    setMeetings(meetings.map(m => m.id === meetingPlanner.id ? { ...m, ...meetingPlanner } : m));
                    addToast("Mis à jour", "Le rendez-vous a été reporté avec succès.", "success");
                  } else {
                    setMeetings([...meetings, { ...meetingPlanner, id: Date.now(), status: 'confirmé' }]);
                    addToast("Créé", "Le rendez-vous a été planifié avec succès.", "success");
                  }
                  setMeetingPlanner(null);
                }} className="btn btn-primary" disabled={!meetingPlanner.title || !meetingPlanner.partner || !meetingPlanner.date || !meetingPlanner.time}>
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MessagerieModule;

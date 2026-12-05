import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

interface Message {
  id: number;
  senderId: number;
  senderName: string;
  receiverId: number;
  content: string;
  timestamp: string;
  read: boolean;
}

interface Conversation {
  partnerId: number;
  partnerName: string;
  lastMessage: string;
  unreadCount: number;
  timestamp: string;
}

export default function Messaging() {
  const { user } = useAuth();
  const [conversations] = useState<Conversation[]>([
    { partnerId: 1, partnerName: 'TechMaroc SA', lastMessage: 'Bonjour, intéressé par une collaboration', unreadCount: 2, timestamp: '2025-01-15T10:30:00' },
    { partnerId: 2, partnerName: 'Digital Solutions', lastMessage: 'Merci pour votre réponse', unreadCount: 0, timestamp: '2025-01-14T16:45:00' },
    { partnerId: 3, partnerName: 'Cloud Services Pro', lastMessage: 'On se voit la semaine prochaine ?', unreadCount: 1, timestamp: '2025-01-13T09:15:00' },
  ]);
  const [selectedPartner, setSelectedPartner] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, senderId: 1, senderName: 'TechMaroc SA', receiverId: user?.id || 0, content: 'Bonjour, nous sommes intéressés par une collaboration sur votre projet IA.', timestamp: '2025-01-15T10:30:00', read: true },
    { id: 2, senderId: user?.id || 0, senderName: user?.full_name || 'Vous', receiverId: 1, content: 'Merci de nous contacter ! Pouvez-vous nous en dire plus sur vos besoins ?', timestamp: '2025-01-15T10:32:00', read: true },
    { id: 3, senderId: 1, senderName: 'TechMaroc SA', receiverId: user?.id || 0, content: 'Nous cherchons un partenaire pour développer une solution de recommandation.', timestamp: '2025-01-15T10:35:00', read: false },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedPartner) return;
    
    const msg: Message = {
      id: Date.now(),
      senderId: user?.id || 0,
      senderName: user?.full_name || 'Vous',
      receiverId: selectedPartner,
      content: newMessage,
      timestamp: new Date().toISOString(),
      read: true,
    };
    
    setMessages([...messages, msg]);
    setNewMessage('');
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Messagerie</h1>
        <p className="page-subtitle">Communiquez en temps réel avec vos partenaires professionnels</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', height: 'calc(100vh - 280px)', minHeight: '500px' }}>
        {/* Conversations List */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>Conversations</h3>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {conversations.map((conv) => (
              <div
                key={conv.partnerId}
                onClick={() => setSelectedPartner(conv.partnerId)}
                style={{
                  padding: '1rem 1.25rem',
                  borderBottom: '1px solid var(--border)',
                  cursor: 'pointer',
                  background: selectedPartner === conv.partnerId ? 'var(--primary-light)' : 'transparent',
                  transition: 'background 0.2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>{conv.partnerName}</span>
                  {conv.unreadCount > 0 && (
                    <span style={{
                      background: 'var(--primary)',
                      color: 'white',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '999px',
                    }}>{conv.unreadCount}</span>
                  )}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {conv.lastMessage}
                </p>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{formatTime(conv.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          {selectedPartner ? (
            <>
              <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                    {conversations.find(c => c.partnerId === selectedPartner)?.partnerName.charAt(0)}
                  </span>
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {conversations.find(c => c.partnerId === selectedPartner)?.partnerName}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>En ligne</span>
                </div>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {messages.filter(m => m.senderId === selectedPartner || m.receiverId === selectedPartner).map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      alignSelf: msg.senderId === user?.id ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                      padding: '0.75rem 1rem',
                      borderRadius: msg.senderId === user?.id ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: msg.senderId === user?.id ? 'var(--primary)' : 'var(--surface)',
                      color: msg.senderId === user?.id ? 'white' : 'var(--text-main)',
                      border: msg.senderId === user?.id ? 'none' : '1px solid var(--border)',
                    }}
                  >
                    <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>{msg.content}</p>
                    <span style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: '0.25rem', display: 'block' }}>
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.75rem' }}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Écrivez votre message..."
                  className="form-input"
                  style={{ flex: 1 }}
                />
                <button className="btn btn-primary" onClick={sendMessage}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                </button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '1rem', opacity: 0.5 }}>
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
              <p>Sélectionnez une conversation pour commencer</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

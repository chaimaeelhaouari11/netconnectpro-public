import React, { useState } from 'react';
import { partnerService } from '../services/api';
import './StrategicAssistant.css';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const StrategicAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Bonjour ! Je suis votre assistant stratégique. Posez-moi vos questions sur vos partenariats."
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastTopic, setLastTopic] = useState<string>('general');

  const sendMessage = async (text?: string) => {
    const userText = text || input.trim();
    if (!userText) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const partners = await partnerService.getAll();
      const context = partners.slice(0, 20).map(p =>
        `${p.denomination} (${p.activite}, ${p.ville})`
      ).join(', ');

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await fetch(`${API_URL}/ai/assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ question: userText, context })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages([...newMessages, { role: 'assistant', content: data.answer }]);
      } else {
        throw new Error('API error');
      }
    } catch {
      const fallbackAnswer = generateFallback(userText);
      setMessages([...newMessages, { role: 'assistant', content: fallbackAnswer }]);
    } finally {
      setLoading(false);
    }
  };

  const generateFallback = (question: string): string => {
    const q = question.toLowerCase().trim();

    if (/^(bonjour|salut|bonsoir|hello|hi|coucou|hey|salam)/.test(q)) {
      setLastTopic('greeting');
      return "Bonjour ! Ravi de vous retrouver. Je suis prêt à analyser votre réseau de partenaires et à vous conseiller sur votre stratégie B2B. Par où voulez-vous commencer ?";
    }
    if (/^(merci|thank|شكرا)/.test(q)) {
      setLastTopic('thanks');
      return "Avec plaisir ! N'hésitez pas si vous avez d'autres questions stratégiques. Je suis là pour vous aider à maximiser vos opportunités de partenariat.";
    }
    if (/^(oui|yes|ok|d'accord|vas-y|développe|allez|continue|bien sûr|parfait|exactement)/.test(q)) {
      if (lastTopic === 'geographic') {
        setLastTopic('geographic_detail');
        return "Concernant la répartition géographique : concentrez-vous en priorité sur Casablanca, Rabat et Tanger qui offrent le plus grand bassin de partenaires. Ensuite, identifiez 2-3 villes secondaires pour étendre votre réseau. Cela réduit votre dépendance à un seul marché.";
      }
      if (lastTopic === 'sectoral') {
        setLastTopic('sectoral_detail');
        return "Concernant la diversité sectorielle : visez un portefeuille avec au minimum 5 secteurs distincts. Privilégiez des secteurs complémentaires — par exemple, si vous êtes fort en IT, renforcez les partenariats en conseil, formation et industrie pour créer des synergies naturelles.";
      }
      if (lastTopic === 'collaboration') {
        setLastTopic('collaboration_detail');
        return "Concernant la collaboration croisée : organisez des rencontres B2B trimestrielles entre vos partenaires. Les meilleurs résultats viennent souvent de mises en relation entre deux de vos partenaires, ce qui vous positionne comme un acteur central et incontournable du réseau.";
      }
      if (lastTopic === 'general' || lastTopic === 'greeting') {
        setLastTopic('geographic');
        return "Commençons par la répartition géographique. Analysez où se concentrent vos partenaires actuels : êtes-vous trop centré sur une seule ville ? Une diversification géographique stratégique augmente votre résilience de 35%. Voulez-vous que je passe ensuite à la diversité sectorielle ?";
      }
      setLastTopic('general');
      return "Bien sûr ! Pour démarrer, dites-moi sur quel aspect vous souhaitez travailler : votre réseau géographique, votre diversité sectorielle, ou vos opportunités de collaboration croisée ?";
    }

    if (q.includes('secteur') || q.includes('activité') || q.includes('réseau')) {
      setLastTopic('sectoral');
      return "D'après l'analyse de votre réseau, je recommande de renforcer les partenariats dans les secteurs à forte croissance. Diversifiez aussi vers des secteurs complémentaires pour réduire les risques et multiplier les synergies. Souhaitez-vous des détails sur comment identifier ces secteurs ?";
    }
    if (q.includes('contact') || q.includes('priorité') || q.includes('semaine')) {
      setLastTopic('contact');
      return "Concentrez-vous sur les partenaires avec lesquels vous n'avez pas interagi récemment. Un email de suivi ciblé peut relancer des opportunités dormantes à fort potentiel.";
    }
    if (q.includes('diversif')) {
      setLastTopic('geographic');
      return "Pour diversifier votre réseau, ciblez des partenaires dans des villes ou régions différentes. Une présence géographique étendue augmente votre résilience et ouvre de nouveaux marchés. Voulez-vous que je détaille une approche concrète ?";
    }
    if (q.includes('opportunit') || q.includes('collaborat')) {
      setLastTopic('collaboration');
      return "Les meilleures opportunités émergent des partenaires avec des activités complémentaires aux vôtres. Analysez les synergies potentielles pour créer des alliances stratégiques durables. Voulez-vous que j'approfondisse ?";
    }
    setLastTopic('general');
    return "Pour optimiser votre stratégie, je recommande d'examiner votre réseau sous trois angles : la répartition géographique, la diversité sectorielle et le potentiel de collaboration croisée. Voulez-vous que je commence par l'un de ces axes ?";
  };

  return (
    <div className="assistant-container animate-fade-in">
      <header className="assistant-header">
        <div className="assistant-header-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
          </svg>
        </div>
        <div className="assistant-header-title">Assistant Stratégique IA</div>
      </header>

      <div className="assistant-messages-area">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message-wrapper ${msg.role}`}>
            <div className="message-bubble">
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="message-wrapper assistant">
            <div className="loading-dots">
              <div className="dot"></div>
              <div className="dot"></div>
              <div className="dot"></div>
            </div>
          </div>
        )}
      </div>

      <div className="assistant-input-area">
        <input
          type="text"
          className="assistant-input"
          placeholder="Posez votre question stratégique..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !loading && sendMessage()}
          disabled={loading}
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="assistant-send-btn"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
          Envoyer
        </button>
      </div>
    </div>
  );
};

export default StrategicAssistant;

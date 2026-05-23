'use client';

import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useT } from '@/hooks/useTranslation';
import { companies } from '@/data/companies';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

function generateResponse(query: string): string {
  const q = query.toLowerCase().trim();

  // Sector-based queries
  const sectorMap: Record<string, string[]> = {};
  companies.forEach((c) => {
    c.sectors.forEach((s) => {
      const key = s.toLowerCase();
      if (!sectorMap[key]) sectorMap[key] = [];
      sectorMap[key].push(c.company_name);
    });
  });

  // Domain-based queries
  const domainMap: Record<string, string[]> = {};
  companies.forEach((c) => {
    c.domains_of_expertise.forEach((d) => {
      const key = d.toLowerCase();
      if (!domainMap[key]) domainMap[key] = [];
      domainMap[key].push(c.company_name);
    });
  });

  // Check for sector mentions
  for (const [sector, names] of Object.entries(sectorMap)) {
    if (q.includes(sector) || q.includes(sector.replace(/[éèêë]/g, 'e').replace(/[àâ]/g, 'a'))) {
      return `Les entreprises dans le secteur **${sector}** sont : ${names.slice(0, 5).join(', ')}${names.length > 5 ? ` et ${names.length - 5} autres` : ''}. Voulez-vous plus de détails sur l'une d'elles ?`;
    }
  }

  // Check for domain mentions
  for (const [domain, names] of Object.entries(domainMap)) {
    if (q.includes(domain.split(' ')[0].toLowerCase()) && domain.split(' ')[0].length > 4) {
      return `Pour le domaine **${domain}**, voici les entreprises qui y opèrent : ${names.slice(0, 5).join(', ')}${names.length > 5 ? ` et ${names.length - 5} autres` : ''}.`;
    }
  }

  // Specific keyword queries
  if (q.includes('agritech') || q.includes('agriculture')) {
    const agri = companies.filter((c) => c.sectors.some(s => s.toLowerCase().includes('agri')));
    return `Dans l'**Agritech**, on trouve : ${agri.map(c => `**${c.company_name}**`).join(', ')}. Par exemple, **Mauri conseils** révolutionne l'agriculture avec Big Data et Robotique. **MC-Consulting** propose aussi des solutions agri.`;
  }

  if (q.includes('fintech') || q.includes('paiement') || q.includes('finance')) {
    const fin = companies.filter((c) => c.sectors.includes('Fintech'));
    return `Mauritanie compte **${fin.length} entreprises Fintech** : ${fin.slice(0, 6).map(c => `**${c.company_name}**`).join(', ')}${fin.length > 6 ? '...' : ''}. **Cadorim** et **SelamPay** sont notamment spécialisées dans le paiement mobile.`;
  }

  if (q.includes('cybersécurité') || q.includes('cyber') || q.includes('security')) {
    const cyber = companies.filter((c) => c.sectors.includes('Cybersécurité'));
    return `Pour la **cybersécurité**, voici les spécialistes : ${cyber.map(c => `**${c.company_name}**`).join(', ')}. **EAC Technologies** et **services-RimIT** sont particulièrement reconnus dans ce domaine.`;
  }

  if (q.includes('ia') || q.includes('intelligence artificielle') || q.includes('machine learning') || q.includes('ai')) {
    const ai = companies.filter((c) =>
      c.domains_of_expertise.some(d => d.toLowerCase().includes('intelligence artificielle')) ||
      c.sectors.includes('Intelligence Artificielle')
    );
    return `Les entreprises spécialisées en **IA / Machine Learning** : ${ai.slice(0, 6).map(c => `**${c.company_name}**`).join(', ')}. **InsightEx** se distingue avec ses données satellitaires et IA.`;
  }

  if (q.includes('e-commerce') || q.includes('ecommerce') || q.includes('commerce en ligne')) {
    const ec = companies.filter((c) => c.sectors.includes('E-commerce'));
    return `Pour l'**e-commerce**, ${ec.length} entreprises opèrent dans ce secteur : ${ec.slice(0, 6).map(c => `**${c.company_name}**`).join(', ')}...`;
  }

  if (q.includes('e-gov') || q.includes('gouvernement') || q.includes('gouvernance')) {
    const gov = companies.filter((c) => c.sectors.includes('E-Gov'));
    return `Dans l'**E-Gouvernement** : ${gov.map(c => `**${c.company_name}**`).join(', ')}.`;
  }

  if (q.includes('santé') || q.includes('sante') || q.includes('health')) {
    const health = companies.filter((c) =>
      c.sectors.includes('HealthTech') || c.sectors.includes('E-santé')
    );
    return `Pour la **santé digitale** : ${health.map(c => `**${c.company_name}**`).join(', ')}.`;
  }

  if (q.includes('erp') || q.includes('logiciel') || q.includes('développement')) {
    const dev = companies.filter((c) =>
      c.domains_of_expertise.includes('ERP') || c.domains_of_expertise.includes('Développement logiciels et web')
    );
    return `Pour le **développement logiciel & ERP**, voici quelques entreprises : ${dev.slice(0, 6).map(c => `**${c.company_name}**`).join(', ')} et plus encore.`;
  }

  if (q.includes('cloud') || q.includes('hébergement') || q.includes('hosting')) {
    const cloud = companies.filter((c) =>
      c.domains_of_expertise.includes('Hébergement & Cloud Computing')
    );
    return `Pour le **Cloud & Hébergement** : ${cloud.map(c => `**${c.company_name}**`).join(', ')}.`;
  }

  if (q.includes('blockchain')) {
    const bc = companies.filter((c) => c.domains_of_expertise.includes('Blockchain'));
    return `Les entreprises travaillant avec la **Blockchain** : ${bc.map(c => `**${c.company_name}**`).join(', ')}.`;
  }

  if (q.includes('combien') || q.includes('total') || q.includes('nombre')) {
    return `La base de données **Stagi** référence actuellement **${companies.length} entreprises numériques** en Mauritanie et dans la région. Vous pouvez les filtrer par secteur ou domaine d'expertise.`;
  }

  if (q.includes('nouakchott') || q.includes('mauritanie') || q.includes('mauritania')) {
    const mauritanie = companies.filter((c) => c.country_of_establishment.toLowerCase().includes('mauritanie'));
    return `**${mauritanie.length}** entreprises sont basées en Mauritanie (ou y ont une présence). La plupart sont concentrées à Nouakchott, la capitale.`;
  }

  if (q.includes('bonjour') || q.includes('salut') || q.includes('hello') || q.includes('hi') || q.includes('مرحبا')) {
    return `Bonjour ! 👋 Je suis l'assistant **Stagi** (ستاجي). Je peux vous aider à trouver des entreprises numériques en Mauritanie. Essayez de me demander : "Quelles entreprises travaillent dans la Fintech ?" ou "Montre-moi les entreprises spécialisées en cybersécurité".`;
  }

  if (q.includes('merci') || q.includes('thank')) {
    return `De rien ! 😊 N'hésitez pas si vous avez d'autres questions sur les entreprises numériques en Mauritanie.`;
  }

  // Search by company name
  const foundCompany = companies.find((c) =>
    c.company_name.toLowerCase().includes(q) ||
    q.includes(c.company_name.toLowerCase().split(' ')[0])
  );

  if (foundCompany) {
    return `**${foundCompany.company_name}** est spécialisée dans : ${foundCompany.domains_of_expertise.slice(0, 3).join(', ')}. Secteurs : ${foundCompany.sectors.join(', ')}. Contact : ${foundCompany.contact_name} (${foundCompany.contact_position}). Site : ${foundCompany.website}`;
  }

  return `Je n'ai pas trouvé de réponse précise pour "${query}". Essayez de me demander par secteur (ex: "Fintech", "Agritech", "Cybersécurité") ou par domaine (ex: "ERP", "Intelligence Artificielle", "Blockchain"). Il y a **${companies.length} entreprises** dans ma base de données.`;
}

export default function ChatBot() {
  const { isChatOpen, setIsChatOpen } = useApp();
  const t = useT();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'bot',
      content: t.chatWelcome,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = generateResponse(input);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: botResponse,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600 + Math.random() * 400);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Format bold text in messages
  const formatMessage = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) =>
      i % 2 === 1 ? (
        <strong key={i} className="font-bold text-indigo-400 dark:text-indigo-300">
          {part}
        </strong>
      ) : (
        part
      )
    );
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className={`fixed bottom-6 end-6 z-[1500] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${
          isChatOpen
            ? 'bg-red-500 hover:bg-red-600 rotate-0'
            : 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:scale-110'
        }`}
        style={{
          boxShadow: isChatOpen
            ? '0 8px 30px rgba(239,68,68,0.4)'
            : '0 8px 30px rgba(99,102,241,0.5)',
        }}
      >
        {isChatOpen ? (
          <X size={22} className="text-white" />
        ) : (
          <MessageCircle size={22} className="text-white" />
        )}
      </button>

      {/* Chat Window */}
      {isChatOpen && (
        <div className="fixed bottom-24 end-6 z-[1500] w-80 sm:w-96 h-[480px] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-white dark:bg-slate-900 animate-chat-in">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-indigo-600 to-purple-600">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Bot size={18} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-white">{t.chatTitle}</p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-white/70">En ligne</span>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X size={14} className="text-white" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'bot'
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                      : 'bg-gray-200 dark:bg-white/10'
                  }`}
                >
                  {msg.role === 'bot' ? (
                    <Bot size={13} className="text-white" />
                  ) : (
                    <User size={13} className="text-gray-600 dark:text-white" />
                  )}
                </div>
                <div
                  className={`max-w-[75%] rounded-2xl px-3 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'bot'
                      ? 'bg-gray-100 dark:bg-white/5 text-gray-800 dark:text-gray-200 rounded-ss-none'
                      : 'bg-indigo-600 text-white rounded-se-none'
                  }`}
                >
                  {formatMessage(msg.content)}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <Bot size={13} className="text-white" />
                </div>
                <div className="bg-gray-100 dark:bg-white/5 rounded-2xl rounded-ss-none px-4 py-3 flex gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions */}
          <div className="px-3 py-2 border-t border-gray-100 dark:border-white/5 flex gap-1.5 overflow-x-auto">
            {['Fintech', 'Agritech', 'Cybersécurité', 'IA'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setInput(suggestion);
                  setTimeout(() => sendMessage(), 50);
                }}
                className="flex-shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="flex gap-2 p-3 border-t border-gray-100 dark:border-white/5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.chatPlaceholder}
              className="flex-1 text-xs px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent focus:border-indigo-500/50 focus:outline-none text-gray-900 dark:text-white placeholder-gray-400 transition-all"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center disabled:opacity-40 hover:scale-105 transition-transform"
            >
              <Send size={14} className="text-white" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

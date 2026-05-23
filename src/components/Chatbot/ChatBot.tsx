'use client';

import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useT } from '@/hooks/useTranslation';
import { Company, companies } from '@/data/companies';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

// Helper to normalize and clean strings for robust matching
function cleanString(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/[^\w\s\u0600-\u06FF]/g, " ") // Replace special chars but keep Arabic letters
    .replace(/\s+/g, " ") // Normalize spaces
    .trim();
}

/**
 * Powerful offline NLP response generator representing a "Mauritanian Tech Guide" system.
 * Handles sectors, domains, neighborhoods, coordinates, contacts, and real-time distance calculations.
 */
function generateResponse(query: string, locale: 'fr' | 'en' | 'ar', userLocation: { lat: number; lng: number } | null): string {
  const cleanQuery = cleanString(query);
  const isArabicQuery = /[\u0600-\u06FF]/.test(query);
  const responseLang = isArabicQuery ? 'ar' : locale;

  // 1. Identify specific sectors
  const sectorKeywords: Record<string, string[]> = {
    "Fintech": ["fintech", "finance", "paiement", "transfert", "cadorim", "selampay", "next technology", "arena five", "الدفع", "المالي", "المالية", "تكنولوجيا مالية"],
    "Cybersécurité": ["cyber", "securite", "security", "eac", "rimit", "امني", "الامان", "الأمن السيبراني"],
    "Agritech": ["agri", "agriculture", "conseils", "زراعة", "زراعي", "زراعية"],
    "E-learning/EduTech": ["edu", "learning", "cours", "ecole", "تعليم", "تعليمي", "درس", "مدرسة"],
    "HealthTech": ["health", "sante", "medical", "hosp", "صحة", "صحي", "طب", "طبي"],
    "E-commerce": ["e-commerce", "ecommerce", "commerce", "shopp", "vente", "سوق", "التجارة الالكترونية", "بيع", "شراء"],
    "E-Gov": ["gov", "gouvernement", "حكومي", "الحكومة الرقمية", "حكومة"],
    "Suivi et gestion de flotte et de véhicules": ["track", "flotte", "vehicule", "تتبع", "سيارات", "مركبات"],
  };

  let matchedSector: string | null = null;
  for (const [sector, keywords] of Object.entries(sectorKeywords)) {
    if (keywords.some(kw => cleanQuery.includes(kw))) {
      matchedSector = sector;
      break;
    }
  }

  // 2. Identify expertise domains
  const domainKeywords: Record<string, string[]> = {
    "Intelligence Artificielle et Machine Learning": ["ia", "ai", "intelligence", "machine", "learning", "satell", "الذكاء", "الاصطناعي", "تعلم الآلة"],
    "Blockchain": ["blockchain", "بلوكشين", "سلسلة الكتل"],
    "ERP": ["erp", "مدير", "تخطيط موارد"],
    "Hébergement & Cloud Computing": ["cloud", "hosting", "hebergement", "سحابي", "استضافة"],
    "Développement logiciels et web": ["dev", "developpement", "logiciel", "web", "برمجة", "تطوير", "مواقع"],
    "Sécurité informatique": ["securite informatique", "cybersecurite", "امن المعلومات"],
    "UX/UI": ["ux", "ui", "design", "تصميم", "واجهات"],
    "Internet Of Things": ["iot", "internet of things", "الاشياء", "إنترنت الأشياء"],
    "Big Data": ["big data", "data", "البيانات", "بيانات ضخمة"],
  };

  let matchedDomain: string | null = null;
  for (const [domain, keywords] of Object.entries(domainKeywords)) {
    if (keywords.some(kw => cleanQuery.includes(kw))) {
      matchedDomain = domain;
      break;
    }
  }

  // 3. Identify neighborhoods of Nouakchott
  const neighborhoodKeywords: Record<string, string[]> = {
    "Tevragh Zeina": ["tevragh", "zeina", "تفرغ", "زينة"],
    "Ksar": ["ksar", "لكصر", "القصر"],
    "Sebkha": ["sebkha", "السبخة"],
    "El Mina": ["mina", "الميناء"],
    "Arafat": ["arafat", "عرفات"],
    "Dar Naim": ["dar naim", "دار النعيم"],
    "Teyarett": ["teyarett", "تيارت"],
  };

  let matchedNeighborhood: string | null = null;
  for (const [nb, keywords] of Object.entries(neighborhoodKeywords)) {
    if (keywords.some(kw => cleanQuery.includes(kw))) {
      matchedNeighborhood = nb;
      break;
    }
  }

  // 4. Specific Company Search (Fuzzy Matcher)
  const foundCompany = companies.find((c) => {
    const cleanName = cleanString(c.company_name);
    // Suffix-free short name
    const shortName = cleanName
      .replace(/\bsarl\b/g, '')
      .replace(/\bsa\b/g, '')
      .replace(/\bgroup\b/g, '')
      .replace(/\bgroupe\b/g, '')
      .trim();

    if (cleanQuery.includes(cleanName) || cleanName.includes(cleanQuery)) return true;
    if (shortName.length > 2 && cleanQuery.includes(shortName)) return true;

    // Word matcher
    const queryWords = cleanQuery.split(/\s+/);
    const nameWords = cleanName.split(/\s+/);
    return queryWords.some(qw => qw.length > 2 && nameWords.some(nw => nw === qw));
  });

  // Handle specific fields requests if company is found
  if (foundCompany) {
    const isEmail = ["email", "mail", "courriel", "البريد", "ايميل"].some(k => cleanQuery.includes(k));
    const isPhone = ["phone", "tel", "telephone", "num", "هاتف", "تلفون", "رقم"].some(k => cleanQuery.includes(k));
    const isWeb = ["web", "site", "url", "lien", "موقع"].some(k => cleanQuery.includes(k));
    const isBoss = ["ceo", "directeur", "boss", "fondateur", "responsable", "مدير", "رئيس", "مسؤول", "مؤسس"].some(k => cleanQuery.includes(k));
    const isLoc = ["quartier", "adresse", "localise", "endroit", "حي", "اين", "أين", "موقع"].some(k => cleanQuery.includes(k));

    if (responseLang === 'ar') {
      if (isEmail) return `البريد الإلكتروني لشركة **${foundCompany.company_name}** هو: [${foundCompany.email}](mailto:${foundCompany.email}).`;
      if (isPhone) return `رقم الهاتف لشركة **${foundCompany.company_name}** هو: [${foundCompany.phone}](tel:${foundCompany.phone.replace(/\s/g, '')}).`;
      if (isWeb) return `الموقع الإلكتروني لشركة **${foundCompany.company_name}** هو: [${foundCompany.website}](http://${foundCompany.website}).`;
      if (isBoss) return `الشخص المسؤول عن **${foundCompany.company_name}** هو **${foundCompany.contact_name}** (${foundCompany.contact_position}).`;
      if (isLoc) return `تقع شركة **${foundCompany.company_name}** في حي **${foundCompany.neighborhood}** بنواكشوط.`;

      // Full info
      return `**${foundCompany.company_name}** (حي **${foundCompany.neighborhood}**)\n\n` +
             `* **نبذة عنها:** ${foundCompany.presentation}\n` +
             `* **القطاعات:** ${foundCompany.sectors.join(', ')}\n` +
             `* **مجالات الخبرة:** ${foundCompany.domains_of_expertise.join(', ')}\n` +
             `* **جهة الاتصال:** ${foundCompany.contact_name} (${foundCompany.contact_position})\n` +
             `* **الهاتف:** [${foundCompany.phone}](tel:${foundCompany.phone.replace(/\s/g, '')})\n` +
             `* **البريد:** [${foundCompany.email}](mailto:${foundCompany.email})\n` +
             `* **الموقع:** [${foundCompany.website}](http://${foundCompany.website})`;
    } else if (responseLang === 'en') {
      if (isEmail) return `The email address of **${foundCompany.company_name}** is: [${foundCompany.email}](mailto:${foundCompany.email}).`;
      if (isPhone) return `The phone number for **${foundCompany.company_name}** is: [${foundCompany.phone}](tel:${foundCompany.phone.replace(/\s/g, '')}).`;
      if (isWeb) return `The website of **${foundCompany.company_name}** is: [${foundCompany.website}](http://${foundCompany.website}).`;
      if (isBoss) return `The main contact for **${foundCompany.company_name}** is **${foundCompany.contact_name}** (${foundCompany.contact_position}).`;
      if (isLoc) return `**${foundCompany.company_name}** is located in the **${foundCompany.neighborhood}** neighborhood in Nouakchott.`;

      // Full info
      return `**${foundCompany.company_name}** (${foundCompany.neighborhood})\n\n` +
             `* **Presentation:** ${foundCompany.presentation}\n` +
             `* **Sectors:** ${foundCompany.sectors.join(', ')}\n` +
             `* **Expertise:** ${foundCompany.domains_of_expertise.join(', ')}\n` +
             `* **Contact:** ${foundCompany.contact_name} (${foundCompany.contact_position})\n` +
             `* **Phone:** [${foundCompany.phone}](tel:${foundCompany.phone.replace(/\s/g, '')})\n` +
             `* **Email:** [${foundCompany.email}](mailto:${foundCompany.email})\n` +
             `* **Website:** [${foundCompany.website}](http://${foundCompany.website})`;
    } else {
      // French (default)
      if (isEmail) return `L'adresse e-mail de **${foundCompany.company_name}** est : [${foundCompany.email}](mailto:${foundCompany.email}).`;
      if (isPhone) return `Le numéro de téléphone de **${foundCompany.company_name}** est : [${foundCompany.phone}](tel:${foundCompany.phone.replace(/\s/g, '')}).`;
      if (isWeb) return `Le site web de **${foundCompany.company_name}** est : [${foundCompany.website}](http://${foundCompany.website}).`;
      if (isBoss) return `Le contact principal pour **${foundCompany.company_name}** est **${foundCompany.contact_name}** (${foundCompany.contact_position}).`;
      if (isLoc) return `**${foundCompany.company_name}** est située dans le quartier de **${foundCompany.neighborhood}** à Nouakchott.`;

      // Full info
      return `**${foundCompany.company_name}** (${foundCompany.neighborhood})\n\n` +
             `* **Présentation :** ${foundCompany.presentation}\n` +
             `* **Secteurs :** ${foundCompany.sectors.join(', ')}\n` +
             `* **Domaines d'expertise :** ${foundCompany.domains_of_expertise.join(', ')}\n` +
             `* **Contact :** ${foundCompany.contact_name} (${foundCompany.contact_position})\n` +
             `* **Téléphone :** [${foundCompany.phone}](tel:${foundCompany.phone.replace(/\s/g, '')})\n` +
             `* **E-mail :** [${foundCompany.email}](mailto:${foundCompany.email})\n` +
             `* **Site web :** [${foundCompany.website}](http://${foundCompany.website})`;
    }
  }

  // 5. Proximity Search Query
  const isProximityQuery = ["proche", "pres", "closest", "nearest", "distance", "near me", "قريب", "الأقرب", "قرب", "المسافة"].some(k => cleanQuery.includes(k));
  if (isProximityQuery) {
    if (userLocation) {
      // Calculate and sort by distance
      const withDistance = companies.map(c => {
        // Simple haversine calculation
        const R = 6371;
        const dLat = ((c.lat - userLocation.lat) * Math.PI) / 180;
        const dLng = ((c.lng - userLocation.lng) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((userLocation.lat * Math.PI) / 180) *
            Math.cos((c.lat * Math.PI) / 180) *
            Math.sin(dLng / 2) ** 2;
        const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return { ...c, distance };
      }).sort((a, b) => a.distance - b.distance);

      const closest = withDistance.slice(0, 3);

      if (responseLang === 'ar') {
        return `بناءً على موقعك الحالي، إليك أقرب الشركات الرقمية إليك:\n\n` +
               closest.map(c => `* **${c.company_name}** في حي **${c.neighborhood}** (على بعد ${c.distance.toFixed(1)} كم)`).join('\n');
      } else if (responseLang === 'en') {
        return `Based on your current location, here are the nearest digital companies to you:\n\n` +
               closest.map(c => `* **${c.company_name}** in **${c.neighborhood}** (${c.distance.toFixed(1)} km away)`).join('\n');
      } else {
        return `Selon votre position actuelle, voici les entreprises les plus proches de vous :\n\n` +
               closest.map(c => `* **${c.company_name}** à **${c.neighborhood}** (à ${c.distance.toFixed(1)} km)`).join('\n');
      }
    } else {
      if (responseLang === 'ar') {
        return `لم يتم تحديد موقعك الجغرافي بعد. يرجى تفعيل إذن الموقع الجغرافي بالضغط على زر "موقعي" في القائمة الجانبية لحساب المسافات وعرض الشركات الأقرب إليك!`;
      } else if (responseLang === 'en') {
        return `Geolocation is not enabled. Click the "My Location" button in the sidebar to calculate real-time distances!`;
      } else {
        return `La géolocalisation n'est pas activée. Cliquez sur le bouton "Ma position" dans la barre latérale pour calculer les distances en temps réel !`;
      }
    }
  }

  // 6. Sector Search Query
  if (matchedSector) {
    const matches = companies.filter(c => c.sectors.includes(matchedSector!));
    if (responseLang === 'ar') {
      return `إليك الشركات التي تعمل في قطاع **${matchedSector}** (${matches.length} شركة):\n\n` +
             matches.map(c => `* **${c.company_name}** (في حي ${c.neighborhood}): ${c.presentation.substring(0, 100)}...`).join('\n');
    } else if (responseLang === 'en') {
      return `Here are the companies working in the **${matchedSector}** sector (${matches.length} found):\n\n` +
             matches.map(c => `* **${c.company_name}** (in ${c.neighborhood}): ${c.presentation.substring(0, 100)}...`).join('\n');
    } else {
      return `Voici les entreprises opérant dans le secteur **${matchedSector}** (${matches.length} trouvées) :\n\n` +
             matches.map(c => `* **${c.company_name}** (à ${c.neighborhood}) : ${c.presentation.substring(0, 100)}...`).join('\n');
    }
  }

  // 7. Domain Search Query
  if (matchedDomain) {
    const matches = companies.filter(c => c.domains_of_expertise.includes(matchedDomain!));
    if (responseLang === 'ar') {
      return `إليك الشركات المتخصصة في **${matchedDomain}** (${matches.length} شركة):\n\n` +
             matches.map(c => `* **${c.company_name}** (في حي ${c.neighborhood})`).join('\n');
    } else if (responseLang === 'en') {
      return `Here are the companies specialized in **${matchedDomain}** (${matches.length} found):\n\n` +
             matches.map(c => `* **${c.company_name}** (in ${c.neighborhood})`).join('\n');
    } else {
      return `Voici les entreprises spécialisées en **${matchedDomain}** (${matches.length} trouvées) :\n\n` +
             matches.map(c => `* **${c.company_name}** (à ${c.neighborhood})`).join('\n');
    }
  }

  // 8. Neighborhood Search Query
  if (matchedNeighborhood) {
    const matches = companies.filter(c => c.neighborhood === matchedNeighborhood);
    if (responseLang === 'ar') {
      return `يوجد **${matches.length}** شركة رقمية في حي **${matchedNeighborhood}**:\n\n` +
             matches.map(c => `* **${c.company_name}** (قطاعات: ${c.sectors.join(', ')})`).join('\n');
    } else if (responseLang === 'en') {
      return `There are **${matches.length}** digital companies in **${matchedNeighborhood}**:\n\n` +
             matches.map(c => `* **${c.company_name}** (Sectors: ${c.sectors.join(', ')})`).join('\n');
    } else {
      return `Il y a **${matches.length}** entreprises du numérique situées à **${matchedNeighborhood}** :\n\n` +
             matches.map(c => `* **${c.company_name}** (Secteurs : ${c.sectors.join(', ')})`).join('\n');
    }
  }

  // 9. Standard Greetings
  const isGreeting = ["salam", "marhaba", "bonjour", "hello", "hi", "hey", "مرحبا", "أهلا", "السلام"].some(k => cleanQuery.includes(k));
  if (isGreeting) {
    if (responseLang === 'ar') {
      return `مرحباً بك! أنا **مساعد ستاجي التقني** 🇲🇷. أنا هنا لمساعدتك في استكشاف الشركات الرقمية وتكنولوجيا المعلومات في موريتانيا.\n\n` +
             `يمكنك سؤالي عن:\n` +
             `* **شركات محددة** (مثل: "ما هو البريد الإلكتروني لشركة Cadorim؟" أو "أين تقع ACPEC؟")\n` +
             `* **القطاعات** (مثل: "من يعمل في مجال التكنولوجيا المالية Fintech؟")\n` +
             `* **الأحياء** (مثل: "ما هي الشركات الموجودة في حي لكصر؟")\n` +
             `* **المسافات** (مثل: "ما هي أقرب شركة لموقعي الحالي؟")`;
    } else if (responseLang === 'en') {
      return `Hello! I am the **Stagi Tech Guide** 🇲🇷. I am here to help you explore the digital and tech companies of Mauritania.\n\n` +
             `You can ask me about:\n` +
             `* **Specific companies** (e.g., "What is Cadorim's website?" or "Where is ABC located?")\n` +
             `* **Sectors** (e.g., "Which companies work in Cybersecurity?")\n` +
             `* **Neighborhoods** (e.g., "List startups in Tevragh Zeina")\n` +
             `* **Distances** (e.g., "Which company is closest to me?")`;
    } else {
      return `Bonjour ! Je suis le **Guide Tech Mauritanien** de Stagi 🇲🇷. Je suis là pour vous orienter à travers l'écosystème numérique en Mauritanie.\n\n` +
             `Vous pouvez me demander :\n` +
             `* **Des détails sur une entreprise** (ex: "Quel est le téléphone de Cadorim ?" ou "Présente ACPEC")\n` +
             `* **Des entreprises par secteur** (ex: "Qui travaille dans l'Agritech ?")\n` +
             `* **Des localisations** (ex: "Quelles startups sont à Tevragh Zeina ?")\n` +
             `* **Des distances** (ex: "Quelle entreprise est la plus proche de ma position ?")`;
    }
  }

  // 10. Database Size Info
  const isDatabaseInfo = ["combien", "nombre", "total", "toutes", "list", "how many", "كم عدد", "كل الشركات", "عدد الشركات"].some(k => cleanQuery.includes(k));
  if (isDatabaseInfo) {
    if (responseLang === 'ar') {
      return `تضم خريطة ستاجي **38 شركة رقمية** في موريتانيا. يمكنك استكشافها وتصفيتها على الخريطة أو القائمة الجانبية.`;
    } else if (responseLang === 'en') {
      return `Stagi maps **38 digital companies** in Mauritania. You can search, filter, and view them all on our interactive map.`;
    } else {
      return `Stagi répertorie **38 entreprises du numérique** en Mauritanie. Vous pouvez les découvrir et les filtrer sur la carte interactive.`;
    }
  }

  // 11. Custom System Fallback Response
  if (responseLang === 'ar') {
    return `عذراً، لم أتمكن من إيجاد إجابة دقيقة لسؤالك حول "${query}".\n\n` +
           `بصفتي مرشدك التقني لموريتانيا، يرجى الاستفسار عن قطاع معين (مثل Fintech أو الأمن السيبراني)، أو حي (مثل تفرغ زينة)، أو شركة محددة (مثل ACPEC). يوجد **38 شركة** في قاعدة البيانات الخاصة بنا.`;
  } else if (responseLang === 'en') {
    return `Sorry, I couldn't find a precise match for "${query}" in our database.\n\n` +
           `As your Mauritanian Tech Guide, please try asking about a sector (e.g. Fintech, Cybersecurity), a neighborhood (e.g. Tevragh Zeina), or a specific company name (e.g. ACPEC). We have **38 active companies** mapped.`;
  } else {
    return `Je n'ai pas trouvé de réponse exacte pour "${query}" dans notre base.\n\n` +
           `En tant que Guide Tech Mauritanien, essayez de me questionner sur un secteur (ex: Fintech, Cybersécurité), un quartier (ex: Tevragh Zeina, Ksar) ou le nom d'une entreprise (ex: ACPEC). Nous avons **38 entreprises** répertoriées.`;
  }
}

export default function ChatBot() {
  const { isChatOpen, setIsChatOpen, userLocation, locale } = useApp();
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
      const botResponse = generateResponse(input, locale, userLocation);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: botResponse,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 500 + Math.random() * 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Upgraded rich markdown formatter supporting bold text, line breaks, and hyperlinks
  const formatMessage = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, lineIndex) => {
      // Match markdown links [text](url) and bold **text**
      const regex = /(\[.*?\]\(.*?\))|(\*\*.*?\*\*)/g;
      const parts = line.split(regex);
      
      const renderedLine = parts.map((part, partIndex) => {
        if (!part) return null;
        
        if (part.startsWith('[') && part.endsWith(')')) {
          // Link format: [text](url)
          const match = part.match(/\[(.*?)\]\((.*?)\)/);
          if (match) {
            const [, linkText, linkUrl] = match;
            const isEmail = linkUrl.startsWith('mailto:');
            const isPhone = linkUrl.startsWith('tel:');
            return (
              <a
                key={partIndex}
                href={linkUrl}
                target={isEmail || isPhone ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="text-blue-500 dark:text-blue-400 font-semibold hover:underline underline-offset-2 break-all inline"
              >
                {linkText}
              </a>
            );
          }
        }
        
        if (part.startsWith('**') && part.endsWith('**')) {
          // Bold text format
          const boldText = part.slice(2, -2);
          return (
            <strong key={partIndex} className="font-bold text-indigo-600 dark:text-indigo-300">
              {boldText}
            </strong>
          );
        }
        
        return part;
      });

      return (
        <div key={lineIndex} className={lineIndex > 0 ? "mt-1.5" : ""}>
          {renderedLine}
        </div>
      );
    });
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className={`fixed bottom-6 end-6 z-[1500] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${
          isChatOpen
            ? 'bg-red-500 hover:bg-red-600 rotate-0 scale-100'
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
            <div className="flex-1 text-left">
              <p className="text-sm font-bold text-white">{t.chatTitle}</p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-white/70">
                  {locale === 'ar' ? 'متصل' : locale === 'en' ? 'Online' : 'En ligne'}
                </span>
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
                  className={`max-w-[75%] rounded-2xl px-3 py-2 text-xs leading-relaxed text-left ${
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
            {(locale === 'ar' ? ['التكنولوجيا المالية', 'الأمن السيبراني', 'تفرغ زينة', 'الأقرب لي'] : ['Fintech', 'Cybersécurité', 'Tevragh Zeina', 'Closest to me']).map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setInput(suggestion);
                  setTimeout(() => sendMessage(), 50);
                }}
                className="flex-shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors cursor-pointer"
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
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center disabled:opacity-40 hover:scale-105 transition-transform cursor-pointer"
            >
              <Send size={14} className="text-white" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

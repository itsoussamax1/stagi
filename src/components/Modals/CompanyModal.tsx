'use client';

import { useApp } from '@/context/AppContext';
import { useT } from '@/hooks/useTranslation';
import { X, Phone, Mail, Globe, MapPin, Briefcase, Building2, ExternalLink } from 'lucide-react';

function getSectorColor(sectors: string[]): string {
  if (sectors.includes('Fintech')) return '#f59e0b';
  if (sectors.includes('Cybersécurité')) return '#ef4444';
  if (sectors.includes('E-learning/EduTech')) return '#3b82f6';
  if (sectors.includes('E-commerce')) return '#10b981';
  if (sectors.includes('Agritech')) return '#84cc16';
  if (sectors.includes('HealthTech')) return '#ec4899';
  if (sectors.includes('Intelligence Artificielle')) return '#8b5cf6';
  return '#6366f1';
}

function getInitials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function CompanyModal() {
  const { selectedCompany, setSelectedCompany } = useApp();
  const t = useT();

  if (!selectedCompany) return null;

  const color = getSectorColor(selectedCompany.sectors);
  const initials = getInitials(selectedCompany.company_name);

  const websiteUrl = selectedCompany.website.startsWith('http')
    ? selectedCompany.website
    : `https://${selectedCompany.website}`;

  const phoneUrl = `tel:${selectedCompany.phone.replace(/\s/g, '')}`;
  const emailUrl = `mailto:${selectedCompany.email}`;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[2000] transition-opacity duration-300"
        onClick={() => setSelectedCompany(null)}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[2001] flex items-center justify-center p-4">
        <div
          className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-white/10 animate-modal-in custom-scrollbar"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header gradient */}
          <div
            className="h-24 rounded-t-2xl relative"
            style={{
              background: `linear-gradient(135deg, ${color}33 0%, ${color}11 100%)`,
            }}
          >
            <div
              className="absolute inset-0 rounded-t-2xl"
              style={{
                background: `radial-gradient(circle at 20% 50%, ${color}44 0%, transparent 60%)`,
              }}
            />

            {/* Close button */}
            <button
              onClick={() => setSelectedCompany(null)}
              className="absolute top-4 end-4 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-all"
            >
              <X size={16} />
            </button>

            {/* Avatar */}
            <div
              className="absolute -bottom-6 start-6 w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg border-2 border-white dark:border-slate-900"
              style={{ backgroundColor: color }}
            >
              {initials}
            </div>
          </div>

          {/* Content */}
          <div className="pt-10 px-6 pb-6">
            {/* Company Name */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
              {selectedCompany.company_name}
            </h2>

            {/* Country */}
            <div className="flex items-center gap-1.5 mt-1 mb-4">
              <MapPin size={13} className="text-gray-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {selectedCompany.country_of_establishment}
              </span>
              {selectedCompany.distance !== undefined && (
                <span className="ms-2 text-xs text-green-400 font-semibold bg-green-400/10 px-2 py-0.5 rounded-full">
                  {selectedCompany.distance.toFixed(1)} {t.kmAway}
                </span>
              )}
            </div>

            {/* Presentation */}
            <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4 mb-5">
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {selectedCompany.presentation}
              </p>
            </div>

            {/* Sectors */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 size={14} style={{ color }} />
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t.sectors}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCompany.sectors.map((s) => (
                  <span
                    key={s}
                    className="text-xs font-semibold px-3 py-1 rounded-full"
                    style={{ backgroundColor: color + '22', color }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Domains */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase size={14} className="text-purple-400" />
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t.domains}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCompany.domains_of_expertise.map((d) => (
                  <span
                    key={d}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100 dark:border-white/5 my-5" />

            {/* Contact Info */}
            <div className="space-y-3 mb-5">
              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {t.contact}
              </h3>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                  <Briefcase size={14} className="text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {selectedCompany.contact_name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {selectedCompany.contact_position}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-3">
              <a
                href={phoneUrl}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-green-500/10 border border-green-500/20 hover:bg-green-500/20 transition-all group"
              >
                <Phone size={18} className="text-green-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold text-green-400">{t.call}</span>
              </a>

              <a
                href={emailUrl}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-all group"
              >
                <Mail size={18} className="text-blue-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold text-blue-400">{t.sendEmail}</span>
              </a>

              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all group"
              >
                <Globe size={18} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-semibold text-indigo-400">{t.openWebsite}</span>
              </a>
            </div>

            {/* Website link */}
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 mt-3 text-xs text-gray-400 hover:text-indigo-400 transition-colors"
            >
              <ExternalLink size={12} />
              <span className="truncate">{selectedCompany.website}</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

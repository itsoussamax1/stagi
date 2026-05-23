'use client';

import { useApp } from '@/context/AppContext';
import { useT } from '@/hooks/useTranslation';
import { Company } from '@/data/companies';
import { MapPin, Building2, Globe, ChevronRight } from 'lucide-react';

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

export default function CompanyCard({ company }: { company: Company }) {
  const { selectedCompany, setSelectedCompany } = useApp();
  const t = useT();
  const isSelected = selectedCompany?.id === company.id;
  const color = getSectorColor(company.sectors);

  return (
    <div
      onClick={() => setSelectedCompany(isSelected ? null : company)}
      className={`
        relative group cursor-pointer rounded-xl p-4 mb-3 border transition-all duration-300
        ${isSelected
          ? 'border-indigo-500/60 bg-indigo-500/10 shadow-lg shadow-indigo-500/10'
          : 'border-white/5 dark:bg-white/3 bg-white hover:border-white/20 hover:bg-indigo-500/5 hover:shadow-md'
        }
      `}
    >
      {/* Left accent */}
      <div
        className="absolute start-0 top-3 bottom-3 w-0.5 rounded-full transition-all"
        style={{ backgroundColor: isSelected ? color : 'transparent' }}
      />

      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
          style={{ backgroundColor: color + '33', color }}
        >
          {getInitials(company.company_name)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white leading-tight line-clamp-1">
              {company.company_name}
            </h3>
            <ChevronRight
              size={14}
              className={`flex-shrink-0 mt-0.5 transition-transform duration-200 text-gray-400 ${
                isSelected
                  ? 'rotate-90'
                  : 'rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5'
              }`}
            />
          </div>

          {/* Country */}
          <div className="flex items-center gap-1 mt-0.5 mb-2">
            <MapPin size={10} className="text-gray-400" />
            <span className="text-xs text-gray-400 truncate">{company.country_of_establishment}</span>
          </div>

          {/* Sectors */}
          <div className="flex flex-wrap gap-1.5">
            {company.sectors.slice(0, 2).map((s) => (
              <span
                key={s}
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: color + '22', color }}
              >
                {s}
              </span>
            ))}
            {company.sectors.length > 2 && (
              <span className="text-[10px] text-gray-400">+{company.sectors.length - 2}</span>
            )}
          </div>

          {/* Distance badge */}
          {company.distance !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              <div className="w-1 h-1 rounded-full bg-green-400" />
              <span className="text-[10px] text-green-400 font-medium">
                {company.distance.toFixed(1)} {t.kmAway} {t.sortedByDistance.split(' ')[0]}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

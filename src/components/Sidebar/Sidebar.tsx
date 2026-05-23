'use client';

import { useApp } from '@/context/AppContext';
import { useT } from '@/hooks/useTranslation';
import { allSectors, allDomains } from '@/data/companies';
import { Search, Filter, X, Navigation } from 'lucide-react';
import CompanyCard from './CompanyCard';

export default function Sidebar() {
  const {
    filteredCompanies,
    searchQuery,
    setSearchQuery,
    selectedSectors,
    toggleSector,
    selectedDomains,
    toggleDomain,
    clearFilters,
    requestLocation,
    userLocation,
  } = useApp();
  const t = useT();

  const hasFilters = searchQuery || selectedSectors.length > 0 || selectedDomains.length > 0;
  const totalFilters = selectedSectors.length + selectedDomains.length;

  return (
    <aside className="flex flex-col h-full overflow-hidden bg-white/70 dark:bg-slate-900/80 backdrop-blur-xl border-e border-white/10">
      {/* Search Bar */}
      <div className="p-4 border-b border-white/5">
        <div className="relative">
          <Search
            size={16}
            className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full ps-9 pe-4 py-2.5 text-sm rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent focus:border-indigo-500/50 focus:outline-none focus:ring-0 text-gray-900 dark:text-white placeholder-gray-400 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Location + Filter row */}
        <div className="flex gap-2 mt-3">
          <button
            onClick={requestLocation}
            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
              userLocation
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20'
            }`}
          >
            <Navigation size={12} className={userLocation ? 'fill-green-400' : ''} />
            {userLocation ? t.sortedByDistance : t.myLocation}
          </button>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all ms-auto"
            >
              <X size={12} />
              {t.clearFilters}
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-white/5">
        {/* Sectors */}
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-2">
            <Filter size={12} className="text-indigo-400" />
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {t.sectors}
            </span>
            {selectedSectors.length > 0 && (
              <span className="ms-auto text-xs bg-indigo-500 text-white rounded-full px-1.5 py-0.5 leading-none">
                {selectedSectors.length}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allSectors.map((sector) => {
              const isActive = selectedSectors.includes(sector);
              return (
                <button
                  key={sector}
                  onClick={() => toggleSector(sector)}
                  className={`text-[10px] font-semibold px-2 py-1 rounded-full border transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                      : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-400'
                  }`}
                >
                  {sector}
                </button>
              );
            })}
          </div>
        </div>

        {/* Domains */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Filter size={12} className="text-purple-400" />
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {t.domains}
            </span>
            {selectedDomains.length > 0 && (
              <span className="ms-auto text-xs bg-purple-500 text-white rounded-full px-1.5 py-0.5 leading-none">
                {selectedDomains.length}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allDomains.map((domain) => {
              const isActive = selectedDomains.includes(domain);
              return (
                <button
                  key={domain}
                  onClick={() => toggleDomain(domain)}
                  className={`text-[10px] font-semibold px-2 py-1 rounded-full border transition-all duration-200 ${
                    isActive
                      ? 'bg-purple-600 border-purple-600 text-white shadow-sm shadow-purple-500/30'
                      : 'border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-purple-400 hover:text-purple-400'
                  }`}
                >
                  {domain}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Company List */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            {t.companies}
          </span>
          <span className="text-xs text-indigo-400 font-semibold">
            {filteredCompanies.length}
          </span>
        </div>

        {filteredCompanies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <div className="text-4xl mb-3">🏢</div>
            <p className="text-sm font-medium">{t.noResults}</p>
          </div>
        ) : (
          filteredCompanies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))
        )}
      </div>
    </aside>
  );
}

'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useT } from '@/hooks/useTranslation';
import { Company } from '@/data/companies';
import { Layers, Eye, EyeOff, Globe, Image as ImageIcon } from 'lucide-react';

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((m) => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((m) => m.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((m) => m.Popup),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import('react-leaflet').then((m) => m.CircleMarker),
  { ssr: false }
);

const MapEventHandler = dynamic(
  () => import('./MapEventHandler'),
  { ssr: false }
);

export default function MapView() {
  const { filteredCompanies, selectedCompany, setSelectedCompany, userLocation, theme, locale } = useApp();
  const t = useT();
  const [LInstance, setLInstance] = useState<any>(null);
  const [mapMode, setMapMode] = useState<'vector' | 'satellite'>('vector');
  const [showCompanies, setShowCompanies] = useState(true);
  const [showUserLocation, setShowUserLocation] = useState(true);
  const [isLayerControlOpen, setIsLayerControlOpen] = useState(false);

  useEffect(() => {
    // Fix Leaflet default icon paths
    if (typeof window !== 'undefined') {
      import('leaflet').then((L) => {
        delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });
        setLInstance(L);
      });
    }
  }, []);

  const tileUrl = theme === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  const tileAttrib = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  const satelliteUrl = 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}';
  const satelliteAttrib = '&copy; Google Maps Satellite';

  // Custom User Location pulsing icon using LInstance
  const customUserIcon = LInstance
    ? LInstance.divIcon({
        className: 'custom-user-location-marker',
        html: '<div class="user-location-marker"><div class="pulse"></div><div class="dot"></div></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })
    : null;

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden relative">
      <MapContainer
        center={[18.0879, -15.9758]}
        zoom={13}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          url={mapMode === 'satellite' ? satelliteUrl : tileUrl}
          attribution={mapMode === 'satellite' ? satelliteAttrib : tileAttrib}
          key={mapMode + '-' + theme} // Force redraw when swapping
        />
        <MapEventHandler />

        {/* Company Markers */}
        {showCompanies && filteredCompanies.map((company) => (
          <CompanyMarker
            key={company.id}
            company={company}
            isSelected={selectedCompany?.id === company.id}
            onSelect={() => setSelectedCompany(company)}
            theme={theme}
            locale={locale}
          />
        ))}

        {/* Custom User Geolocation Pulsing Marker */}
        {userLocation && showUserLocation && customUserIcon && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={customUserIcon}
          >
            <Popup>
              <div className="text-center p-1 font-sans">
                <p className="font-bold text-indigo-500 dark:text-indigo-400">
                  📍 {t.myLocation}
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                  {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Top-Right Info Overlay */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col items-end gap-2">
        <div className="bg-slate-900/80 dark:bg-slate-950/80 backdrop-blur-md text-white text-xs font-semibold px-3 py-2 rounded-xl border border-white/10 shadow-lg">
          {filteredCompanies.length} {t.companies}
        </div>

        {/* Custom Expandable Layer Control */}
        <div className="relative">
          <button
            onClick={() => setIsLayerControlOpen(!isLayerControlOpen)}
            className="w-9 h-9 rounded-xl bg-slate-900/80 dark:bg-slate-950/80 backdrop-blur-md border border-white/10 text-white flex items-center justify-center shadow-lg hover:bg-indigo-600 hover:text-white transition-all duration-300"
            title="Layer Control"
          >
            <Layers size={16} />
          </button>

          {isLayerControlOpen && (
            <div className="absolute right-0 top-11 z-[1100] w-56 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 shadow-2xl animate-chat-in text-gray-900 dark:text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                {t.mapType}
              </p>
              
              {/* Map modes buttons */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  onClick={() => setMapMode('vector')}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs font-medium transition-all ${
                    mapMode === 'vector'
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                      : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10'
                  }`}
                >
                  <Globe size={16} />
                  <span>{t.vectorMap}</span>
                </button>
                <button
                  onClick={() => setMapMode('satellite')}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs font-medium transition-all ${
                    mapMode === 'satellite'
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                      : 'border-gray-200 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/10'
                  }`}
                >
                  <ImageIcon size={16} />
                  <span>{t.satellite}</span>
                </button>
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                {t.visibility}
              </p>

              {/* Visibility filters */}
              <div className="space-y-2">
                <button
                  onClick={() => setShowCompanies(!showCompanies)}
                  className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-xs transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {showCompanies ? <Eye size={14} className="text-indigo-500" /> : <EyeOff size={14} className="text-gray-400" />}
                    <span>{t.companies}</span>
                  </span>
                </button>

                <button
                  onClick={() => setShowUserLocation(!showUserLocation)}
                  className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-xs transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {showUserLocation ? <Eye size={14} className="text-blue-500" /> : <EyeOff size={14} className="text-gray-400" />}
                    <span>{t.myLocation}</span>
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Google Maps Style Satellite Toggle Button (Bottom-Left) */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <button
          onClick={() => setMapMode(mapMode === 'vector' ? 'satellite' : 'vector')}
          className="flex items-center gap-2 p-1.5 pe-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-xl shadow-xl hover:scale-105 transition-transform duration-300 group"
        >
          {/* Mini Thumbnail */}
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-gray-300 dark:border-white/5 flex-shrink-0 flex items-center justify-center bg-indigo-500/10">
            {mapMode === 'vector' ? (
              // Icon showing satellite view preview
              <ImageIcon size={14} className="text-indigo-500 dark:text-indigo-400" />
            ) : (
              // Icon showing vector view preview
              <Globe size={14} className="text-indigo-500 dark:text-indigo-400" />
            )}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider leading-none">
              {locale === 'ar' ? 'عرض' : locale === 'en' ? 'VIEW' : 'VUE'}
            </span>
            <span className="text-xs font-bold text-gray-800 dark:text-white leading-tight">
              {mapMode === 'vector' ? t.satellite : t.vectorMap}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}

function CompanyMarker({
  company,
  isSelected,
  onSelect,
  theme,
  locale,
}: {
  company: Company;
  isSelected: boolean;
  onSelect: () => void;
  theme: 'dark' | 'light';
  locale: 'fr' | 'en' | 'ar';
}) {
  const getSectorColor = (sectors: string[]) => {
    if (sectors.includes('Fintech')) return '#f59e0b';
    if (sectors.includes('Cybersécurité')) return '#ef4444';
    if (sectors.includes('E-learning/EduTech')) return '#3b82f6';
    if (sectors.includes('E-commerce')) return '#10b981';
    if (sectors.includes('Agritech')) return '#84cc16';
    if (sectors.includes('HealthTech')) return '#ec4899';
    if (sectors.includes('Intelligence Artificielle')) return '#8b5cf6';
    return '#6366f1';
  };

  const color = getSectorColor(company.sectors);

  return (
    <CircleMarker
      center={[company.lat, company.lng]}
      radius={isSelected ? 14 : 9}
      pathOptions={{
        fillColor: color,
        fillOpacity: isSelected ? 1 : 0.85,
        color: isSelected ? '#fff' : color,
        weight: isSelected ? 3 : 1.5,
      }}
      eventHandlers={{ click: onSelect }}
    >
      <Popup>
        <div style={{ minWidth: 220 }} className="font-sans">
          <h3 className="font-bold text-sm text-gray-900 dark:text-white leading-tight mb-1">{company.company_name}</h3>
          
          {/* Distance & Neighborhood Row */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span className="text-[10px] bg-slate-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300 font-semibold">
              📍 {company.neighborhood}
            </span>
            {company.distance !== undefined && (
              <span className="text-[10px] text-green-500 dark:text-green-400 font-bold bg-green-500/10 px-1.5 py-0.5 rounded">
                ⚡ {company.distance.toFixed(1)} km {locale === 'ar' ? 'بعيد' : locale === 'en' ? 'away' : 'de distance'}
              </span>
            )}
          </div>

          <p className="text-xs text-gray-600 dark:text-gray-300 leading-normal mb-3">
            {company.presentation.substring(0, 85)}...
          </p>

          <div className="flex flex-wrap gap-1">
            {company.sectors.slice(0, 3).map((s) => (
              <span
                key={s}
                className="text-[9px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: color + '22', color }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </Popup>
    </CircleMarker>
  );
}

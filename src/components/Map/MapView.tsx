'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Company } from '@/data/companies';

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
  const { filteredCompanies, selectedCompany, setSelectedCompany, userLocation, theme } = useApp();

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
      });
    }
  }, []);

  const tileUrl = theme === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  const tileAttrib = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden relative">
      <MapContainer
        center={[18.0735, -15.9582]}
        zoom={12}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer url={tileUrl} attribution={tileAttrib} />
        <MapEventHandler />

        {filteredCompanies.map((company) => (
          <CompanyMarker
            key={company.id}
            company={company}
            isSelected={selectedCompany?.id === company.id}
            onSelect={() => setSelectedCompany(company)}
          />
        ))}

        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={10}
            pathOptions={{
              fillColor: '#6366f1',
              fillOpacity: 1,
              color: '#fff',
              weight: 3,
            }}
          >
            <Popup>
              <span className="font-semibold text-indigo-600">📍 Vous êtes ici</span>
            </Popup>
          </CircleMarker>
        )}
      </MapContainer>

      {/* Company count overlay */}
      <div className="absolute top-3 right-3 z-[1000] bg-black/60 backdrop-blur-md text-white text-sm px-3 py-1.5 rounded-full border border-white/10">
        {filteredCompanies.length} entreprises
      </div>
    </div>
  );
}

function CompanyMarker({
  company,
  isSelected,
  onSelect,
}: {
  company: Company;
  isSelected: boolean;
  onSelect: () => void;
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
        <div style={{ minWidth: 200 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 4, fontSize: 14 }}>{company.company_name}</h3>
          <p style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>{company.presentation.substring(0, 100)}...</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {company.sectors.slice(0, 3).map((s) => (
              <span key={s} style={{ fontSize: 10, background: color + '22', color, padding: '2px 6px', borderRadius: 999, fontWeight: 600 }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      </Popup>
    </CircleMarker>
  );
}

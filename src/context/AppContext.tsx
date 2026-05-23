 'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { Company, companies as allCompanies } from '@/data/companies';

type Locale = 'fr' | 'en' | 'ar';
type Theme = 'dark' | 'light';

interface AppContextType {
  // Companies
  companies: Company[];
  filteredCompanies: Company[];
  selectedCompany: Company | null;
  setSelectedCompany: (c: Company | null) => void;

  // Filters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedSectors: string[];
  toggleSector: (s: string) => void;
  selectedDomains: string[];
  toggleDomain: (d: string) => void;
  clearFilters: () => void;

  // User location
  userLocation: { lat: number; lng: number } | null;
  locationError: string | null;
  requestLocation: () => void;

  // i18n
  locale: Locale;
  setLocale: (l: Locale) => void;

  // Theme
  theme: Theme;
  toggleTheme: () => void;

  // Chatbot
  isChatOpen: boolean;
  setIsChatOpen: (v: boolean) => void;
}

const AppContext = createContext<AppContextType | null>(null);

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locale, setLocale] = useState<Locale>('fr');
  const [theme, setTheme] = useState<Theme>('dark');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('lang', locale);
  }, [locale]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const toggleSector = (s: string) =>
    setSelectedSectors((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );

  const toggleDomain = (d: string) =>
    setSelectedDomains((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedSectors([]);
    setSelectedDomains([]);
  };

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation not supported');
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationError(null);
      },
      (err) => {
        setLocationError(err.message);
        // Fallback to a mock location in Nouakchott if permission is denied or fails,
        // so that distance calculation and marker rendering can still be demonstrated.
        setUserLocation({ lat: 18.0879, lng: -15.9758 });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  // Cleanup watcher on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Auto request location on load
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);


  const filteredCompanies = React.useMemo(() => {
    let result = allCompanies;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.company_name.toLowerCase().includes(q) ||
          c.presentation.toLowerCase().includes(q) ||
          c.sectors.some((s) => s.toLowerCase().includes(q)) ||
          c.domains_of_expertise.some((d) => d.toLowerCase().includes(q))
      );
    }

    if (selectedSectors.length > 0) {
      result = result.filter((c) =>
        selectedSectors.some((s) => c.sectors.includes(s))
      );
    }

    if (selectedDomains.length > 0) {
      result = result.filter((c) =>
        selectedDomains.some((d) => c.domains_of_expertise.includes(d))
      );
    }

    if (userLocation) {
      result = result
        .map((c) => ({
          ...c,
          distance: haversineDistance(userLocation.lat, userLocation.lng, c.lat, c.lng),
        }))
        .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    }

    return result;
  }, [searchQuery, selectedSectors, selectedDomains, userLocation]);

  return (
    <AppContext.Provider
      value={{
        companies: allCompanies,
        filteredCompanies,
        selectedCompany,
        setSelectedCompany,
        searchQuery,
        setSearchQuery,
        selectedSectors,
        toggleSector,
        selectedDomains,
        toggleDomain,
        clearFilters,
        userLocation,
        locationError,
        requestLocation,
        locale,
        setLocale,
        theme,
        toggleTheme,
        isChatOpen,
        setIsChatOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}

'use client';

import { useMapEvents } from 'react-leaflet';
import { useApp } from '@/context/AppContext';

export default function MapEventHandler() {
  const { setSelectedCompany } = useApp();

  useMapEvents({
    click() {
      // Clicking on empty map deselects company
      setSelectedCompany(null);
    },
  });

  return null;
}

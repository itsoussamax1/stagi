'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/Layout/Header';
import Sidebar from '@/components/Sidebar/Sidebar';
import CompanyModal from '@/components/Modals/CompanyModal';
import ChatBot from '@/components/Chatbot/ChatBot';
import { Loader2 } from 'lucide-react';

const MapView = dynamic(() => import('@/components/Map/MapView'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center w-full h-full bg-slate-900">
      <div className="relative">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/40 animate-pulse">
          <Loader2 size={28} className="text-white animate-spin" />
        </div>
        <div className="absolute -inset-4 rounded-full bg-indigo-500/10 animate-ping" />
      </div>
      <p className="mt-6 text-sm text-gray-400 font-medium">Chargement de la carte...</p>
    </div>
  ),
});

export default function Home() {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white">
      {/* Header */}
      <Header />

      {/* Main Layout */}
      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 xl:w-96 flex-shrink-0 h-full overflow-hidden">
          <Sidebar />
        </div>

        {/* Map Area */}
        <div className="flex-1 h-full p-3 overflow-hidden">
          <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl ring-1 ring-black/5 dark:ring-white/5">
            <MapView />
          </div>
        </div>
      </main>

      {/* Company Detail Modal */}
      <CompanyModal />

      {/* AI Chatbot */}
      <ChatBot />
    </div>
  );
}

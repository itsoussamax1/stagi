import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Stagi ستاجي | Cartographie des entreprises numériques en Mauritanie",
  description: "Découvrez et localisez les entreprises numériques en Mauritanie. Stagi est l'annuaire intelligent et la carte interactive des acteurs du digital mauritanien.",
  keywords: "Mauritanie, numérique, digital, entreprises, technologie, startup, Nouakchott, carte, annuaire",
  openGraph: {
    title: "Stagi ستاجي",
    description: "Cartographie interactive des entreprises numériques en Mauritanie",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      </head>
      <body className={`${inter.variable} antialiased`}>
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}

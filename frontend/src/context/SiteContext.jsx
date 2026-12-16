import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const DEFAULT_SETTINGS = {
  brandName: 'SPARK AIR',
  tagline: 'Premium Inflatable Camping Brand • Luxury Air Tents & Outdoor Living',
  currencySymbol: '$',
  whatsappNumber: '94787657034',
  displayPhone: '078 765 7034',
  email: 'sales@sparkair.com',
  address: 'Worldwide Shipping • Outdoor & Glamping Supply',
  heroTitle: 'Comfort. Strength. Anywhere.',
  heroSubtitle:
    'Set up camp in minutes with heavy-duty inflatable air tents, air sofas, and outdoor living gear engineered for every terrain.',
  heroImageUrl:
    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1600&q=80',
  heroVideoUrl: '/videos/spark_air_hero.mp4',
  aboutText:
    'SPARK AIR brings next-generation inflatable air-beam tents and outdoor furniture designed for campers, glamping resorts, and overland adventurers. No tangled metal poles — just pump, lock, and relax.',
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  bankName: 'Wise Business / Chase Bank (USD)',
  bankAccountName: 'SPARK AIR Outdoor LLC',
  bankAccountNumber: '4092817365',
  bankBranch: 'SWIFT: CHASUS33 • Routing: 021000021',
  bankInstructions:
    'Transfer the total order amount in USD and upload a screenshot or photo of your bank/wire transfer receipt.',
};

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [loadingSite, setLoadingSite] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const [settingsRes, categoriesRes] = await Promise.all([
        api.get('/settings'),
        api.get('/categories'),
      ]);
      if (settingsRes.data) {
        setSettings((prev) => ({ ...prev, ...settingsRes.data }));
      }
      if (Array.isArray(categoriesRes.data)) {
        setCategories(categoriesRes.data);
      }
    } catch {
      // Keep default fallback settings if backend is offline during preview
    } finally {
      setLoadingSite(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ settings, categories, loadingSite, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}

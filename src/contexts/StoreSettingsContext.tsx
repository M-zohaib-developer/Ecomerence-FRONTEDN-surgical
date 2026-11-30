import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';

export interface StoreSettings {
  storeName: string;
  storeTagline: string;
  storeLogo: string;
  storeFavicon: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  storeCurrency: string;
  storeCurrencySymbol: string;
  freeShippingThreshold: number;
  loginRequiredForCart: boolean;
  primaryColor: string;
  accentColor: string;
  returnPolicy: string;
  shippingPolicy: string;
  warrantyPolicy: string;
  privacyPolicy: string;
  termsAndConditions: string;
  socialInstagram: string;
  socialFacebook: string;
  socialLinkedin: string;
  socialYoutube: string;
  [key: string]: string | number | boolean;
}

const DEFAULTS: StoreSettings = {
  storeName: 'SurgiPro',
  storeTagline: 'Professional Surgical Instruments',
  storeLogo: '',
  storeFavicon: '',
  storeEmail: 'info@surgipro.com',
  storePhone: '+92 52 123 4567',
  storeAddress: 'Industrial Area, Sialkot 51310, Pakistan',
  storeCurrency: 'USD',
  storeCurrencySymbol: '$',
  freeShippingThreshold: 100,
  loginRequiredForCart: false,
  primaryColor: '#0d4f4f',
  accentColor: '#c8a97e',
  returnPolicy: '',
  shippingPolicy: '',
  warrantyPolicy: '',
  privacyPolicy: '',
  termsAndConditions: '',
  socialInstagram: '#',
  socialFacebook: '#',
  socialLinkedin: '#',
  socialYoutube: '#',
};

interface StoreSettingsContextValue {
  settings: StoreSettings;
  loading: boolean;
  refresh: () => void;
}

const StoreSettingsContext = createContext<StoreSettingsContextValue>({
  settings: DEFAULTS,
  loading: true,
  refresh: () => {},
});

export function StoreSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    api.get<Record<string, any>>('/store-settings')
      .then((raw) => {
        setSettings((prev) => {
          const merged = { ...prev };
          for (const [k, v] of Object.entries(raw)) {
            if (k === 'freeShippingThreshold') {
              merged[k] = Number(v) || DEFAULTS.freeShippingThreshold;
            } else if (k === 'loginRequiredForCart') {
              merged[k] = v === true || v === 'true';
            } else {
              merged[k] = v ?? (DEFAULTS as any)[k] ?? '';
            }
          }
          return merged;
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const value = useMemo(() => ({ settings, loading, refresh: load }), [settings, loading, load]);

  return (
    <StoreSettingsContext.Provider value={value}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings(): StoreSettingsContextValue {
  return useContext(StoreSettingsContext);
}

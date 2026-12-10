"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getStoreLogo } from "@/lib/api/store-logo";
import { resolveApiAssetUrl } from "@/lib/api/client";

interface StoreLogoContextValue {
  logoUrl: string | null;
  setLogoUrl: (logoUrl: string | null) => void;
}

const StoreLogoContext = createContext<StoreLogoContextValue | null>(null);

export function StoreLogoProvider({ children }: { children: React.ReactNode }) {
  const [logoUrl, setLogoUrlState] = useState<string | null>(null);
  const updateVersion = useRef(0);
  const setLogoUrl = useCallback((url: string | null) => {
    updateVersion.current += 1;
    setLogoUrlState(url);
  }, []);

  useEffect(() => {
    let active = true;
    const version = updateVersion.current;
    const loadLogo = async () => {
      const result = await getStoreLogo();
      if (active && version === updateVersion.current && result.ok && result.data) {
        setLogoUrlState(result.data.logoUrl);
      }
    };
    void Promise.resolve().then(loadLogo);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!logoUrl) return;

    const faviconUrl = resolveApiAssetUrl(logoUrl);
    document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((link) => {
      link.href = faviconUrl;
      link.removeAttribute("type");
    });
  }, [logoUrl]);

  const value = useMemo(
    () => ({ logoUrl, setLogoUrl }),
    [logoUrl, setLogoUrl],
  );

  return <StoreLogoContext.Provider value={value}>{children}</StoreLogoContext.Provider>;
}

export function useStoreLogo() {
  const context = useContext(StoreLogoContext);
  if (!context) throw new Error("useStoreLogo harus dipakai di dalam <StoreLogoProvider>");
  return context;
}

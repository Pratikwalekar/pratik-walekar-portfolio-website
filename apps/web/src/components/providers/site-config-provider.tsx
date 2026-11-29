"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiClient } from "@/lib/api-client";
import {
  DEFAULT_SITE_CONFIG,
  getThemeCssVariables,
  getThemePreset,
  mergeSiteConfig,
  resolveMediaUrl,
  SiteConfig,
  ThemePreset
} from "@/lib/site-config";

interface SiteConfigContextValue {
  config: SiteConfig;
  theme: ThemePreset;
  loading: boolean;
  refreshConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: DEFAULT_SITE_CONFIG,
  theme: getThemePreset(DEFAULT_SITE_CONFIG.theme.themeId),
  loading: true,
  refreshConfig: async () => {}
});

export function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);

  const refreshConfig = useCallback(async () => {
    try {
      const res = await apiClient.get("/settings");
      const list: { key: string; value: any }[] = res.data?.data || [];
      const siteConfigEntry = list.find((s) => s.key === "site_config")?.value;
      const legacyGeneral = list.find((s) => s.key === "general")?.value;
      setConfig(mergeSiteConfig(siteConfigEntry, legacyGeneral));
    } catch {
      // Keep default config when backend is unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  useEffect(() => {
    if (config.brand.seoTitle) {
      document.title = config.brand.seoTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && config.brand.seoDescription) {
      metaDesc.setAttribute("content", config.brand.seoDescription);
    }
  }, [config.brand.seoTitle, config.brand.seoDescription]);

  const theme = getThemePreset(config.theme.themeId);
  const cssVars = getThemeCssVariables(config);
  const bgUrl = resolveMediaUrl(config.theme.pageBackgroundImageUrl);
  const overlayOpacity = Math.min(1, Math.max(0, (config.theme.pageBackgroundOverlay ?? 82) / 100));

  return (
    <SiteConfigContext.Provider value={{ config, theme, loading, refreshConfig }}>
      <div
        data-theme={theme.id}
        data-dark={theme.isDark ? "true" : "false"}
        style={cssVars}
        className="theme-page relative flex min-h-screen flex-col transition-colors duration-300"
      >
        {bgUrl && (
          <div
            aria-hidden="true"
            className={`${config.theme.pageBackgroundFixed ? "fixed" : "absolute"} inset-0 z-0 pointer-events-none`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url("${bgUrl}")` }}
            />
            <div
              className="absolute inset-0"
              style={{ backgroundColor: "var(--bg-page)", opacity: overlayOpacity }}
            />
          </div>
        )}
        <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
      </div>
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}

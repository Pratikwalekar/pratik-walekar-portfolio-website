"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import {
  DEFAULT_SITE_CONFIG,
  getThemeCssVariables,
  getThemePreset,
  mapDbThemeToPreset,
  mergeSiteConfig,
  resolveMediaUrl,
  SiteConfig,
  THEME_PRESETS,
  ThemePreset
} from "@/lib/site-config";
import { Button } from "@/components/ui/button";
import { syncLoaderStyle, syncThemeAccentVars } from "@/components/ui/theme-loader";
import { loadPortfolioFont } from "@/lib/font-loader";

export interface PortfolioBundle {
  user: { id: string; name: string; email: string; username?: string | null };
  profile: any;
  projects: any[];
  skills: any[];
  experience: any[];
  education: any[];
  certifications: any[];
  achievements: any[];
  testimonials: any[];
  siteConfig?: any;
  themes?: any[];
}

interface SiteConfigContextValue {
  config: SiteConfig;
  theme: ThemePreset;
  themes: ThemePreset[];
  loading: boolean;
  portfolioIdentifier?: string;
  basePath: string;
  portfolioData: PortfolioBundle | null;
  refreshConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: DEFAULT_SITE_CONFIG,
  theme: getThemePreset(DEFAULT_SITE_CONFIG.theme.themeId),
  themes: THEME_PRESETS,
  loading: true,
  basePath: "",
  portfolioData: null,
  refreshConfig: async () => {}
});

export function SiteConfigProvider({
  children,
  portfolioIdentifier
}: {
  children: React.ReactNode;
  portfolioIdentifier?: string;
}) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [themes, setThemes] = useState<ThemePreset[]>(THEME_PRESETS);
  const [portfolioData, setPortfolioData] = useState<PortfolioBundle | null>(null);
  const [notFoundError, setNotFoundError] = useState(false);
  const [loading, setLoading] = useState(true);

  const basePath = portfolioIdentifier ? `/u/${portfolioIdentifier}` : "";

  const refreshConfig = useCallback(async () => {
    try {
      if (portfolioIdentifier) {
        const res = await apiClient.get(`/portfolio/${portfolioIdentifier}`);
        const bundle: PortfolioBundle = res.data?.data;
        setPortfolioData(bundle);
        setNotFoundError(false);

        const mappedThemes = Array.isArray(bundle?.themes) && bundle.themes.length > 0
          ? bundle.themes.map(mapDbThemeToPreset)
          : THEME_PRESETS;
        setThemes(mappedThemes);

        const merged = mergeSiteConfig(bundle?.siteConfig);
        if (!bundle?.siteConfig && bundle?.user?.name) {
          merged.brand.brandName = bundle.user.name;
          merged.brand.brandLogoLetter = bundle.user.name.charAt(0).toUpperCase();
          merged.brand.footerCopyright = bundle.user.name;
          merged.brand.seoTitle = `${bundle.user.name} | Portfolio`;
          if (bundle.profile?.headline) {
            merged.hero.headline = `${bundle.user.name} — ${bundle.profile.headline}`;
          }
          if (bundle.profile?.bio) {
            merged.hero.subtitle = bundle.profile.bio;
          }
        }
        setConfig(merged);
      } else {
        const [settingsRes, themesRes] = await Promise.allSettled([
          apiClient.get("/settings"),
          apiClient.get("/themes")
        ]);
        if (themesRes.status === "fulfilled") {
          const list = (themesRes.value.data?.data || []).map(mapDbThemeToPreset);
          if (list.length > 0) setThemes(list);
        }
        if (settingsRes.status === "fulfilled") {
          const list: { key: string; value: any }[] = settingsRes.value.data?.data || [];
          const siteConfigEntry = list.find((s) => s.key === "site_config")?.value;
          const legacyGeneral = list.find((s) => s.key === "general")?.value;
          setConfig(mergeSiteConfig(siteConfigEntry, legacyGeneral));
        }
      }
    } catch (err: any) {
      if (portfolioIdentifier && (err.response?.status === 404 || err.response?.status === 403)) {
        setNotFoundError(true);
      }
    } finally {
      setLoading(false);
    }
  }, [portfolioIdentifier]);

  useEffect(() => {
    refreshConfig();

    const onFocus = () => {
      refreshConfig();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshConfig();
      }
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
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

  const theme = getThemePreset(config.theme.themeId, themes);
  const cssVars = getThemeCssVariables(config, themes);
  const bgUrl = resolveMediaUrl(config.theme.pageBackgroundImageUrl);
  const overlayOpacity = Math.min(1, Math.max(0, (config.theme.pageBackgroundOverlay ?? 42) / 100));

  useEffect(() => {
    syncLoaderStyle(config.theme.loaderStyle || "ring");
    loadPortfolioFont(config.theme.fontStyle);
    syncThemeAccentVars(cssVars as Record<string, string>);
    const rootStyle = document.documentElement.style;
    const varEntries = Object.entries(cssVars as Record<string, string>);
    for (const [k, v] of varEntries) {
      if (k.startsWith("--") && typeof v === "string") {
        rootStyle.setProperty(k, v);
      }
    }
  }, [config.theme.loaderStyle, config.theme.fontStyle, cssVars]);

  if (portfolioIdentifier && notFoundError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200">
          Portfolio Unavailable
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">Portfolio Not Found or Pending Approval</h1>
        <p className="mt-2 text-sm text-slate-600 max-w-md">
          This portfolio link does not exist yet or is still awaiting Super Admin approval.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/">
            <Button size="md">Go to Main Site</Button>
          </Link>
          <Link href="/register">
            <Button variant="secondary" size="md">Create Your Own Portfolio</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <SiteConfigContext.Provider
      value={{ config, theme, themes, loading, portfolioIdentifier, basePath, portfolioData, refreshConfig }}
    >
      <div
        data-theme={theme.id}
        data-dark={theme.isDark ? "true" : "false"}
        style={cssVars}
        className="theme-page relative flex min-h-screen flex-col transition-colors duration-500"
      >
        {bgUrl && (
          <div
            aria-hidden="true"
            className={`no-print animate-fade-in ${config.theme.pageBackgroundFixed ? "fixed" : "absolute"} inset-0 z-0 overflow-hidden pointer-events-none`}
          >
            <div
              className="animate-ambient-drift absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
              style={{ backgroundImage: `url("${bgUrl}")` }}
            />
            <div
              className="absolute inset-0 transition-opacity duration-500"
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

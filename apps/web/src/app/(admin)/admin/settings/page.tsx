"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Palette, RotateCcw, Save, Plus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth.store";
import { Button } from "@/components/ui/button";
import {
  applyThemePresetToConfig,
  DEFAULT_SITE_CONFIG,
  FontStyle,
  FooterLayout,
  getThemeCssVariables,
  getThemePreset,
  HeroBackgroundType,
  HeroLayout,
  HeroMediaType,
  LOADER_OPTIONS,
  LoaderStyle,
  mapDbThemeToPreset,
  mergeSiteConfig,
  NavbarLayout,
  ProjectLayoutStyle,
  RadiusStyle,
  resolveMediaUrl,
  SiteConfig,
  THEME_PRESETS,
  ThemePreset
} from "@/lib/site-config";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import { ThemePresetGrid } from "@/components/admin/theme-preset-grid";
import { ProjectLayoutSelector } from "@/components/admin/project-layout-selector";
import { FooterLayoutSelector, NavbarLayoutSelector } from "@/components/admin/chrome-layout-selector";
import { FontSelector } from "@/components/admin/font-selector";
import { ListSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad, ensureMinDuration } from "@/components/ui/smooth-load";
import { syncLoaderStyle, syncThemeAccentVars, ThemeLoader } from "@/components/ui/theme-loader";

type SettingsTab = "theme" | "brand" | "hero" | "sections" | "pages";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "theme", label: "Themes & Style" },
  { id: "brand", label: "Brand, Nav & Footer" },
  { id: "hero", label: "Hero & Metrics" },
  { id: "sections", label: "Home Sections" },
  { id: "pages", label: "All Pages Content" }
];

export default function AdminSettingsPage() {
  const { user } = useAuthStore();
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [themes, setThemes] = useState<ThemePreset[]>(THEME_PRESETS);
  const [activeTab, setActiveTab] = useState<SettingsTab>("theme");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.allSettled([apiClient.get("/settings/my"), apiClient.get("/themes")])
      .then(([cfgRes, themeRes]) => {
        if (cfgRes.status === "fulfilled") {
          const raw = cfgRes.value.data?.data;
          const merged = mergeSiteConfig(raw);
          setConfig(merged);
          syncLoaderStyle(merged.theme.loaderStyle || "ring");
          const loadedThemes =
            themeRes.status === "fulfilled" && Array.isArray(themeRes.value.data?.data) && themeRes.value.data.data.length > 0
              ? themeRes.value.data.data.map(mapDbThemeToPreset)
              : THEME_PRESETS;
          syncThemeAccentVars(getThemeCssVariables(merged, loadedThemes) as Record<string, string>);
        }
        if (themeRes.status === "fulfilled") {
          const list = (themeRes.value.data?.data || []).map(mapDbThemeToPreset);
          if (list.length > 0) setThemes(list);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    const startedAt = Date.now();
    try {
      await apiClient.put("/settings/my", { siteConfig: config });
      await ensureMinDuration(startedAt);
      syncLoaderStyle(config.theme.loaderStyle || "ring");
      syncThemeAccentVars(getThemeCssVariables(config, themes) as Record<string, string>);
      setSavedMsg("Your theme & website settings are now live!");
    } catch (err: any) {
      await ensureMinDuration(startedAt);
      setError(err.response?.data?.message || "Failed to save website configuration.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm("Reset all themes, labels, and page texts back to default?")) return;
    setResetting(true);
    setError(null);
    setSavedMsg(null);
    const startedAt = Date.now();
    try {
      await apiClient.delete("/settings/my");
      await ensureMinDuration(startedAt);
      setConfig(DEFAULT_SITE_CONFIG);
      syncLoaderStyle(DEFAULT_SITE_CONFIG.theme.loaderStyle || "ring");
      setSavedMsg("Reset to default configuration.");
    } catch {
      await ensureMinDuration(startedAt);
      setConfig(DEFAULT_SITE_CONFIG);
      syncLoaderStyle(DEFAULT_SITE_CONFIG.theme.loaderStyle || "ring");
      setSavedMsg("Reset local configuration to defaults. Click Save Changes to persist.");
    } finally {
      setResetting(false);
    }
  };

  const myPortfolioHref = user?.id ? `/u/${user.id}` : "/";
  const previewPreset = getThemePreset(config.theme.themeId, themes);
  const previewCssVars = getThemeCssVariables(config, themes);

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none";

  return (
    <SmoothLoad
      loading={loading}
      fallback={
        <div className="max-w-6xl">
          <ListSkeleton count={4} />
        </div>
      }
    >
      <div className="max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-700 mb-2">
            <Palette className="h-3.5 w-3.5" />
            <span>Full Website & Theme CMS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Themes & Site Configuration
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Switch the website theme, customize branding, toggle sections, and edit text across every public page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={myPortfolioHref} target="_blank">
            <Button type="button" variant="secondary" size="sm" className="gap-1.5">
              <span>Preview My Portfolio</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            loading={resetting}
            loadingText="Resetting..."
            className="gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </Button>
          <Button type="button" size="sm" onClick={() => handleSave()} loading={saving} loadingText="Publishing..." className="gap-1.5">
            <Save className="h-3.5 w-3.5" />
            <span>Save & Publish</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="animate-fade-up rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="animate-fade-up rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 font-medium flex flex-wrap items-center justify-between gap-2">
          <span>{savedMsg}</span>
          <Link href={myPortfolioHref} target="_blank" className="text-xs font-bold underline">
            Open My Portfolio ↗
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-sm scale-[1.02]"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:-translate-y-0.5"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div key={activeTab} className="animate-page-enter space-y-6">
        {/* TAB 1: THEMES & STYLE */}
        {activeTab === "theme" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Select a Windows-Style Theme Pack</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Just like Windows Personalization, selecting a theme pack automatically updates your website&apos;s background wallpaper, frosted glass surfaces, accent colors, typography, and corner style together.
                </p>
              </div>

              <ThemePresetGrid
                selectedThemeId={config.theme.themeId}
                themes={themes}
                onSelect={(themeId) => setConfig((prev) => applyThemePresetToConfig(prev, themeId, themes))}
              />
            </div>

            {/* Accent Override & Radius */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">
                  Custom Accent Color (Optional)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    value={
                      /^#[0-9a-fA-F]{6}$/.test(config.theme.customAccentColor)
                        ? config.theme.customAccentColor
                        : previewPreset.vars.accent
                    }
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, customAccentColor: e.target.value }
                      }))
                    }
                    className="h-10 w-12 rounded-lg border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={config.theme.customAccentColor}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, customAccentColor: e.target.value }
                      }))
                    }
                    placeholder="#4f46e5 (theme default)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900"
                  />
                  {config.theme.customAccentColor && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, customAccentColor: "" }
                        }))
                      }
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">
                  Card & Button Corners
                </label>
                <select
                  value={config.theme.cardRadius}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, cardRadius: e.target.value as RadiusStyle }
                    }))
                  }
                  className={inputClass}
                >
                  <option value="rounded">Soft Rounded</option>
                  <option value="sharp">Crisp Minimal (Sharp)</option>
                  <option value="pill">Extra Rounded (Pill)</option>
                </select>
              </div>
            </div>

            {/* Portfolio Typography Selector */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
              <FontSelector
                value={config.theme.fontStyle}
                onChange={(fontStyle) =>
                  setConfig((prev) => ({
                    ...prev,
                    theme: { ...prev.theme, fontStyle }
                  }))
                }
              />
            </div>

            {/* 5 Theme-Colored Loader Styles */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Select Spinner Loader Style (5 Types)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose your website&apos;s loading spinner animation. Colors automatically adapt to the active theme.
                </p>
              </div>

              <div style={previewCssVars} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {LOADER_OPTIONS.map((opt) => {
                  const selected = (config.theme.loaderStyle || "ring") === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        syncLoaderStyle(opt.id as LoaderStyle);
                        setConfig((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, loaderStyle: opt.id }
                        }));
                      }}
                      className={`rounded-2xl border-2 p-4 text-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md flex flex-col items-center gap-3 ${
                        selected
                          ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-200 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="theme-page theme-border flex h-14 w-full items-center justify-center rounded-xl border">
                        <ThemeLoader style={opt.id} size="md" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{opt.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{opt.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Website Background Picture */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Website Background Picture</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload a local background image (saved to the project&apos;s <code className="font-mono">uploads/images</code> folder) or choose one from your local library.
                </p>
              </div>

              <MediaPickerField
                label="Site Background Image"
                acceptType="image"
                value={config.theme.pageBackgroundImageUrl}
                onChange={(url) =>
                  setConfig((prev) => ({
                    ...prev,
                    theme: { ...prev.theme, pageBackgroundImageUrl: url }
                  }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">
                    Readability Overlay Opacity ({config.theme.pageBackgroundOverlay}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    value={config.theme.pageBackgroundOverlay}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, pageBackgroundOverlay: Number(e.target.value) }
                      }))
                    }
                    className="mt-2 w-full accent-indigo-600"
                  />
                </div>
                <label className="flex items-center gap-2.5 cursor-pointer pt-4">
                  <input
                    type="checkbox"
                    checked={config.theme.pageBackgroundFixed}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, pageBackgroundFixed: e.target.checked }
                      }))
                    }
                    className="h-4 w-4 rounded text-indigo-600"
                  />
                  <span className="text-sm font-semibold text-slate-800">Fixed background while scrolling</span>
                </label>
              </div>
            </div>

            {/* Live Theme Preview Box */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Live Theme & Wallpaper Preview ({previewPreset.name})
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleSave()}
                  loading={saving}
                  loadingText="Applying..."
                  className="gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Apply & Publish Theme</span>
                </Button>
              </div>
              <div
                style={previewCssVars}
                className="theme-page theme-border relative overflow-hidden border rounded-2xl transition-all"
              >
                {config.theme.pageBackgroundImageUrl && (
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div
                      className="animate-ambient-drift absolute inset-0 bg-cover bg-center transition-all duration-500"
                      style={{
                        backgroundImage: `url("${resolveMediaUrl(config.theme.pageBackgroundImageUrl)}")`
                      }}
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundColor: "var(--bg-page)",
                        opacity: (config.theme.pageBackgroundOverlay ?? 42) / 100
                      }}
                    />
                  </div>
                )}

                {/* Mini Preview Navbar */}
                <div className="theme-header relative z-10 border-b px-5 py-3 flex items-center justify-between backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="theme-accent-bg flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold">
                      {(config.brand.brandLogoLetter || config.brand.brandName || "P").charAt(0)}
                    </span>
                    <span className="theme-text-main text-xs font-bold">
                      {config.brand.brandName}.
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="theme-accent-soft rounded-md border px-2 py-0.5 font-semibold">Home</span>
                    <span className="theme-text-muted hidden sm:inline">Projects</span>
                    <span className="theme-text-muted hidden sm:inline">Contact</span>
                  </div>
                </div>

                {/* Mini Preview Hero Card */}
                <div className="relative z-10 p-5 sm:p-6">
                  <div className="theme-surface theme-card-interactive border p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="theme-accent-soft inline-block rounded-full border px-3 py-1 text-xs font-semibold">
                        {config.hero.availabilityText}
                      </span>
                      <h3 className="theme-text-main mt-3 text-lg sm:text-xl font-extrabold">
                        {config.hero.headline}
                      </h3>
                      <p className="theme-text-muted mt-1 text-xs max-w-lg">
                        {config.hero.subtitle}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="theme-accent-bg theme-btn-radius px-4 py-2 text-xs font-semibold">
                        {config.hero.primaryCtaLabel}
                      </span>
                      <span className="theme-surface theme-btn-radius border px-4 py-2 text-xs font-semibold">
                        {config.hero.secondaryCtaLabel}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BRAND, NAV & FOOTER */}
        {activeTab === "brand" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <h2 className="text-lg font-bold text-slate-900">Branding & SEO Metadata</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Brand Name</label>
                  <input
                    type="text"
                    value={config.brand.brandName}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, brandName: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Logo Letter</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={config.brand.brandLogoLetter}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, brandLogoLetter: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-3">
                  <MediaPickerField
                    label="Custom Logo Image (Optional)"
                    acceptType="image"
                    value={config.brand.brandLogoUrl}
                    onChange={(url) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, brandLogoUrl: url } }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Browser Tab Title (SEO)</label>
                  <input
                    type="text"
                    value={config.brand.seoTitle}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, seoTitle: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">SEO Meta Description</label>
                  <input
                    type="text"
                    value={config.brand.seoDescription}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, seoDescription: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Footer Copyright Name</label>
                  <input
                    type="text"
                    value={config.brand.footerCopyright}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, footerCopyright: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Footer Tagline</label>
                  <input
                    type="text"
                    value={config.brand.footerTagline}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, footerTagline: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.brand.showCmsPortalButton}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, showCmsPortalButton: e.target.checked }
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm font-semibold text-slate-800">Show CMS Portal button on public site</span>
                </label>

                {config.brand.showCmsPortalButton && (
                  <input
                    type="text"
                    value={config.brand.cmsButtonLabel}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, brand: { ...p.brand, cmsButtonLabel: e.target.value } }))
                    }
                    placeholder="CMS Portal"
                    className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm text-slate-900"
                  />
                )}
              </div>
            </div>

            {/* Navigation Links */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Navigation Menu Items</h2>
              <p className="text-xs text-slate-500">Show/hide pages in the header & rename navigation labels.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(
                  [
                    { key: "home", toggle: null },
                    { key: "about", toggle: "showAbout" },
                    { key: "projects", toggle: "showProjects" },
                    { key: "experience", toggle: "showExperience" },
                    { key: "education", toggle: "showEducation" },
                    { key: "certifications", toggle: "showCertifications" },
                    { key: "resume", toggle: "showResume" },
                    { key: "contact", toggle: "showContact" }
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-slate-600">{item.key}</span>
                      {item.toggle && (
                        <input
                          type="checkbox"
                          checked={config.navigation[item.toggle]}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              navigation: { ...p.navigation, [item.toggle!]: e.target.checked }
                            }))
                          }
                          className="h-4 w-4 rounded text-indigo-600"
                        />
                      )}
                    </div>
                    <input
                      type="text"
                      value={config.navigation.labels[item.key]}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          navigation: {
                            ...p.navigation,
                            labels: { ...p.navigation.labels, [item.key]: e.target.value }
                          }
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Navbar & Footer Structure */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Header & Footer Structure</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pick the layout structure for your public navigation bar and site footer.
                  </p>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.navigation.stickyHeader ?? true}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        navigation: { ...p.navigation, stickyHeader: e.target.checked }
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-slate-700">
                    Sticky navbar while scrolling
                  </span>
                </label>
              </div>

              <NavbarLayoutSelector
                value={(config.navigation.layout || "classic") as NavbarLayout}
                onChange={(layout) =>
                  setConfig((p) => ({
                    ...p,
                    navigation: { ...p.navigation, layout }
                  }))
                }
              />

              <div className="pt-4 border-t border-slate-100">
                <FooterLayoutSelector
                  value={(config.brand.footerLayout || "classic-bar") as FooterLayout}
                  onChange={(footerLayout) =>
                    setConfig((p) => ({
                      ...p,
                      brand: { ...p.brand, footerLayout }
                    }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: HERO & METRICS */}
        {activeTab === "hero" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <h2 className="text-lg font-bold text-slate-900">Landing Page Hero</h2>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={config.hero.showAvailabilityBadge}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        hero: { ...p.hero, showAvailabilityBadge: e.target.checked }
                      }))
                    }
                    className="h-4 w-4 rounded text-indigo-600"
                  />
                  <span className="text-sm font-semibold text-slate-800">Show Availability Pill</span>
                </label>
                <input
                  type="text"
                  value={config.hero.availabilityText}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, hero: { ...p.hero, availabilityText: e.target.value } }))
                  }
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Main Hero Headline</label>
                <input
                  type="text"
                  value={config.hero.headline}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, hero: { ...p.hero, headline: e.target.value } }))
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Hero Subtitle</label>
                <textarea
                  rows={3}
                  value={config.hero.subtitle}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, hero: { ...p.hero, subtitle: e.target.value } }))
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Primary Button Text</label>
                  <input
                    type="text"
                    value={config.hero.primaryCtaLabel}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, primaryCtaLabel: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Primary Button Link</label>
                  <input
                    type="text"
                    value={config.hero.primaryCtaHref}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, primaryCtaHref: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Secondary Button Text</label>
                  <input
                    type="text"
                    value={config.hero.secondaryCtaLabel}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, secondaryCtaLabel: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Secondary Button Link</label>
                  <input
                    type="text"
                    value={config.hero.secondaryCtaHref}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, secondaryCtaHref: e.target.value } }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Hero Background Picture / Video */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Hero Background Picture or Video</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Display a full-bleed photo or looping video behind the hero banner. Files upload straight to your local <code className="font-mono">uploads/</code> folder.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Hero Background Type</label>
                  <select
                    value={config.hero.backgroundType}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        hero: { ...p.hero, backgroundType: e.target.value as HeroBackgroundType }
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="none">Theme Gradient (Default)</option>
                    <option value="image">Background Picture</option>
                    <option value="video">Background Video</option>
                  </select>
                </div>

                {config.hero.backgroundType !== "none" && (
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700">
                      Background Overlay Scrim ({config.hero.backgroundOverlayOpacity}%)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={95}
                      value={config.hero.backgroundOverlayOpacity}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, backgroundOverlayOpacity: Number(e.target.value) }
                        }))
                      }
                      className="mt-3 w-full accent-indigo-600"
                    />
                  </div>
                )}
              </div>

              {config.hero.backgroundType === "image" && (
                <MediaPickerField
                  label="Hero Background Picture"
                  acceptType="image"
                  value={config.hero.backgroundImageUrl}
                  onChange={(url) =>
                    setConfig((p) => ({ ...p, hero: { ...p.hero, backgroundImageUrl: url } }))
                  }
                />
              )}

              {config.hero.backgroundType === "video" && (
                <MediaPickerField
                  label="Hero Background Video (MP4 / WEBM)"
                  acceptType="video"
                  value={config.hero.backgroundVideoUrl}
                  onChange={(url) =>
                    setConfig((p) => ({ ...p, hero: { ...p.hero, backgroundVideoUrl: url } }))
                  }
                />
              )}
            </div>

            {/* Hero Feature Picture / Video */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Hero Showcase Picture or Video</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add a featured portrait, product mockup image, or intro/demo video card inside the hero section.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Showcase Media Type</label>
                  <select
                    value={config.hero.mediaType}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        hero: { ...p.hero, mediaType: e.target.value as HeroMediaType }
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="none">None</option>
                    <option value="image">Hero Picture</option>
                    <option value="video">Hero Video</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Hero Media Layout</label>
                  <select
                    value={config.hero.layout}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        hero: { ...p.hero, layout: e.target.value as HeroLayout }
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="split">Side-by-Side Split (Text + Media)</option>
                    <option value="centered">Centered Stack (Media Below Buttons)</option>
                  </select>
                </div>
              </div>

              {config.hero.mediaType !== "none" && (
                <>
                  <MediaPickerField
                    label={config.hero.mediaType === "video" ? "Hero Showcase Video" : "Hero Showcase Picture"}
                    acceptType={config.hero.mediaType === "video" ? "video" : "image"}
                    value={config.hero.mediaUrl}
                    onChange={(url) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, mediaUrl: url } }))
                    }
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-700">
                        Caption (Optional)
                      </label>
                      <input
                        type="text"
                        value={config.hero.mediaCaption}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, hero: { ...p.hero, mediaCaption: e.target.value } }))
                        }
                        placeholder="e.g. Live platform walkthrough"
                        className={inputClass}
                      />
                    </div>

                    {config.hero.mediaType === "video" && (
                      <label className="flex items-center gap-2.5 cursor-pointer pt-5">
                        <input
                          type="checkbox"
                          checked={config.hero.videoAutoPlay}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              hero: { ...p.hero, videoAutoPlay: e.target.checked }
                            }))
                          }
                          className="h-4 w-4 rounded text-indigo-600"
                        />
                        <span className="text-sm font-semibold text-slate-800">
                          Auto-play muted loop
                        </span>
                      </label>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Metrics */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.hero.showMetrics}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, hero: { ...p.hero, showMetrics: e.target.checked } }))
                    }
                    className="h-4 w-4 rounded text-indigo-600"
                  />
                  <span className="text-base font-bold text-slate-900">Show Hero Metrics Row</span>
                </label>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setConfig((p) => ({
                      ...p,
                      hero: { ...p.hero, metrics: [...p.hero.metrics, { value: "10+", label: "New Metric" }] }
                    }))
                  }
                  className="gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Metric</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {config.hero.metrics.map((m, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500">Metric #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              metrics: p.hero.metrics.filter((_, i) => i !== idx)
                            }
                          }))
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={m.value}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            metrics: p.hero.metrics.map((item, i) =>
                              i === idx ? { ...item, value: e.target.value } : item
                            )
                          }
                        }))
                      }
                      placeholder="Value (e.g. 8+)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold text-slate-900"
                    />
                    <input
                      type="text"
                      value={m.label}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            metrics: p.hero.metrics.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            )
                          }
                        }))
                      }
                      placeholder="Label"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: HOME SECTIONS */}
        {activeTab === "sections" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.homeSections.showFeaturedProjects}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      homeSections: { ...p.homeSections, showFeaturedProjects: e.target.checked }
                    }))
                  }
                  className="h-4 w-4 rounded text-indigo-600"
                />
                <span className="text-base font-bold text-slate-900">Featured Projects Section</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Badge</label>
                  <input
                    type="text"
                    value={config.homeSections.featuredBadge}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, featuredBadge: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Heading</label>
                  <input
                    type="text"
                    value={config.homeSections.featuredTitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, featuredTitle: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Link Label</label>
                  <input
                    type="text"
                    value={config.homeSections.featuredLinkLabel}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, featuredLinkLabel: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    Controls the <strong>Home Page</strong> Featured Projects section.
                  </span>
                  {config.pages.projects.layoutStyle !== config.homeSections.featuredLayout && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({
                          ...p,
                          pages: {
                            ...p.pages,
                            projects: {
                              ...p.pages.projects,
                              layoutStyle: p.homeSections.featuredLayout
                            }
                          }
                        }))
                      }
                      className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                    >
                      Apply same layout to Projects Page too
                    </button>
                  )}
                </div>
                <ProjectLayoutSelector
                  label="Featured Projects Structure (5 Layouts)"
                  value={(config.homeSections.featuredLayout || "spotlight-grid") as ProjectLayoutStyle}
                  onChange={(featuredLayout) =>
                    setConfig((p) => ({
                      ...p,
                      homeSections: { ...p.homeSections, featuredLayout }
                    }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700">
                      Max Projects on Home
                    </label>
                    <select
                      value={config.homeSections.featuredMaxItems ?? 6}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          homeSections: { ...p.homeSections, featuredMaxItems: Number(e.target.value) }
                        }))
                      }
                      className={inputClass}
                    >
                      <option value={3}>Show up to 3 projects</option>
                      <option value={4}>Show up to 4 projects</option>
                      <option value={6}>Show up to 6 projects</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer pt-4">
                    <input
                      type="checkbox"
                      checked={config.homeSections.featuredShowTechTags ?? true}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          homeSections: { ...p.homeSections, featuredShowTechTags: e.target.checked }
                        }))
                      }
                      className="h-4 w-4 rounded text-indigo-600"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-slate-700">Show Tech Stack Pills</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer pt-4">
                    <input
                      type="checkbox"
                      checked={config.homeSections.featuredShowActionLinks ?? true}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          homeSections: { ...p.homeSections, featuredShowActionLinks: e.target.checked }
                        }))
                      }
                      className="h-4 w-4 rounded text-indigo-600"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-slate-700">
                      Show Live & Code Quick Links
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.homeSections.showSkills}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      homeSections: { ...p.homeSections, showSkills: e.target.checked }
                    }))
                  }
                  className="h-4 w-4 rounded text-indigo-600"
                />
                <span className="text-base font-bold text-slate-900">Skills Showcase Section</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Badge</label>
                  <input
                    type="text"
                    value={config.homeSections.skillsBadge}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, skillsBadge: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Heading</label>
                  <input
                    type="text"
                    value={config.homeSections.skillsTitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, skillsTitle: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Link Label</label>
                  <input
                    type="text"
                    value={config.homeSections.skillsLinkLabel}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, skillsLinkLabel: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.homeSections.showTestimonials}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      homeSections: { ...p.homeSections, showTestimonials: e.target.checked }
                    }))
                  }
                  className="h-4 w-4 rounded text-indigo-600"
                />
                <span className="text-base font-bold text-slate-900">Testimonials Section</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Badge</label>
                  <input
                    type="text"
                    value={config.homeSections.testimonialsBadge}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, testimonialsBadge: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Heading</label>
                  <input
                    type="text"
                    value={config.homeSections.testimonialsTitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, testimonialsTitle: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.homeSections.showCtaBanner}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      homeSections: { ...p.homeSections, showCtaBanner: e.target.checked }
                    }))
                  }
                  className="h-4 w-4 rounded text-indigo-600"
                />
                <span className="text-base font-bold text-slate-900">Bottom Call-to-Action Banner</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Badge</label>
                  <input
                    type="text"
                    value={config.homeSections.ctaBadge}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, ctaBadge: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">CTA Title</label>
                  <input
                    type="text"
                    value={config.homeSections.ctaTitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, ctaTitle: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">CTA Description</label>
                <textarea
                  rows={2}
                  value={config.homeSections.ctaDescription}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      homeSections: { ...p.homeSections, ctaDescription: e.target.value }
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Primary CTA Label</label>
                  <input
                    type="text"
                    value={config.homeSections.ctaPrimaryLabel}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, ctaPrimaryLabel: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Secondary CTA Label</label>
                  <input
                    type="text"
                    value={config.homeSections.ctaSecondaryLabel}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        homeSections: { ...p.homeSections, ctaSecondaryLabel: e.target.value }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ALL PAGES CONTENT */}
        {activeTab === "pages" && (
          <div className="space-y-6">
            {(["about", "projects", "experience", "education", "certifications", "contact"] as const).map(
              (pageKey) => {
                const pg = config.pages[pageKey];
                return (
                  <div key={pageKey} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-4">
                    <h2 className="text-base font-bold uppercase tracking-wider text-indigo-600">
                      {pageKey} Page
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-700">Badge</label>
                        <input
                          type="text"
                          value={pg.badge}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              pages: {
                                ...p.pages,
                                [pageKey]: { ...p.pages[pageKey], badge: e.target.value }
                              }
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase text-slate-700">Page Title</label>
                        <input
                          type="text"
                          value={pg.title}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              pages: {
                                ...p.pages,
                                [pageKey]: { ...p.pages[pageKey], title: e.target.value }
                              }
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-slate-700">Subtitle / Description</label>
                      <textarea
                        rows={2}
                        value={pg.description}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            pages: {
                              ...p.pages,
                              [pageKey]: { ...p.pages[pageKey], description: e.target.value }
                            }
                          }))
                        }
                        className={inputClass}
                      />
                    </div>

                    {pageKey === "about" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                        <div>
                          <label className="block text-xs font-semibold uppercase text-slate-700">Skills Heading</label>
                          <input
                            type="text"
                            value={config.pages.about.skillsHeading}
                            onChange={(e) =>
                              setConfig((p) => ({
                                ...p,
                                pages: {
                                  ...p.pages,
                                  about: { ...p.pages.about, skillsHeading: e.target.value }
                                }
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase text-slate-700">Achievements Heading</label>
                          <input
                            type="text"
                            value={config.pages.about.achievementsHeading}
                            onChange={(e) =>
                              setConfig((p) => ({
                                ...p,
                                pages: {
                                  ...p.pages,
                                  about: { ...p.pages.about, achievementsHeading: e.target.value }
                                }
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    )}

                    {pageKey === "projects" && (
                      <div className="space-y-4 pt-3 border-t border-slate-100">
                        <ProjectLayoutSelector
                          label="Projects Showcase Page Structure"
                          value={(config.pages.projects.layoutStyle || "grid") as ProjectLayoutStyle}
                          onChange={(layoutStyle) =>
                            setConfig((p) => ({
                              ...p,
                              pages: {
                                ...p.pages,
                                projects: { ...p.pages.projects, layoutStyle }
                              }
                            }))
                          }
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                          <div>
                            <label className="block text-xs font-semibold uppercase text-slate-700">
                              Grid Density
                            </label>
                            <select
                              value={config.pages.projects.gridColumns ?? 3}
                              onChange={(e) =>
                                setConfig((p) => ({
                                  ...p,
                                  pages: {
                                    ...p.pages,
                                    projects: {
                                      ...p.pages.projects,
                                      gridColumns: Number(e.target.value) === 2 ? 2 : 3
                                    }
                                  }
                                }))
                              }
                              className={inputClass}
                            >
                              <option value={3}>3 Columns (Balanced)</option>
                              <option value={2}>2 Columns (Spacious)</option>
                            </select>
                          </div>

                          <label className="flex items-center gap-2.5 cursor-pointer pt-4">
                            <input
                              type="checkbox"
                              checked={config.pages.projects.showTechTags ?? true}
                              onChange={(e) =>
                                setConfig((p) => ({
                                  ...p,
                                  pages: {
                                    ...p.pages,
                                    projects: { ...p.pages.projects, showTechTags: e.target.checked }
                                  }
                                }))
                              }
                              className="h-4 w-4 rounded text-indigo-600"
                            />
                            <span className="text-xs sm:text-sm font-semibold text-slate-700">Show Tech Stack</span>
                          </label>

                          <label className="flex items-center gap-2.5 cursor-pointer pt-4">
                            <input
                              type="checkbox"
                              checked={config.pages.projects.showQuickActions ?? true}
                              onChange={(e) =>
                                setConfig((p) => ({
                                  ...p,
                                  pages: {
                                    ...p.pages,
                                    projects: { ...p.pages.projects, showQuickActions: e.target.checked }
                                  }
                                }))
                              }
                              className="h-4 w-4 rounded text-indigo-600"
                            />
                            <span className="text-xs sm:text-sm font-semibold text-slate-700">
                              Show Live & Code Buttons
                            </span>
                          </label>
                        </div>
                      </div>
                    )}

                    {pageKey === "contact" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                        <div>
                          <label className="block text-xs font-semibold uppercase text-slate-700">
                            Contact Email Override
                          </label>
                          <input
                            type="email"
                            value={config.pages.contact.contactEmailOverride}
                            onChange={(e) =>
                              setConfig((p) => ({
                                ...p,
                                pages: {
                                  ...p.pages,
                                  contact: { ...p.pages.contact, contactEmailOverride: e.target.value }
                                }
                              }))
                            }
                            placeholder="Optional override email"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase text-slate-700">
                            Submit Button Text
                          </label>
                          <input
                            type="text"
                            value={config.pages.contact.submitButtonLabel}
                            onChange={(e) =>
                              setConfig((p) => ({
                                ...p,
                                pages: {
                                  ...p.pages,
                                  contact: { ...p.pages.contact, submitButtonLabel: e.target.value }
                                }
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
            )}

            {/* Resume Page */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-4">
              <h2 className="text-base font-bold uppercase tracking-wider text-indigo-600">Resume Page</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Badge</label>
                  <input
                    type="text"
                    value={config.pages.resume.badge}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        pages: { ...p.pages, resume: { ...p.pages.resume, badge: e.target.value } }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">Title</label>
                  <input
                    type="text"
                    value={config.pages.resume.title}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        pages: { ...p.pages, resume: { ...p.pages.resume, title: e.target.value } }
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg" loading={saving} loadingText="Publishing..." className="gap-2">
            <Save className="h-4 w-4" />
            <span>Save & Publish Changes</span>
          </Button>
        </div>
      </form>
    </div>
    </SmoothLoad>
  );
}

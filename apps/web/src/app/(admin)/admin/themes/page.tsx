"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, ShieldAlert, Eye, EyeOff } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth.store";
import { Button } from "@/components/ui/button";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { SmoothLoad, ensureMinDuration } from "@/components/ui/smooth-load";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import { FONT_OPTIONS, FontStyle, RadiusStyle, resolveMediaUrl } from "@/lib/site-config";

interface DbThemePack {
  id: string;
  slug: string;
  name: string;
  description: string;
  isDark: boolean;
  wallpaperUrl: string;
  overlayOpacity: number;
  fontStyle: string;
  cardRadius: string;
  isActive: boolean;
  isSystem: boolean;
  vars: any;
}

export default function AdminThemeStudioPage() {
  const { user: currentUser } = useAuthStore();
  const [themes, setThemes] = useState<DbThemePack[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // New Theme Builder state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isDark, setIsDark] = useState(false);
  const [wallpaperUrl, setWallpaperUrl] = useState("/themes/windows-bloom-light.svg");
  const [overlayOpacity, setOverlayOpacity] = useState(40);
  const [fontStyle, setFontStyle] = useState<FontStyle>("system");
  const [cardRadius, setCardRadius] = useState<RadiusStyle>("rounded");
  const [accentColor, setAccentColor] = useState("#7c3aed");
  const [bgPageColor, setBgPageColor] = useState("#f5f3ff");

  const loadThemes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/themes?all=true");
      setThemes(res.data?.data || []);
    } catch {
      setError("Failed to load platform themes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadThemes();
  }, [loadThemes]);

  const handleToggleDarkPreset = (dark: boolean) => {
    setIsDark(dark);
    if (dark) {
      setBgPageColor("#090d16");
      setWallpaperUrl("/themes/windows-bloom-dark.svg");
    } else {
      setBgPageColor("#f8fafc");
      setWallpaperUrl("/themes/windows-bloom-light.svg");
    }
  };

  const handleCreateTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !wallpaperUrl.trim()) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    const vars = isDark
      ? {
          bgPage: bgPageColor,
          bgSurface: "rgba(15, 23, 42, 0.8)",
          bgMuted: "rgba(30, 41, 59, 0.84)",
          bgHeader: "rgba(10, 15, 28, 0.82)",
          textMain: "#f8fafc",
          textMuted: "#cbd5e1",
          borderColor: `${accentColor}44`,
          accent: accentColor,
          accentHover: accentColor,
          onAccent: "#ffffff",
          accentSoft: `${accentColor}26`,
          accentText: accentColor,
          accentBorder: `${accentColor}66`,
          heroFrom: `${accentColor}22`,
          heroVia: "rgba(15, 23, 42, 0.55)",
          heroTo: bgPageColor,
          ctaFrom: accentColor,
          ctaTo: "#1e1b4b"
        }
      : {
          bgPage: bgPageColor,
          bgSurface: "rgba(255, 255, 255, 0.85)",
          bgMuted: "rgba(241, 245, 249, 0.88)",
          bgHeader: "rgba(255, 255, 255, 0.82)",
          textMain: "#0f172a",
          textMuted: "#475569",
          borderColor: "rgba(203, 213, 225, 0.85)",
          accent: accentColor,
          accentHover: accentColor,
          onAccent: "#ffffff",
          accentSoft: `${accentColor}1a`,
          accentText: accentColor,
          accentBorder: `${accentColor}55`,
          heroFrom: `${accentColor}1f`,
          heroVia: "rgba(255, 255, 255, 0.55)",
          heroTo: bgPageColor,
          ctaFrom: accentColor,
          ctaTo: "#312e81"
        };

    const startedAt = Date.now();
    try {
      const res = await apiClient.post("/themes", {
        name: name.trim(),
        description: description.trim() || "Custom Windows-style theme created by Super Admin.",
        isDark,
        wallpaperUrl,
        overlayOpacity,
        fontStyle,
        cardRadius,
        vars
      });
      await ensureMinDuration(startedAt);
      if (res.data?.data) {
        setThemes((prev) => [...prev, res.data.data]);
      }
      setName("");
      setDescription("");
      setSuccess("New theme published! All approved users can now select it for their portfolios.");
    } catch (err: any) {
      await ensureMinDuration(startedAt);
      setError(err.response?.data?.message || "Failed to create theme.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (theme: DbThemePack) => {
    try {
      await apiClient.put(`/themes/${theme.id}`, { isActive: !theme.isActive });
      setThemes((prev) => prev.map((t) => (t.id === theme.id ? { ...t, isActive: !t.isActive } : t)));
    } catch {
      setError("Failed to toggle theme visibility.");
    }
  };

  const deleteTheme = async (theme: DbThemePack) => {
    if (!confirm(`Delete custom theme "${theme.name}"?`)) return;
    setDeletingId(theme.id);
    try {
      await apiClient.delete(`/themes/${theme.id}`);
      setThemes((prev) => prev.filter((t) => t.id !== theme.id));
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete theme.");
    } finally {
      setDeletingId(null);
    }
  };

  if (currentUser && currentUser.role !== "SUPER_ADMIN") {
    return (
      <div className="max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-600 mb-3" />
        <h2 className="text-lg font-bold text-slate-900">Super Admin Access Required</h2>
        <p className="mt-1 text-sm text-slate-600">Only the Super Admin can add or manage global platform themes.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Super Admin Theme Studio
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create new platform-wide themes with custom wallpapers, colors, and typography. Every approved user can apply them to their portfolio.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 font-medium">
          {success}
        </div>
      )}

      {/* Create New Theme Form */}
      <form onSubmit={handleCreateTheme} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
        <h2 className="text-lg font-bold text-slate-900">Create & Publish a New Theme</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Theme Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aurora Violet Glass"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description shown to users"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        <MediaPickerField
          label="Theme Default Wallpaper *"
          acceptType="image"
          value={wallpaperUrl}
          onChange={setWallpaperUrl}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Mode</label>
            <select
              value={isDark ? "dark" : "light"}
              onChange={(e) => handleToggleDarkPreset(e.target.value === "dark")}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
            >
              <option value="light">Light Glass</option>
              <option value="dark">Dark Acrylic</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Accent Color</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-10 w-12 rounded-lg border border-slate-300 cursor-pointer"
              />
              <span className="text-xs font-mono text-slate-600">{accentColor}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Canvas Tint</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={bgPageColor}
                onChange={(e) => setBgPageColor(e.target.value)}
                className="h-10 w-12 rounded-lg border border-slate-300 cursor-pointer"
              />
              <span className="text-xs font-mono text-slate-600">{bgPageColor}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Font Style</label>
            <select
              value={fontStyle}
              onChange={(e) => setFontStyle(e.target.value as FontStyle)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
            >
              {FONT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} ({opt.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-700">Corners</label>
            <select
              value={cardRadius}
              onChange={(e) => setCardRadius(e.target.value as RadiusStyle)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
            >
              <option value="rounded">Rounded</option>
              <option value="sharp">Sharp</option>
              <option value="pill">Pill</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-700">
            Wallpaper Overlay Opacity ({overlayOpacity}%)
          </label>
          <input
            type="range"
            min={0}
            max={90}
            value={overlayOpacity}
            onChange={(e) => setOverlayOpacity(Number(e.target.value))}
            className="mt-2 w-full max-w-sm accent-indigo-600"
          />
        </div>

        <Button type="submit" size="md" loading={saving} loadingText="Adding Theme..." className="gap-1.5">
          <Plus className="h-4 w-4" />
          <span>Add Theme to Platform</span>
        </Button>
      </form>

      {/* Catalog List */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Platform Theme Catalog ({themes.length})</h2>
        <SmoothLoad loading={loading} fallback={<CardGridSkeleton count={3} />}>
          {() => (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {themes.map((t) => (
              <div
                key={t.id}
                className={`rounded-2xl border bg-white p-4 shadow-sm flex flex-col justify-between ${
                  t.isActive ? "border-slate-200" : "border-slate-200 opacity-60"
                }`}
              >
                <div>
                  <div
                    className="h-24 w-full rounded-xl border mb-3 bg-cover bg-center p-2.5 flex items-end justify-between"
                    style={{ backgroundImage: `url("${resolveMediaUrl(t.wallpaperUrl)}")` }}
                  >
                    <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-slate-900">
                      {t.isDark ? "Dark" : "Light"}
                    </span>
                    <span
                      className="h-4 w-8 rounded"
                      style={{ backgroundColor: t.vars?.accent || "#2563eb" }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-900">{t.name}</h3>
                    <span className="text-[10px] font-bold uppercase text-slate-400">
                      {t.isSystem ? "Default" : "Custom"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{t.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Button variant="secondary" size="sm" onClick={() => toggleActive(t)} className="gap-1">
                    {t.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>{t.isActive ? "Active" : "Hidden"}</span>
                  </Button>
                  {!t.isSystem && (
                    <Button
                      variant="danger"
                      size="sm"
                      loading={deletingId === t.id}
                      onClick={() => deleteTheme(t)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            </div>
          )}
        </SmoothLoad>
      </div>
    </div>
  );
}

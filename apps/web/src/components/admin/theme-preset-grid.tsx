"use client";

import React from "react";
import { Check } from "lucide-react";
import { resolveMediaUrl, THEME_PRESETS, ThemeId, ThemePreset } from "@/lib/site-config";

interface ThemePresetGridProps {
  selectedThemeId: ThemeId;
  recommendedThemeId?: string | null;
  themes?: ThemePreset[];
  onSelect: (themeId: ThemeId) => void;
}

export function ThemePresetGrid({
  selectedThemeId,
  recommendedThemeId,
  themes,
  onSelect
}: ThemePresetGridProps) {
  const list = themes && themes.length > 0 ? themes : THEME_PRESETS;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {list.map((preset) => {
        const selected = selectedThemeId === preset.id;
        const isAiPick = recommendedThemeId === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset.id)}
            className={`text-left rounded-2xl border-2 p-3.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md ${
              selected
                ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-200 shadow-sm"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            {/* Wallpaper Thumbnail with Frosted Windows Card Preview */}
            <div
              className="relative h-24 w-full overflow-hidden rounded-xl border mb-3 p-2.5 flex flex-col justify-between bg-cover bg-center"
              style={{
                backgroundImage: `url("${resolveMediaUrl(preset.wallpaperUrl)}")`,
                borderColor: preset.vars.borderColor
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold backdrop-blur-md border"
                  style={{
                    backgroundColor: preset.vars.bgSurface,
                    color: preset.preview.text,
                    borderColor: preset.vars.borderColor
                  }}
                >
                  {preset.isDark ? "Dark Theme" : "Light Theme"}
                </span>

                <div className="flex items-center gap-1.5">
                  {isAiPick && (
                    <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                      AI Pick
                    </span>
                  )}
                  {selected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </div>

              <div
                className="rounded-lg border px-2.5 py-1.5 backdrop-blur-md flex items-center justify-between"
                style={{
                  backgroundColor: preset.vars.bgSurface,
                  borderColor: preset.vars.borderColor
                }}
              >
                <span
                  className="text-[11px] font-bold truncate"
                  style={{ color: preset.preview.text }}
                >
                  {preset.name}
                </span>
                <span
                  className="h-3.5 w-8 rounded shrink-0"
                  style={{ backgroundColor: preset.preview.accent }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-sm text-slate-900">{preset.name}</span>
              <span className="text-[10px] font-medium uppercase text-slate-400">
                {preset.fontStyle} • {preset.cardRadius}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">{preset.description}</p>
          </button>
        );
      })}
    </div>
  );
}

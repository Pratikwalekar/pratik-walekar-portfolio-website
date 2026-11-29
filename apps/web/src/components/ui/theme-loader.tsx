"use client";

import React, { useEffect, useState } from "react";
import { LoaderStyle } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const LOADER_STORAGE_KEY = "portfolio_loader_style";
const LOADER_THEME_STORAGE_KEY = "portfolio_loader_theme";
const THEME_ACCENT_KEYS = ["--accent", "--accent-soft", "--accent-text", "--on-accent"] as const;

export function syncThemeAccentVars(vars: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    const picked: Record<string, string> = {};
    for (const k of THEME_ACCENT_KEYS) {
      if (typeof vars[k] === "string" && vars[k]) {
        picked[k] = vars[k];
      }
    }
    if (Object.keys(picked).length > 0) {
      localStorage.setItem(LOADER_THEME_STORAGE_KEY, JSON.stringify(picked));
    }
  } catch {
    // Ignore storage errors
  }
}

export function applyCachedThemeAccentVars() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(LOADER_THEME_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string>;
    const rootStyle = document.documentElement.style;
    for (const k of THEME_ACCENT_KEYS) {
      if (typeof parsed[k] === "string" && parsed[k]) {
        rootStyle.setProperty(k, parsed[k]);
      }
    }
  } catch {
    // Ignore parse errors
  }
}

export function getSavedLoaderStyle(): LoaderStyle {
  if (typeof window === "undefined") return "ring";
  const val = localStorage.getItem(LOADER_STORAGE_KEY) as LoaderStyle | null;
  if (val && ["ring", "orbit", "pulse-dots", "bars", "square-morph"].includes(val)) {
    return val;
  }
  return "ring";
}

export function syncLoaderStyle(style: LoaderStyle) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOADER_STORAGE_KEY, style);
  window.dispatchEvent(new CustomEvent("app:loader-style-change", { detail: style }));
}

interface ThemeLoaderProps {
  style?: LoaderStyle;
  size?: "sm" | "md" | "lg";
  onAccent?: boolean;
  className?: string;
}

export function ThemeLoader({
  style,
  size = "md",
  onAccent = false,
  className
}: ThemeLoaderProps) {
  const [activeStyle, setActiveStyle] = useState<LoaderStyle>(style || "ring");

  useEffect(() => {
    if (style) {
      setActiveStyle(style);
      return;
    }
    setActiveStyle(getSavedLoaderStyle());

    const onStyleChange = (e: Event) => {
      const custom = e as CustomEvent<LoaderStyle>;
      if (custom.detail) setActiveStyle(custom.detail);
    };
    window.addEventListener("app:loader-style-change", onStyleChange);
    return () => window.removeEventListener("app:loader-style-change", onStyleChange);
  }, [style]);

  const primaryColor = onAccent ? "var(--on-accent, #ffffff)" : "var(--accent, #4f46e5)";
  const trackColor = onAccent ? "rgba(255,255,255,0.28)" : "var(--accent-soft, rgba(79,70,229,0.2))";
  const secondaryColor = onAccent ? "rgba(255,255,255,0.8)" : "var(--accent-text, #4338ca)";

  const dims = {
    sm: { box: "h-4 w-4", border: "border-2", dot: "h-1.5 w-1.5", bar: "w-0.5 h-3.5", gap: "gap-0.5" },
    md: { box: "h-7 w-7", border: "border-[3px]", dot: "h-2 w-2", bar: "w-1 h-6", gap: "gap-1" },
    lg: { box: "h-10 w-10", border: "border-4", dot: "h-2.5 w-2.5", bar: "w-1.5 h-8", gap: "gap-1.5" }
  }[size];

  if (activeStyle === "orbit") {
    return (
      <span
        role="status"
        aria-label="Loading"
        className={cn("relative inline-flex items-center justify-center shrink-0", dims.box, className)}
      >
        <span
          className={cn("absolute inset-0 rounded-full animate-spin", dims.border)}
          style={{ borderColor: trackColor, borderTopColor: primaryColor }}
        />
        <span
          className={cn("absolute inset-[24%] rounded-full animate-loader-reverse", dims.border)}
          style={{ borderColor: "transparent", borderBottomColor: secondaryColor, borderLeftColor: secondaryColor }}
        />
      </span>
    );
  }

  if (activeStyle === "pulse-dots") {
    return (
      <span
        role="status"
        aria-label="Loading"
        className={cn("inline-flex items-center justify-center shrink-0", dims.gap, className)}
      >
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className={cn("rounded-full animate-loader-dot", dims.dot)}
            style={{ backgroundColor: primaryColor, animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
    );
  }

  if (activeStyle === "bars") {
    return (
      <span
        role="status"
        aria-label="Loading"
        className={cn("inline-flex items-center justify-center shrink-0", dims.gap, className)}
      >
        {[0, 110, 220, 330, 440].map((delay) => (
          <span
            key={delay}
            className={cn("rounded-full animate-loader-bar origin-center", dims.bar)}
            style={{ backgroundColor: primaryColor, animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
    );
  }

  if (activeStyle === "square-morph") {
    return (
      <span
        role="status"
        aria-label="Loading"
        className={cn("inline-block shrink-0 animate-loader-morph", dims.box, dims.border, className)}
        style={{
          borderColor: primaryColor,
          backgroundColor: trackColor
        }}
      />
    );
  }

  // Default: "ring"
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn("inline-block rounded-full animate-spin shrink-0", dims.box, dims.border, className)}
      style={{
        borderColor: trackColor,
        borderTopColor: primaryColor
      }}
    />
  );
}

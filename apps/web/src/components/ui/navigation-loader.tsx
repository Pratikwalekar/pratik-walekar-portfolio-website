"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { applyCachedThemeAccentVars, ThemeLoader } from "@/components/ui/theme-loader";

const REFRESH_MIN_MS = 480;
const FADE_OUT_MS = 300;

export function triggerRouteLoader() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("app:route-loading-start"));
  }
}

export function NavigationLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [mounted, setMounted] = useState(false);

  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const didInitialPathnameRunRef = useRef(false);

  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finishLoading = useCallback(
    (delayBeforeFadeMs = 120) => {
      clearAllTimers();
      settleTimerRef.current = setTimeout(() => {
        setExiting(true);
        fadeTimerRef.current = setTimeout(() => {
          setVisible(false);
          setExiting(false);
        }, FADE_OUT_MS);
      }, delayBeforeFadeMs);
    },
    [clearAllTimers]
  );

  const startLoading = useCallback(() => {
    clearAllTimers();
    setExiting(false);
    setVisible(true);

    // Safety fallback so loader never stays stuck
    safetyTimerRef.current = setTimeout(() => {
      setExiting(true);
      fadeTimerRef.current = setTimeout(() => {
        setVisible(false);
        setExiting(false);
      }, FADE_OUT_MS);
    }, 4500);
  }, [clearAllTimers]);

  // Initial page load / browser refresh loader
  useEffect(() => {
    applyCachedThemeAccentVars();
    setMounted(true);

    const startedAt = Date.now();
    const completeInitialLoad = () => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, REFRESH_MIN_MS - elapsed);
      finishLoading(remaining);
    };

    if (document.readyState === "complete") {
      completeInitialLoad();
    } else {
      window.addEventListener("load", completeInitialLoad, { once: true });
      safetyTimerRef.current = setTimeout(() => {
        finishLoading(0);
      }, 3000);
    }

    return () => {
      window.removeEventListener("load", completeInitialLoad);
      clearAllTimers();
    };
  }, [finishLoading, clearAllTimers]);

  // Dismiss programmatic route transition loader when pathname changes
  useEffect(() => {
    if (!didInitialPathnameRunRef.current) {
      didInitialPathnameRunRef.current = true;
      return;
    }
    if (visibleRef.current) {
      finishLoading(140);
    }
  }, [pathname, finishLoading]);

  // Listen to explicit route redirects, browser reload, and bfcache restore
  useEffect(() => {
    const onCustomStart = () => startLoading();
    const onBeforeUnload = () => startLoading();
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        finishLoading(0);
      }
    };

    window.addEventListener("app:route-loading-start", onCustomStart);
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("app:route-loading-start", onCustomStart);
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [startLoading, finishLoading]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/15 backdrop-blur-[3px] pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        exiting ? "opacity-0 blur-[2px]" : "opacity-100"
      )}
    >
      {mounted && (
        <div
          className={cn(
            "flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            exiting ? "opacity-0 scale-90" : "animate-fade-in opacity-100 scale-100"
          )}
          style={{
            filter: "drop-shadow(0 6px 20px var(--accent-soft, rgba(79,70,229,0.28)))"
          }}
        >
          <ThemeLoader size="lg" />
        </div>
      )}
    </div>
  );
}

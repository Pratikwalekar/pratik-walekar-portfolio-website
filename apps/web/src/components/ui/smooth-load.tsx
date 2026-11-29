"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const DEFAULT_MIN_LOADER_MS = 280;
const CROSSFADE_MS = 300;

export async function ensureMinDuration(startedAt: number, minMs = 380): Promise<void> {
  const remaining = minMs - (Date.now() - startedAt);
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
}

interface SmoothLoadProps {
  loading: boolean;
  fallback: React.ReactNode;
  children: React.ReactNode | (() => React.ReactNode);
  minLoaderMs?: number;
  className?: string;
}

export function SmoothLoad({
  loading,
  fallback,
  children,
  minLoaderMs = DEFAULT_MIN_LOADER_MS,
  className
}: SmoothLoadProps) {
  const [phase, setPhase] = useState<"loading" | "crossfade" | "ready">(loading ? "loading" : "ready");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const startedAtRef = useRef<number>(loading ? Date.now() : 0);
  const waitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (waitTimerRef.current) {
      clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    if (loading) {
      startedAtRef.current = Date.now();
      if (phaseRef.current !== "loading") {
        setPhase("loading");
      }
      return;
    }

    if (phaseRef.current === "ready") return;

    const elapsed = startedAtRef.current ? Date.now() - startedAtRef.current : minLoaderMs;
    const waitBeforeFade = Math.max(0, minLoaderMs - elapsed);

    waitTimerRef.current = setTimeout(() => {
      setPhase("crossfade");
      fadeTimerRef.current = setTimeout(() => {
        setPhase("ready");
      }, CROSSFADE_MS);
    }, waitBeforeFade);

    return () => {
      if (waitTimerRef.current) clearTimeout(waitTimerRef.current);
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    };
  }, [loading, minLoaderMs]);

  const showLoader = phase === "loading" || phase === "crossfade";
  const showContent = phase === "crossfade" || phase === "ready";

  return (
    <div className={cn("grid w-full min-w-0", className)}>
      {showLoader && (
        <div
          style={{ gridArea: "1 / 1" }}
          aria-hidden={phase === "crossfade"}
          className={cn(
            "min-w-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            phase === "crossfade"
              ? "opacity-0 -translate-y-1.5 scale-[0.985] blur-[2px] pointer-events-none select-none"
              : "animate-fade-in opacity-100 scale-100 blur-0"
          )}
        >
          {fallback}
        </div>
      )}

      {showContent && (
        <div style={{ gridArea: "1 / 1" }} className="animate-content-reveal min-w-0">
          {typeof children === "function" ? children() : children}
        </div>
      )}
    </div>
  );
}

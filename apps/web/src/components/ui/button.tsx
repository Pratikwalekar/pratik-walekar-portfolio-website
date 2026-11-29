"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ThemeLoader } from "@/components/ui/theme-loader";

const MIN_LOADER_MS = 450;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  loadingText?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      loadingText,
      disabled,
      onClick,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const [visibleLoading, setVisibleLoading] = useState(Boolean(loading));
    const loadingStartedAtRef = useRef<number>(loading ? Date.now() : 0);
    const minTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
      if (minTimerRef.current) {
        clearTimeout(minTimerRef.current);
        minTimerRef.current = null;
      }

      if (loading) {
        loadingStartedAtRef.current = Date.now();
        setVisibleLoading(true);
      } else {
        const elapsed = loadingStartedAtRef.current ? Date.now() - loadingStartedAtRef.current : MIN_LOADER_MS;
        const remaining = Math.max(0, MIN_LOADER_MS - elapsed);
        if (remaining === 0) {
          loadingStartedAtRef.current = 0;
          setVisibleLoading(false);
        } else {
          minTimerRef.current = setTimeout(() => {
            loadingStartedAtRef.current = 0;
            setVisibleLoading(false);
          }, remaining);
        }
      }

      return () => {
        if (minTimerRef.current) clearTimeout(minTimerRef.current);
      };
    }, [loading]);

    const isLoading = Boolean(loading || visibleLoading);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isLoading || disabled) {
        e.preventDefault();
        return;
      }
      onClick?.(e);
    };

    const base =
      "theme-btn-radius inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none active:scale-[0.97] select-none cursor-pointer";
    const variants = {
      primary: "theme-accent-bg shadow-md hover:shadow-lg",
      secondary: "theme-surface border hover:opacity-90 shadow-sm",
      outline: "border theme-border theme-text-main hover:opacity-80 bg-transparent",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-200"
    };
    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-4 py-2.5 text-sm",
      lg: "px-6 py-3 text-base"
    };

    const useLightSpinner = variant === "primary" || variant === "danger";

    return (
      <button
        ref={ref}
        style={style}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        onClick={handleClick}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <ThemeLoader size="sm" onAccent={useLightSpinner} />}
        {isLoading && loadingText ? <span>{loadingText}</span> : children}
      </button>
    );
  }
);
Button.displayName = "Button";

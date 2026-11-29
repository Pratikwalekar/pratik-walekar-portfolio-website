import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeLoader } from "@/components/ui/theme-loader";
import { CardGridSkeleton, ListSkeleton } from "@/components/ui/skeleton";

export function LoadingState({
  message = "Loading content...",
  variant = "cards"
}: {
  message?: string;
  variant?: "cards" | "list" | "spinner";
}) {
  if (variant === "spinner") {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 theme-text-muted animate-fade-in">
        <ThemeLoader size="lg" />
        <div className="text-sm font-medium">{message}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-center gap-2.5 text-xs font-medium theme-text-muted">
        <ThemeLoader size="sm" />
        <span>{message}</span>
      </div>
      {variant === "list" ? <ListSkeleton count={3} /> : <CardGridSkeleton count={3} />}
    </div>
  );
}

export function ErrorState({
  message = "Could not load data from the server.",
  onRetry
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-red-300/60 bg-red-500/10 p-8 text-center animate-fade-up">
      <h3 className="text-base font-bold text-red-500">Unable to load data</h3>
      <p className="mt-1.5 text-sm theme-text-muted">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  ctaLabel = "Open CMS Admin",
  ctaHref = "/login"
}: {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="theme-surface mx-auto max-w-lg border-2 border-dashed p-8 sm:p-12 text-center shadow-sm animate-fade-up">
      <h3 className="theme-text-main text-lg font-bold">{title}</h3>
      <p className="theme-text-muted mt-2 text-sm leading-relaxed">{description}</p>
      {ctaLabel && ctaHref && (
        <div className="mt-6">
          <Link href={ctaHref}>
            <Button size="md">{ctaLabel}</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

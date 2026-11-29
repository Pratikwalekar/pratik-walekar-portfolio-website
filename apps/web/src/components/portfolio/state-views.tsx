import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LoadingState({ message = "Loading content..." }: { message?: string }) {
  return (
    <div className="py-16 text-center theme-text-muted">
      <div
        className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-t-transparent mb-3"
        style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
      />
      <div className="text-sm">{message}</div>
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
    <div className="mx-auto max-w-lg rounded-2xl border border-red-300/60 bg-red-500/10 p-8 text-center">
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
    <div className="theme-surface mx-auto max-w-lg border-2 border-dashed p-8 sm:p-12 text-center shadow-sm">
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

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Calendar, ExternalLink } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { SectionHeader } from "@/components/portfolio/section-header";
import { EmptyState, ErrorState, LoadingState } from "@/components/portfolio/state-views";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { formatSingleDate } from "@/lib/date";
import { useSiteConfig } from "@/components/providers/site-config-provider";

interface Certification {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string | null;
  credentialId?: string | null;
  url?: string | null;
}

export default function CertificationsPage() {
  const { config, portfolioIdentifier, portfolioData, loading: contextLoading } = useSiteConfig();
  const pageCfg = config.pages.certifications;

  const [items, setItems] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        setItems(portfolioData.certifications || []);
        setLoading(false);
        setError(null);
      } else if (!contextLoading) {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get("/certifications");
      setItems(res.data?.data || []);
    } catch {
      setError("Could not fetch certifications from the backend API.");
    } finally {
      setLoading(false);
    }
  }, [portfolioIdentifier, portfolioData, contextLoading]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20">
      <SectionHeader badge={pageCfg.badge} title={pageCfg.title} description={pageCfg.description} />

      <div className="mt-12 sm:mt-16">
        <SmoothLoad loading={loading} fallback={<LoadingState message="Loading certifications..." />}>
          {() =>
            error ? (
              <ErrorState message={error} onRetry={loadData} />
            ) : items.length === 0 ? (
              <EmptyState
                title="No certifications added yet"
                description="Certifications added in the CMS Admin will display here with verification links."
                ctaLabel="Add Certifications in CMS"
                ctaHref="/login"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((cert, idx) => (
              <div
                key={cert.id}
                style={{ animationDelay: `${idx * 65}ms` }}
                className="animate-fade-up theme-surface theme-card-interactive flex flex-col justify-between border p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="theme-accent-soft flex h-10 w-10 items-center justify-center rounded-xl border shrink-0">
                      <BadgeCheck className="h-5 w-5" />
                    </div>
                    <span className="theme-text-muted inline-flex items-center gap-1 text-xs font-medium">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatSingleDate(cert.issueDate)}
                    </span>
                  </div>

                  <h2 className="theme-text-main mt-4 text-lg font-bold leading-snug">{cert.title}</h2>
                  <p className="theme-accent-text mt-1 text-sm font-semibold">{cert.issuer}</p>

                  {cert.credentialId && (
                    <p className="theme-text-muted mt-3 text-xs font-mono break-all">
                      ID: {cert.credentialId}
                    </p>
                  )}
                  {cert.expiryDate && (
                    <p className="theme-text-muted mt-1 text-xs">
                      Expires: {formatSingleDate(cert.expiryDate)}
                    </p>
                  )}
                </div>

                {cert.url && (
                  <div className="theme-border mt-5 pt-4 border-t">
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noreferrer"
                      className="theme-accent-text inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            ))}
              </div>
            )
          }
        </SmoothLoad>
      </div>
    </div>
  );
}

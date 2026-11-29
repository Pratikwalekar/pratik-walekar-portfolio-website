"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Briefcase, MapPin, Calendar } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { SectionHeader } from "@/components/portfolio/section-header";
import { EmptyState, ErrorState, LoadingState } from "@/components/portfolio/state-views";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { formatDateRange } from "@/lib/date";
import { useSiteConfig } from "@/components/providers/site-config-provider";

interface Experience {
  id: string;
  role: string;
  company: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  current: boolean;
  highlights: string[];
}

export default function ExperiencePage() {
  const { config, portfolioIdentifier, portfolioData, loading: contextLoading } = useSiteConfig();
  const pageCfg = config.pages.experience;

  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        setItems(portfolioData.experience || []);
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
      const res = await apiClient.get("/experience");
      setItems(res.data?.data || []);
    } catch {
      setError("Could not fetch work experience from the backend API.");
    } finally {
      setLoading(false);
    }
  }, [portfolioIdentifier, portfolioData, contextLoading]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-20">
      <SectionHeader badge={pageCfg.badge} title={pageCfg.title} description={pageCfg.description} />

      <div className="mt-12 sm:mt-16">
        <SmoothLoad loading={loading} fallback={<LoadingState message="Loading experience timeline..." />}>
          {() =>
            error ? (
              <ErrorState message={error} onRetry={loadData} />
            ) : items.length === 0 ? (
              <EmptyState
                title="No experience entries yet"
                description="Add your work history in the CMS Admin or import it automatically with AI Resume Import."
                ctaLabel="Manage Experience in CMS"
                ctaHref="/login"
              />
            ) : (
              <div className="relative space-y-6 sm:space-y-8 before:hidden sm:before:block before:absolute before:left-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--border-color)]">
            {items.map((exp, idx) => {
              const highlights = Array.isArray(exp.highlights) ? exp.highlights : [];
              return (
                <div
                  key={exp.id}
                  style={{ animationDelay: `${idx * 70}ms` }}
                  className="animate-fade-up relative sm:pl-14"
                >
                  <span className="theme-surface theme-accent-text hidden sm:flex absolute left-2 top-6 h-6 w-6 items-center justify-center rounded-full border-2 shadow-sm" style={{ borderColor: "var(--accent)" }}>
                    <Briefcase className="h-3 w-3" />
                  </span>

                  <div className="theme-surface theme-card-interactive border p-5 sm:p-7 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <h2 className="theme-text-main text-lg sm:text-xl font-bold">{exp.role}</h2>
                        <div className="theme-accent-text mt-1 text-sm font-semibold">{exp.company}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {exp.current && (
                          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-500">
                            Current
                          </span>
                        )}
                        <span className="theme-muted inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                        </span>
                      </div>
                    </div>

                    {exp.location && (
                      <div className="theme-text-muted mt-2 inline-flex items-center gap-1 text-xs">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{exp.location}</span>
                      </div>
                    )}

                    {highlights.length > 0 && (
                      <ul className="theme-border theme-text-muted mt-4 space-y-2 border-t pt-4 text-sm list-disc pl-5">
                        {highlights.map((h, i) => (
                          <li key={i} className="leading-relaxed">
                            {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
              </div>
            )
          }
        </SmoothLoad>
      </div>
    </div>
  );
}

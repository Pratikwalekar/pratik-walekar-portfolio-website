"use client";

import React, { useCallback, useEffect, useState } from "react";
import { GraduationCap, Calendar, Award } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { SectionHeader } from "@/components/portfolio/section-header";
import { EmptyState, ErrorState, LoadingState } from "@/components/portfolio/state-views";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { formatDateRange } from "@/lib/date";
import { useSiteConfig } from "@/components/providers/site-config-provider";

interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string | null;
  grade?: string | null;
}

export default function EducationPage() {
  const { config, portfolioIdentifier, portfolioData, loading: contextLoading } = useSiteConfig();
  const pageCfg = config.pages.education;

  const [items, setItems] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        setItems(portfolioData.education || []);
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
      const res = await apiClient.get("/education");
      setItems(res.data?.data || []);
    } catch {
      setError("Could not fetch education records from the backend API.");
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
        <SmoothLoad loading={loading} fallback={<LoadingState message="Loading education records..." />}>
          {() =>
            error ? (
              <ErrorState message={error} onRetry={loadData} />
            ) : items.length === 0 ? (
              <EmptyState
                title="No education entries yet"
                description="Add your academic background through the CMS Admin or AI Resume Import."
                ctaLabel="Manage Education in CMS"
                ctaHref="/login"
              />
            ) : (
              <div className="grid grid-cols-1 gap-6">
            {items.map((edu, idx) => (
              <div
                key={edu.id}
                style={{ animationDelay: `${idx * 70}ms` }}
                className="animate-fade-up theme-surface theme-card-interactive border p-6 sm:p-7 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="theme-accent-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="theme-text-main text-lg sm:text-xl font-bold">
                        {edu.degree} in {edu.field}
                      </h2>
                      <p className="theme-accent-text mt-1 text-sm font-semibold">{edu.institution}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span className="theme-muted inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateRange(edu.startDate, edu.endDate, !edu.endDate)}
                    </span>
                    {edu.grade && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-500">
                        <Award className="h-3.5 w-3.5" />
                        {edu.grade}
                      </span>
                    )}
                  </div>
                </div>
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

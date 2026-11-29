"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Printer, Download, MapPin, Mail, Phone } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/portfolio/state-views";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { formatDateRange, formatSingleDate } from "@/lib/date";
import { useSiteConfig } from "@/components/providers/site-config-provider";

export default function ResumePage() {
  const { config, portfolioIdentifier, portfolioData, loading: contextLoading } = useSiteConfig();
  const pageCfg = config.pages.resume;

  const [profile, setProfile] = useState<any>(null);
  const [experience, setExperience] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadResume = useCallback(async () => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        setProfile(portfolioData.profile || { user: portfolioData.user });
        setExperience(portfolioData.experience || []);
        setEducation(portfolioData.education || []);
        setSkills(portfolioData.skills || []);
        setCertifications(portfolioData.certifications || []);
        setProjects(portfolioData.projects || []);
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
      const [profRes, expRes, eduRes, skillRes, certRes, projRes] = await Promise.all([
        apiClient.get("/profile"),
        apiClient.get("/experience"),
        apiClient.get("/education"),
        apiClient.get("/skills"),
        apiClient.get("/certifications"),
        apiClient.get("/projects")
      ]);
      setProfile(profRes.data?.data || null);
      setExperience(expRes.data?.data || []);
      setEducation(eduRes.data?.data || []);
      setSkills(skillRes.data?.data || []);
      setCertifications(certRes.data?.data || []);
      setProjects(projRes.data?.data || []);
    } catch {
      setError("Could not load resume data from the backend API.");
    } finally {
      setLoading(false);
    }
  }, [portfolioIdentifier, portfolioData, contextLoading]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  const hasContent =
    profile || experience.length > 0 || education.length > 0 || skills.length > 0 || projects.length > 0;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-16">
      <div className="no-print mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="theme-accent-soft inline-block rounded-full border px-3 py-1 text-xs font-semibold">
            {pageCfg.badge}
          </span>
          <h1 className="theme-text-main mt-2 text-3xl font-extrabold tracking-tight">{pageCfg.title}</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {profile?.resumeUrl && (
            <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary" size="sm" className="gap-1.5">
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </Button>
            </a>
          )}
          <Button size="sm" onClick={() => window.print()} className="gap-1.5">
            <Printer className="h-4 w-4" />
            <span>Print / Save PDF</span>
          </Button>
        </div>
      </div>

      <SmoothLoad loading={loading} fallback={<LoadingState message="Building live resume from CMS..." />}>
        {() =>
          error ? (
            <ErrorState message={error} onRetry={loadResume} />
          ) : !hasContent ? (
            <EmptyState
              title="Resume is currently empty"
              description="Use the AI Resume Import or CMS managers in the Admin Portal to populate your resume automatically."
              ctaLabel="Import Resume in CMS"
              ctaHref="/login"
            />
          ) : (
            <div className="theme-surface border p-6 sm:p-10 shadow-sm space-y-8">
          <div className="theme-border border-b pb-6">
            <h2 className="theme-text-main text-2xl sm:text-3xl font-extrabold">
              {profile?.user?.name || config.brand.brandName}
            </h2>
            {profile?.headline && (
              <p className="theme-accent-text mt-1 text-base sm:text-lg font-semibold">{profile.headline}</p>
            )}
            <div className="theme-text-muted mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
              {profile?.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="theme-accent-text h-3.5 w-3.5" />
                  {profile.location}
                </span>
              )}
              {profile?.user?.email && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="theme-accent-text h-3.5 w-3.5" />
                  {profile.user.email}
                </span>
              )}
              {profile?.phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="theme-accent-text h-3.5 w-3.5" />
                  {profile.phone}
                </span>
              )}
            </div>
            {profile?.bio && (
              <p className="theme-text-muted mt-4 text-sm leading-relaxed">{profile.bio}</p>
            )}
          </div>

          {skills.length > 0 && (
            <section>
              <h3 className="theme-accent-text text-xs font-bold uppercase tracking-wider mb-3">
                Technical Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s.id}
                    className="theme-muted rounded-lg border px-2.5 py-1 text-xs font-medium theme-text-main"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              <h3 className="theme-accent-text text-xs font-bold uppercase tracking-wider mb-4">
                Experience
              </h3>
              <div className="space-y-5">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="theme-text-main font-bold text-sm sm:text-base">
                        {exp.role} <span className="theme-text-muted font-medium">at</span> {exp.company}
                      </div>
                      <div className="theme-text-muted text-xs font-medium">
                        {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                      </div>
                    </div>
                    {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                      <ul className="theme-text-muted mt-2 list-disc pl-5 space-y-1 text-xs sm:text-sm">
                        {exp.highlights.map((h: string, i: number) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h3 className="theme-accent-text text-xs font-bold uppercase tracking-wider mb-4">
                Selected Projects
              </h3>
              <div className="space-y-4">
                {projects.slice(0, 4).map((p) => (
                  <div key={p.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="theme-text-main font-bold text-sm sm:text-base">{p.title}</div>
                      <div className="theme-text-muted text-xs font-mono">
                        {Array.isArray(p.techStack) ? p.techStack.slice(0, 4).join(" • ") : ""}
                      </div>
                    </div>
                    <p className="theme-text-muted mt-1 text-xs sm:text-sm">{p.tagline}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h3 className="theme-accent-text text-xs font-bold uppercase tracking-wider mb-4">
                Education
              </h3>
              <div className="space-y-3">
                {education.map((edu) => (
                  <div key={edu.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <div className="theme-text-main font-bold text-sm sm:text-base">
                        {edu.degree} in {edu.field}
                      </div>
                      <div className="theme-text-muted text-xs">
                        {edu.institution}
                        {edu.grade ? ` • ${edu.grade}` : ""}
                      </div>
                    </div>
                    <div className="theme-text-muted text-xs font-medium">
                      {formatDateRange(edu.startDate, edu.endDate, !edu.endDate)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {certifications.length > 0 && (
            <section>
              <h3 className="theme-accent-text text-xs font-bold uppercase tracking-wider mb-3">
                Certifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                {certifications.map((c) => (
                  <div key={c.id} className="theme-muted rounded-xl border p-3">
                    <div className="theme-text-main font-bold">{c.title}</div>
                    <div className="theme-text-muted text-xs mt-0.5">
                      {c.issuer} • {formatSingleDate(c.issueDate)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
            </div>
          )
        }
      </SmoothLoad>
    </div>
  );
}

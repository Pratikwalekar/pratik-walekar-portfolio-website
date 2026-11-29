"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Mail, Phone, ExternalLink, Award } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/portfolio/section-header";
import { EmptyState, ErrorState, LoadingState } from "@/components/portfolio/state-views";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { formatSingleDate } from "@/lib/date";
import { useSiteConfig } from "@/components/providers/site-config-provider";
import { resolveMediaUrl, scopePortfolioHref } from "@/lib/site-config";

interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

interface Profile {
  headline: string;
  bio: string;
  avatarUrl?: string | null;
  resumeUrl?: string | null;
  location?: string | null;
  phone?: string | null;
  user?: { name?: string; email?: string };
  socialLinks?: SocialLink[];
}

interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  date: string;
  proofUrl?: string | null;
}

export default function AboutPage() {
  const { config, portfolioIdentifier, portfolioData, basePath, loading: contextLoading } = useSiteConfig();
  const pageCfg = config.pages.about;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        setProfile(portfolioData.profile || { headline: "", bio: "", user: portfolioData.user });
        setSkills(portfolioData.skills || []);
        setAchievements(portfolioData.achievements || []);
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
      const [profRes, skillRes, achRes] = await Promise.all([
        apiClient.get("/profile"),
        apiClient.get("/skills"),
        apiClient.get("/achievements")
      ]);
      setProfile(profRes.data?.data || null);
      setSkills(skillRes.data?.data || []);
      setAchievements(achRes.data?.data || []);
    } catch {
      setError("Could not fetch profile and skills from the backend API.");
    } finally {
      setLoading(false);
    }
  }, [portfolioIdentifier, portfolioData, contextLoading]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const groupedSkills = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const key = skill.category || "OTHER";
    if (!acc[key]) acc[key] = [];
    acc[key].push(skill);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20">
      <SectionHeader badge={pageCfg.badge} title={pageCfg.title} description={pageCfg.description} />

      <div className="mt-12 sm:mt-16">
        <SmoothLoad loading={loading} fallback={<LoadingState message="Loading profile details..." />}>
          {() =>
            error ? (
              <ErrorState message={error} onRetry={loadData} />
            ) : !profile && skills.length === 0 && achievements.length === 0 ? (
              <EmptyState
                title="Profile not configured yet"
                description="Sign in to the CMS Admin to add your profile bio, skills, and achievements—or import them automatically from your resume."
                ctaLabel="Configure Profile in CMS"
                ctaHref="/login"
              />
            ) : (
              <div className="space-y-12">
            {profile && (
              <div className="theme-surface border p-6 sm:p-10 shadow-sm">
                <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-start">
                  {profile.avatarUrl ? (
                    <img
                      src={resolveMediaUrl(profile.avatarUrl)}
                      alt={profile.user?.name || "Profile avatar"}
                      className="theme-border h-24 w-24 sm:h-28 sm:w-28 rounded-2xl object-cover border shrink-0"
                    />
                  ) : (
                    <div className="theme-accent-bg flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl text-3xl font-extrabold shrink-0 shadow-md">
                      {(profile.user?.name || "P").charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h2 className="theme-text-main text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {profile.user?.name || "Portfolio Owner"}
                    </h2>
                    <p className="theme-accent-text mt-1 text-base sm:text-lg font-semibold">
                      {profile.headline}
                    </p>
                    <p className="theme-text-muted mt-4 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                      {profile.bio}
                    </p>

                    <div className="theme-text-muted mt-6 flex flex-wrap gap-4 text-xs sm:text-sm">
                      {profile.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="theme-accent-text h-4 w-4" />
                          {profile.location}
                        </span>
                      )}
                      {profile.user?.email && (
                        <a
                          href={`mailto:${profile.user.email}`}
                          className="inline-flex items-center gap-1.5 hover:underline"
                        >
                          <Mail className="theme-accent-text h-4 w-4" />
                          {profile.user.email}
                        </a>
                      )}
                      {profile.phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="theme-accent-text h-4 w-4" />
                          {profile.phone}
                        </span>
                      )}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                      {(profile.socialLinks || []).map((link) => (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="theme-muted inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold hover:opacity-80 transition-opacity"
                        >
                          <span>{link.platform}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                      <Link href={scopePortfolioHref(basePath, "/contact")}>
                        <Button size="sm">Contact Me</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {skills.length > 0 && (
              <section>
                <h2 className="theme-text-main text-2xl font-extrabold tracking-tight mb-6">
                  {pageCfg.skillsHeading || "Technical Skills"}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(groupedSkills).map(([category, items]) => (
                    <div key={category} className="theme-surface border p-6 shadow-sm">
                      <h3 className="theme-accent-text text-xs font-bold uppercase tracking-wider mb-4">
                        {category}
                      </h3>
                      <div className="space-y-3.5">
                        {items.map((skill) => (
                          <div key={skill.id}>
                            <div className="theme-text-main flex items-center justify-between text-xs sm:text-sm font-semibold mb-1">
                              <span>{skill.name}</span>
                              <span className="theme-text-muted font-mono text-xs">{skill.proficiency}%</span>
                            </div>
                            <div className="theme-muted h-2 w-full rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  backgroundColor: "var(--accent)",
                                  width: `${Math.min(100, Math.max(0, skill.proficiency))}%`
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {achievements.length > 0 && (
              <section>
                <h2 className="theme-text-main text-2xl font-extrabold tracking-tight mb-6">
                  {pageCfg.achievementsHeading || "Key Achievements"}
                </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {achievements.map((ach, idx) => (
                    <div
                      key={ach.id}
                      style={{ animationDelay: `${idx * 70}ms` }}
                      className="animate-fade-up theme-surface theme-card-interactive border p-6 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 font-bold text-base">
                            <Award className="theme-accent-text h-5 w-5 shrink-0" />
                            <h3 className="theme-text-main">{ach.title}</h3>
                          </div>
                          <span className="theme-text-muted text-xs font-medium shrink-0">
                            {formatSingleDate(ach.date)}
                          </span>
                        </div>
                        <p className="theme-text-muted mt-3 text-sm leading-relaxed">{ach.description}</p>
                      </div>
                      {ach.proofUrl && (
                        <a
                          href={ach.proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="theme-accent-text mt-4 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                        >
                          <span>View Verification</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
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
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, Sparkles, Quote } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { PublicProject } from "@/components/portfolio/project-card";
import { ProjectShowcase } from "@/components/portfolio/project-showcase";
import { EmptyState, ErrorState, LoadingState } from "@/components/portfolio/state-views";
import { RevealOnScroll } from "@/components/portfolio/reveal";
import { SmoothLoad } from "@/components/ui/smooth-load";
import { useSiteConfig } from "@/components/providers/site-config-provider";
import { resolveMediaUrl, scopePortfolioHref } from "@/lib/site-config";

interface ProfileResponse {
  headline?: string;
  bio?: string;
  user?: { name?: string };
}

interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: number;
}

interface Testimonial {
  id: string;
  authorName: string;
  designation: string;
  company: string;
  content: string;
  featured: boolean;
}

export default function HomePage() {
  const { config, portfolioIdentifier, portfolioData, basePath, loading: contextLoading } = useSiteConfig();
  const [featuredProjects, setFeaturedProjects] = useState<PublicProject[]>([]);
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHomeData = useCallback(async () => {
    if (portfolioIdentifier) {
      if (portfolioData) {
        const projs: PublicProject[] = portfolioData.projects || [];
        const featured = projs.filter((p) => p.featured);
        setFeaturedProjects(featured.length > 0 ? featured : projs.slice(0, 6));
        setProfile(portfolioData.profile || { user: portfolioData.user });
        setSkills(portfolioData.skills || []);
        setTestimonials((portfolioData.testimonials || []).filter((t: Testimonial) => t.featured));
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
      const [projRes, profRes, skillRes, testRes] = await Promise.allSettled([
        apiClient.get("/projects?featured=true"),
        apiClient.get("/profile"),
        apiClient.get("/skills"),
        apiClient.get("/testimonials")
      ]);

      if (projRes.status === "fulfilled") {
        setFeaturedProjects(projRes.value.data?.data || []);
      } else {
        setError("Could not connect to the backend API to load featured projects.");
      }
      if (profRes.status === "fulfilled") setProfile(profRes.value.data?.data || null);
      if (skillRes.status === "fulfilled") setSkills(skillRes.value.data?.data || []);
      if (testRes.status === "fulfilled") {
        const allTests: Testimonial[] = testRes.value.data?.data || [];
        setTestimonials(allTests.filter((t) => t.featured));
      }
    } catch {
      setError("Failed to load portfolio data.");
    } finally {
      setLoading(false);
    }
  }, [portfolioIdentifier, portfolioData, contextLoading]);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const ownerName = profile?.user?.name || portfolioData?.user?.name;
  const { hero, homeSections } = config;
  const heroHeadline =
    hero.headline || profile?.headline || "Building Scalable Systems & Modern Digital Products";
  const heroSubtitle = hero.subtitle || profile?.bio || "";

  const heroBgImage =
    hero.backgroundType === "image" ? resolveMediaUrl(hero.backgroundImageUrl) : "";
  const heroBgVideo =
    hero.backgroundType === "video" ? resolveMediaUrl(hero.backgroundVideoUrl) : "";
  const hasHeroBgMedia = Boolean(heroBgImage || heroBgVideo);
  const heroBgScrimOpacity = Math.min(0.95, Math.max(0, (hero.backgroundOverlayOpacity ?? 55) / 100));

  const heroFeatureMedia = hero.mediaType !== "none" ? resolveMediaUrl(hero.mediaUrl) : "";
  const isSplitLayout = Boolean(heroFeatureMedia && hero.layout === "split");

  return (
    <div>
      {/* Hero Section */}
      <section
        className={`relative overflow-hidden py-16 sm:py-24 lg:py-28 ${
          hasHeroBgMedia ? "" : config.theme.pageBackgroundImageUrl ? "" : "theme-hero-bg"
        }`}
      >
        {heroBgImage && (
          <img
            src={heroBgImage}
            alt="Hero background"
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
        )}
        {heroBgVideo && (
          <video
            src={heroBgVideo}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
        )}
        {hasHeroBgMedia && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: "var(--bg-page)", opacity: heroBgScrimOpacity }}
          />
        )}

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div
            className={
              isSplitLayout
                ? "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
                : "mx-auto max-w-4xl text-center"
            }
          >
            <div className={isSplitLayout ? "lg:col-span-7 text-center lg:text-left" : ""}>
              {hero.showAvailabilityBadge && (
                <div className="theme-surface animate-fade-up inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-sm">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="theme-accent-text">
                    {ownerName ? `${ownerName} • ${hero.availabilityText}` : hero.availabilityText}
                  </span>
                </div>
              )}

              <h1
                style={{ animationDelay: "70ms" }}
                className="theme-text-main animate-fade-up mt-6 sm:mt-8 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]"
              >
                {heroHeadline}
              </h1>

              {heroSubtitle && (
                <p
                  style={{ animationDelay: "140ms" }}
                  className={`theme-text-muted animate-fade-up mt-5 sm:mt-6 text-base sm:text-lg lg:text-xl leading-relaxed ${
                    isSplitLayout ? "max-w-2xl mx-auto lg:mx-0" : "max-w-2xl mx-auto"
                  }`}
                >
                  {heroSubtitle}
                </p>
              )}

              <div
                style={{ animationDelay: "210ms" }}
                className={`animate-fade-up mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 max-w-md sm:max-w-none ${
                  isSplitLayout ? "mx-auto lg:mx-0 justify-center lg:justify-start" : "mx-auto justify-center"
                }`}
              >
                {hero.primaryCtaLabel && (
                  <Link href={scopePortfolioHref(basePath, hero.primaryCtaHref || "/projects")} className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto px-7 gap-2">
                      <span>{hero.primaryCtaLabel}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
                {hero.secondaryCtaLabel && (
                  <Link href={scopePortfolioHref(basePath, hero.secondaryCtaHref || "/contact")} className="w-full sm:w-auto">
                    <Button variant="secondary" size="lg" className="w-full sm:w-auto px-7 gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{hero.secondaryCtaLabel}</span>
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {heroFeatureMedia && (
              <div
                style={{ animationDelay: "240ms" }}
                className={`animate-fade-up ${isSplitLayout ? "lg:col-span-5" : "mt-10 sm:mt-12 mx-auto max-w-3xl"}`}
              >
                <div className="theme-surface theme-card-interactive border overflow-hidden shadow-xl p-2">
                  {hero.mediaType === "video" ? (
                    <video
                      src={heroFeatureMedia}
                      controls
                      autoPlay={hero.videoAutoPlay}
                      muted={hero.videoAutoPlay}
                      loop={hero.videoAutoPlay}
                      playsInline
                      className="w-full max-h-[420px] rounded-xl object-cover bg-black"
                    />
                  ) : (
                    <img
                      src={heroFeatureMedia}
                      alt={hero.mediaCaption || heroHeadline}
                      className="w-full max-h-[420px] rounded-xl object-cover"
                    />
                  )}
                  {hero.mediaCaption && (
                    <p className="theme-text-muted px-3 py-2 text-xs text-center font-medium">
                      {hero.mediaCaption}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {hero.showMetrics && hero.metrics.length > 0 && (
            <div className="theme-border mt-14 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-10 border-t max-w-4xl mx-auto text-center">
              {hero.metrics.map((m, idx) => (
                <RevealOnScroll key={idx} delayMs={idx * 70}>
                  <div className="theme-surface theme-card-interactive border p-4 shadow-sm h-full">
                    <div
                      className={`text-2xl sm:text-3xl font-extrabold ${
                        idx % 2 === 1 ? "theme-accent-text" : "theme-text-main"
                      }`}
                    >
                      {m.value}
                    </div>
                    <div className="theme-text-muted text-[11px] font-semibold mt-1 uppercase tracking-wider">
                      {m.label}
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Projects */}
      {homeSections.showFeaturedProjects && (
        <section className="theme-surface theme-border py-16 sm:py-24 border-t rounded-none">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-14">
              <div>
                <span className="theme-accent-text text-xs font-bold uppercase tracking-wider">
                  {homeSections.featuredBadge}
                </span>
                <h2 className="theme-text-main mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                  {homeSections.featuredTitle}
                </h2>
              </div>
              <Link
                href={scopePortfolioHref(basePath, "/projects")}
                className="theme-accent-text text-sm font-semibold inline-flex items-center gap-1 group hover:underline"
              >
                <span>{homeSections.featuredLinkLabel}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>

            <SmoothLoad loading={loading} fallback={<LoadingState message="Fetching featured projects..." />}>
              {() =>
                error ? (
                  <ErrorState message={error} onRetry={fetchHomeData} />
                ) : featuredProjects.length === 0 ? (
                  <EmptyState
                    title="No featured projects marked yet"
                    description='Log into the CMS Studio to create your first project and toggle it as "Featured".'
                    ctaLabel="Add Project in CMS"
                    ctaHref="/login"
                  />
                ) : (
                  <ProjectShowcase
                    projects={featuredProjects.slice(0, homeSections.featuredMaxItems || 6)}
                    layout={homeSections.featuredLayout || "spotlight-grid"}
                    showTechTags={homeSections.featuredShowTechTags ?? true}
                    showExternalLinks={homeSections.featuredShowActionLinks ?? true}
                    basePath={basePath}
                  />
                )
              }
            </SmoothLoad>
          </div>
        </section>
      )}

      {/* Core Skills Strip */}
      {homeSections.showSkills && skills.length > 0 && (
        <section className="theme-border py-16 sm:py-20 border-t">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="theme-accent-text text-xs font-bold uppercase tracking-wider">
                  {homeSections.skillsBadge}
                </span>
                <h2 className="theme-text-main mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {homeSections.skillsTitle}
                </h2>
              </div>
              <Link href={scopePortfolioHref(basePath, "/about")} className="theme-accent-text text-sm font-semibold hover:underline">
                {homeSections.skillsLinkLabel} →
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {skills.slice(0, 16).map((skill, idx) => (
                <RevealOnScroll key={skill.id} delayMs={Math.min(idx * 35, 350)}>
                  <span className="theme-surface theme-card-interactive inline-flex items-center gap-2 border px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-sm">
                    <span>{skill.name}</span>
                    <span className="theme-accent-text text-[11px] font-mono">{skill.proficiency}%</span>
                  </span>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {homeSections.showTestimonials && testimonials.length > 0 && (
        <section className="theme-surface theme-border py-16 sm:py-20 border-t rounded-none">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10">
              <span className="theme-accent-text text-xs font-bold uppercase tracking-wider">
                {homeSections.testimonialsBadge}
              </span>
              <h2 className="theme-text-main mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
                {homeSections.testimonialsTitle}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.slice(0, 3).map((t, idx) => (
                <RevealOnScroll key={t.id} delayMs={idx * 80}>
                  <div className="theme-muted theme-card-interactive border rounded-2xl p-6 flex flex-col justify-between h-full">
                    <div>
                      <Quote className="theme-accent-text h-6 w-6 mb-3" />
                      <p className="theme-text-main text-sm leading-relaxed">“{t.content}”</p>
                    </div>
                    <div className="theme-border mt-5 pt-4 border-t">
                      <div className="theme-text-main text-sm font-bold">{t.authorName}</div>
                      <div className="theme-text-muted text-xs">
                        {t.designation} • {t.company}
                      </div>
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      {homeSections.showCtaBanner && (
        <section className="theme-border py-14 sm:py-20 border-t">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <RevealOnScroll>
              <div className="theme-cta-bg p-8 sm:p-12 text-center text-white shadow-xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{homeSections.ctaBadge}</span>
                </div>
                <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {homeSections.ctaTitle}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-white/90 max-w-xl mx-auto">
                  {homeSections.ctaDescription}
                </p>
                <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
                  {homeSections.ctaPrimaryLabel && (
                    <Link href={scopePortfolioHref(basePath, homeSections.ctaPrimaryHref || "/contact")} className="w-full sm:w-auto">
                      <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                        {homeSections.ctaPrimaryLabel}
                      </Button>
                    </Link>
                  )}
                  {homeSections.ctaSecondaryLabel && (
                    <Link href={scopePortfolioHref(basePath, homeSections.ctaSecondaryHref || "/resume")} className="w-full sm:w-auto">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      >
                        {homeSections.ctaSecondaryLabel}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>
      )}
    </div>
  );
}

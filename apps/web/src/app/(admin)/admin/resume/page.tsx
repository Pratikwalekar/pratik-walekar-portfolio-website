"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Palette, Rocket, Sparkles, FileText } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth.store";
import { Button } from "@/components/ui/button";
import {
  applyThemePresetToConfig,
  DEFAULT_SITE_CONFIG,
  getThemePreset,
  HeroMediaType,
  mapDbThemeToPreset,
  mergeSiteConfig,
  THEME_PRESETS,
  ThemeId,
  ThemePreset
} from "@/lib/site-config";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import { ThemePresetGrid } from "@/components/admin/theme-preset-grid";

interface ExtractedData {
  profile?: {
    name?: string;
    headline?: string;
    bio?: string;
    email?: string;
    phone?: string;
    location?: string;
    socialLinks?: { platform: string; url: string }[];
  };
  website?: {
    brandName?: string;
    availabilityText?: string;
    heroHeadline?: string;
    heroSubtitle?: string;
    seoTitle?: string;
    seoDescription?: string;
    recommendedThemeId?: string;
    metrics?: { value: string; label: string }[];
  };
  skills?: { name: string; category: string; proficiency: number }[];
  experience?: {
    role: string;
    company: string;
    location?: string;
    startDate: string;
    endDate?: string | null;
    current: boolean;
    highlights: string[];
  }[];
  education?: {
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate?: string | null;
    grade?: string;
  }[];
  certifications?: {
    title: string;
    issuer: string;
    issueDate?: string;
    credentialId?: string;
    url?: string;
  }[];
  achievements?: {
    title: string;
    description: string;
    date?: string;
    proofUrl?: string;
  }[];
  projects?: {
    title: string;
    slug: string;
    tagline: string;
    description: string;
    techStack: string[];
    thumbnailUrl?: string;
    liveUrl?: string;
    githubUrl?: string;
    featured?: boolean;
  }[];
}

const SAMPLE_RESUME = `Alex Morgan
San Francisco, CA | alex.morgan@example.com | +1 (415) 555-0192
GitHub: https://github.com/alexmorgan | LinkedIn: https://linkedin.com/in/alexmorgan

SUMMARY
Senior Full-Stack & Cloud Architect with 7+ years of experience designing scalable TypeScript, Next.js, Node.js, and AWS distributed systems serving millions of users.

EXPERIENCE
Principal Software Engineer | Nimbus Cloud Systems | San Francisco, CA | 2022-03-01 - Present
- Architected a multi-region event-driven microservices platform processing 80M+ daily API requests at 99.99% uptime.
- Reduced Next.js storefront P95 page latency by 48% through edge caching and incremental static regeneration.

Senior Full-Stack Engineer | FinPulse Technologies | Remote | 2019-06-01 - 2022-02-28
- Built real-time treasury analytics dashboards in React, TypeScript, and PostgreSQL handling $2B+ annual volume.

SKILLS
TypeScript, Next.js, React, Node.js, Express, MySQL, PostgreSQL, Docker, Kubernetes, AWS, Tailwind CSS, Prisma

PROJECTS
CloudFlow Orchestrator - Distributed AI & workflow automation engine built with Next.js, Node.js, Redis, and MySQL.
PulseMetrics APM - Open-source real-time telemetry and latency profiler using TypeScript and WebSockets.

EDUCATION
B.S. in Computer Science | University of California, Berkeley | 2015-08-01 - 2019-05-15 | GPA: 3.88/4.0

CERTIFICATIONS
AWS Certified Solutions Architect - Professional | Amazon Web Services | 2023-05-10

ACHIEVEMENTS
Winner, Global Cloud Architecture Hackathon 2023 - Built zero-downtime edge deployment orchestrator.`;

export default function ResumeParserPage() {
  const { user } = useAuthStore();
  const [themes, setThemes] = useState<ThemePreset[]>(THEME_PRESETS);
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [activeTab, setActiveTab] = useState<"upload" | "text">("upload");

  useEffect(() => {
    apiClient
      .get("/themes")
      .then((res) => {
        const list = (res.data?.data || []).map(mapDbThemeToPreset);
        if (list.length > 0) setThemes(list);
      })
      .catch(() => {});
  }, []);

  const [parsing, setParsing] = useState(false);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [replaceExisting, setReplaceExisting] = useState(true);

  // Theme & optional media selection before 1-click publish
  const [selectedThemeId, setSelectedThemeId] = useState<ThemeId>("indigo-clean");
  const [recommendedThemeId, setRecommendedThemeId] = useState<string | null>(null);
  const [pageBgImageUrl, setPageBgImageUrl] = useState(getThemePreset("indigo-clean").wallpaperUrl);
  const [heroMediaType, setHeroMediaType] = useState<HeroMediaType>("none");
  const [heroMediaUrl, setHeroMediaUrl] = useState("");

  const [publishResult, setPublishResult] = useState<any | null>(null);

  const handleParse = async () => {
    setParsing(true);
    setError(null);
    setPublishResult(null);

    try {
      const formData = new FormData();
      if (activeTab === "upload" && file) {
        formData.append("resume", file);
      } else if (activeTab === "text" && rawText.trim()) {
        formData.append("text", rawText);
      } else {
        throw new Error("Please select a resume file or paste resume text.");
      }

      const res = await apiClient.post("/resume/parse", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const parsed: ExtractedData = res.data.data || {};
      const name = parsed.profile?.name || "Portfolio Owner";
      const headline = parsed.profile?.headline || "Software Engineer";
      const bio = parsed.profile?.bio || "";
      const expCount = parsed.experience?.length || 0;
      const projCount = parsed.projects?.length || 0;
      const skillCount = parsed.skills?.length || 0;

      // Auto-fill any missing website/profile fields so every required field is populated
      const normalized: ExtractedData = {
        ...parsed,
        profile: {
          name,
          headline,
          bio: bio || `${headline} experienced in building scalable, modern software products.`,
          email: parsed.profile?.email || "",
          phone: parsed.profile?.phone || "",
          location: parsed.profile?.location || "Remote",
          socialLinks: parsed.profile?.socialLinks || []
        },
        website: {
          brandName: parsed.website?.brandName || name,
          availabilityText:
            parsed.website?.availabilityText || `Open to ${headline} Opportunities`,
          heroHeadline: parsed.website?.heroHeadline || `${name} — ${headline}`,
          heroSubtitle:
            parsed.website?.heroSubtitle ||
            bio ||
            `Specializing in ${headline} with hands-on delivery across ${projCount || 1}+ projects.`,
          seoTitle: parsed.website?.seoTitle || `${name} | ${headline}`,
          seoDescription: parsed.website?.seoDescription || bio,
          recommendedThemeId: parsed.website?.recommendedThemeId,
          metrics:
            parsed.website?.metrics && parsed.website.metrics.length > 0
              ? parsed.website.metrics
              : [
                  { value: `${Math.max(1, expCount)}+`, label: "Roles Held" },
                  { value: `${projCount}+`, label: "Projects Built" },
                  { value: `${skillCount}+`, label: "Technical Skills" },
                  { value: "100%", label: "CMS Powered" }
                ]
        }
      };

      const recTheme = parsed.website?.recommendedThemeId;
      const validRec = THEME_PRESETS.find((t) => t.id === recTheme);
      if (validRec) {
        setSelectedThemeId(validRec.id);
        setRecommendedThemeId(validRec.id);
        setPageBgImageUrl(validRec.wallpaperUrl);
      } else {
        setRecommendedThemeId(null);
      }

      setExtractedData(normalized);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to parse resume with Gemini AI. Ensure GEMINI_API_KEY is configured."
      );
    } finally {
      setParsing(false);
    }
  };

  const handleOneClickCreatePortfolio = async () => {
    if (!extractedData) return;

    const name = extractedData.profile?.name?.trim();
    const headline = extractedData.profile?.headline?.trim();
    const bio = extractedData.profile?.bio?.trim();
    const brandName = extractedData.website?.brandName?.trim();
    const heroHeadline = extractedData.website?.heroHeadline?.trim();

    if (!name || !headline || !bio || !brandName || !heroHeadline) {
      setError("Please fill all required fields (Name, Headline, Bio, Brand Name, and Hero Headline).");
      return;
    }

    setBuilding(true);
    setError(null);

    try {
      // 1. Apply all extracted database records (Profile, SocialLinks, Skills, Experience, Education, Certifications, Achievements, Projects)
      const applyRes = await apiClient.post("/resume/apply", {
        ...extractedData,
        replaceExisting
      });

      // 2. Fetch existing user settings and publish the complete SiteConfig + chosen Theme in one shot
      let currentConfig = DEFAULT_SITE_CONFIG;
      try {
        const settingsRes = await apiClient.get("/settings/my");
        currentConfig = mergeSiteConfig(settingsRes.data?.data);
      } catch {
        // fallback to defaults
      }

      const web = extractedData.website || {};
      const themedBase = applyThemePresetToConfig(currentConfig, selectedThemeId, themes);
      const nextSiteConfig = {
        ...themedBase,
        theme: {
          ...themedBase.theme,
          ...(pageBgImageUrl ? { pageBackgroundImageUrl: pageBgImageUrl } : {})
        },
        brand: {
          ...currentConfig.brand,
          brandName,
          brandLogoLetter: brandName.charAt(0).toUpperCase(),
          seoTitle: web.seoTitle || `${name} | ${headline}`,
          seoDescription: web.seoDescription || bio,
          footerCopyright: name
        },
        hero: {
          ...currentConfig.hero,
          showAvailabilityBadge: true,
          availabilityText: web.availabilityText || `Available for ${headline} Roles`,
          headline: heroHeadline,
          subtitle: web.heroSubtitle || bio,
          mediaType: heroMediaType,
          mediaUrl: heroMediaType !== "none" ? heroMediaUrl : currentConfig.hero.mediaUrl,
          showMetrics: true,
          metrics:
            web.metrics && web.metrics.length > 0 ? web.metrics : currentConfig.hero.metrics
        },
        pages: {
          ...currentConfig.pages,
          contact: {
            ...currentConfig.pages.contact,
            contactEmailOverride:
              extractedData.profile?.email || currentConfig.pages.contact.contactEmailOverride
          }
        }
      };

      await apiClient.put("/settings/my", { siteConfig: nextSiteConfig });

      setPublishResult({
        ...(applyRes.data?.data || {}),
        themeName: getThemePreset(selectedThemeId, themes).name
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to build and publish portfolio website."
      );
    } finally {
      setBuilding(false);
    }
  };

  const updateProfileField = (field: string, value: string) => {
    setExtractedData((prev) =>
      prev
        ? {
            ...prev,
            profile: { ...(prev.profile || {}), [field]: value }
          }
        : prev
    );
  };

  const updateWebsiteField = (field: string, value: any) => {
    setExtractedData((prev) =>
      prev
        ? {
            ...prev,
            website: { ...(prev.website || {}), [field]: value }
          }
        : prev
    );
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none";

  return (
    <div className="max-w-5xl space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 shadow-sm mb-3">
          <Sparkles className="h-3.5 w-3.5" />
          <span>1-Click AI Portfolio Website Builder</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Resume-to-Portfolio Generator
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add your resume information, review the auto-filled fields, pick your website theme, and launch an entire dynamic portfolio website with one click.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* 1-Click Publish Success Banner */}
      {publishResult && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-950 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-bold text-emerald-800 text-lg">
                <span>🎉</span>
                <span>Your Entire Portfolio Website Has Been Created!</span>
              </div>
              <p className="text-xs text-emerald-800 mt-1">
                Active Theme: <span className="font-bold">{publishResult.themeName}</span> — all pages, hero copy, metrics, and database sections are live.
              </p>
            </div>
            <Link href={user?.id ? `/u/${user.id}` : "/"} target="_blank">
              <Button size="md" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
                <span>Open My Portfolio</span>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div className="rounded-xl bg-white p-3 border border-emerald-200/70">
              <div className="text-slate-500">Skills</div>
              <div className="text-lg font-extrabold text-slate-900">{publishResult.skillsAdded ?? 0}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/70">
              <div className="text-slate-500">Projects</div>
              <div className="text-lg font-extrabold text-indigo-600">{publishResult.projectsAdded ?? 0}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/70">
              <div className="text-slate-500">Experience</div>
              <div className="text-lg font-extrabold text-slate-900">{publishResult.experienceAdded ?? 0}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/70">
              <div className="text-slate-500">Education</div>
              <div className="text-lg font-extrabold text-slate-900">{publishResult.educationAdded ?? 0}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/70">
              <div className="text-slate-500">Certifications</div>
              <div className="text-lg font-extrabold text-slate-900">{publishResult.certificationsAdded ?? 0}</div>
            </div>
            <div className="rounded-xl bg-white p-3 border border-emerald-200/70">
              <div className="text-slate-500">Achievements</div>
              <div className="text-lg font-extrabold text-slate-900">{publishResult.achievementsAdded ?? 0}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/admin/settings">
              <Button variant="secondary" size="sm">Customize Theme & Media Further</Button>
            </Link>
            <Link href="/admin/projects">
              <Button variant="secondary" size="sm">Edit Projects</Button>
            </Link>
          </div>
        </div>
      )}

      {/* STEP 1: Input Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 1</span>
            <h2 className="text-lg font-bold text-slate-900">Provide Your Resume Information</h2>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setActiveTab("text");
              setRawText(SAMPLE_RESUME);
            }}
            className="gap-1.5"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Load Sample Resume</span>
          </Button>
        </div>

        <div className="flex flex-wrap border-b border-slate-200 mb-6 gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === "upload"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Upload Resume File (PDF / TXT)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("text")}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === "text"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Paste Resume Text
          </button>
        </div>

        {activeTab === "upload" ? (
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 tracking-wider mb-2">
              Select Resume Document (PDF preferred)
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-indigo-400 transition-colors bg-slate-50/50">
              <input
                type="file"
                accept=".pdf,.txt,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
              />
              <p className="mt-2 text-xs text-slate-500">
                {file ? `Selected file: ${file.name}` : "Supports PDF, TXT or DOCX files up to 10MB"}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 tracking-wider mb-2">
              Paste Complete Resume Raw Text
            </label>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste the text from your resume here (Contact, Experience, Skills, Education, Projects, Achievements)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-xs font-mono text-slate-800 focus:bg-white focus:border-indigo-600 focus:outline-none"
            />
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button
            size="lg"
            onClick={handleParse}
            loading={parsing}
            loadingText="Extracting & Filling All Fields..."
            disabled={(activeTab === "upload" && !file) || (activeTab === "text" && !rawText.trim())}
            className="gap-2"
          >
            <Sparkles className="h-4 w-4" />
            <span>Extract Details & Auto-Fill Website</span>
          </Button>
        </div>
      </div>

      {/* STEP 2 & 3: Auto-Filled Fields, Theme Picker, and 1-Click Publish */}
      {extractedData && (
        <div className="space-y-8">
          {/* Editable Auto-Filled Profile & Website Copy */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 2</span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Review Auto-Filled Website & Profile Fields
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Every required field has been filled from your resume. You can tweak any detail before generating your site.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={extractedData.profile?.name || ""}
                  onChange={(e) => updateProfileField("name", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Professional Headline *</label>
                <input
                  type="text"
                  required
                  value={extractedData.profile?.headline || ""}
                  onChange={(e) => updateProfileField("headline", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Contact Email</label>
                <input
                  type="email"
                  value={extractedData.profile?.email || ""}
                  onChange={(e) => updateProfileField("email", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Location</label>
                <input
                  type="text"
                  value={extractedData.profile?.location || ""}
                  onChange={(e) => updateProfileField("location", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Website Brand Name *</label>
                <input
                  type="text"
                  required
                  value={extractedData.website?.brandName || ""}
                  onChange={(e) => updateWebsiteField("brandName", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700">Availability Badge</label>
                <input
                  type="text"
                  value={extractedData.website?.availabilityText || ""}
                  onChange={(e) => updateWebsiteField("availabilityText", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700">Hero Headline *</label>
              <input
                type="text"
                required
                value={extractedData.website?.heroHeadline || ""}
                onChange={(e) => updateWebsiteField("heroHeadline", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700">Hero Subtitle / Bio *</label>
              <textarea
                rows={3}
                required
                value={extractedData.website?.heroSubtitle || ""}
                onChange={(e) => {
                  updateWebsiteField("heroSubtitle", e.target.value);
                  updateProfileField("bio", e.target.value);
                }}
                className={inputClass}
              />
            </div>

            {/* Extracted Portfolio Section Summaries */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-slate-500">Skills</div>
                <div className="text-lg font-extrabold text-slate-900">{extractedData.skills?.length || 0}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-slate-500">Projects</div>
                <div className="text-lg font-extrabold text-indigo-600">{extractedData.projects?.length || 0}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-slate-500">Experience</div>
                <div className="text-lg font-extrabold text-slate-900">{extractedData.experience?.length || 0}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-slate-500">Education</div>
                <div className="text-lg font-extrabold text-slate-900">{extractedData.education?.length || 0}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-slate-500">Certifications</div>
                <div className="text-lg font-extrabold text-slate-900">{extractedData.certifications?.length || 0}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-slate-500">Achievements</div>
                <div className="text-lg font-extrabold text-slate-900">{extractedData.achievements?.length || 0}</div>
              </div>
            </div>
          </div>

          {/* STEP 2B: Theme Selection + Optional Hero/Bg Media */}
          <div className="rounded-2xl border-2 border-indigo-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <Palette className="h-3.5 w-3.5" />
                <span>Step 3 — Select a Windows-Style Theme Pack</span>
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">Choose a Theme for Your Portfolio</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Selecting a theme pack automatically sets its matching wallpaper background, frosted surfaces, accent color, font, and corner style.
              </p>
            </div>

            <ThemePresetGrid
              selectedThemeId={selectedThemeId}
              recommendedThemeId={recommendedThemeId}
              themes={themes}
              onSelect={(themeId) => {
                setSelectedThemeId(themeId);
                setPageBgImageUrl(getThemePreset(themeId, themes).wallpaperUrl);
              }}
            />

            {/* Optional Local Media */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <MediaPickerField
                label="Optional Website Background Picture"
                acceptType="image"
                value={pageBgImageUrl}
                onChange={setPageBgImageUrl}
              />

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700">
                    Optional Hero Picture or Video
                  </label>
                  <select
                    value={heroMediaType}
                    onChange={(e) => setHeroMediaType(e.target.value as HeroMediaType)}
                    className={inputClass}
                  >
                    <option value="none">No Hero Feature Media</option>
                    <option value="image">Hero Feature Picture</option>
                    <option value="video">Hero Feature Video</option>
                  </select>
                </div>

                {heroMediaType !== "none" && (
                  <MediaPickerField
                    label={heroMediaType === "video" ? "Hero Video File" : "Hero Picture File"}
                    acceptType={heroMediaType === "video" ? "video" : "image"}
                    value={heroMediaUrl}
                    onChange={setHeroMediaUrl}
                  />
                )}
              </div>
            </div>

            {/* 1-Click Action Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600"
                />
                <span className="text-xs sm:text-sm font-semibold text-slate-700">
                  Replace existing portfolio items (recommended to avoid duplicates)
                </span>
              </label>

              <Button
                type="button"
                size="lg"
                onClick={handleOneClickCreatePortfolio}
                loading={building}
                loadingText="Building & Publishing Entire Portfolio..."
                className="gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-lg"
              >
                <Rocket className="h-4 w-4" />
                <span>Create Entire Portfolio Website (1-Click)</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

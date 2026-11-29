import type React from "react";

export type ThemeId =
  | "indigo-clean"
  | "emerald-mint"
  | "amber-editorial"
  | "rose-modern"
  | "midnight-cyber"
  | "obsidian-gold";

export type FontStyle = "sans" | "serif" | "mono";
export type RadiusStyle = "rounded" | "sharp" | "pill";
export type HeroBackgroundType = "none" | "image" | "video";
export type HeroMediaType = "none" | "image" | "video";
export type HeroLayout = "centered" | "split";

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
  const apiOrigin = apiUrl.replace(/\/api\/v\d+\/?$/, "");
  return `${apiOrigin}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export interface ThemePreset {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  preview: {
    page: string;
    surface: string;
    accent: string;
    text: string;
  };
  vars: {
    bgPage: string;
    bgSurface: string;
    bgMuted: string;
    bgHeader: string;
    textMain: string;
    textMuted: string;
    borderColor: string;
    accent: string;
    accentHover: string;
    onAccent: string;
    accentSoft: string;
    accentText: string;
    accentBorder: string;
    heroFrom: string;
    heroVia: string;
    heroTo: string;
    ctaFrom: string;
    ctaTo: string;
  };
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "indigo-clean",
    name: "Indigo Daylight",
    description: "Crisp light slate canvas with vibrant indigo & violet accents.",
    isDark: false,
    preview: { page: "#f8fafc", surface: "#ffffff", accent: "#4f46e5", text: "#0f172a" },
    vars: {
      bgPage: "#f8fafc",
      bgSurface: "#ffffff",
      bgMuted: "#f1f5f9",
      bgHeader: "rgba(255, 255, 255, 0.88)",
      textMain: "#0f172a",
      textMuted: "#475569",
      borderColor: "#e2e8f0",
      accent: "#4f46e5",
      accentHover: "#4338ca",
      onAccent: "#ffffff",
      accentSoft: "#eef2ff",
      accentText: "#4338ca",
      accentBorder: "#c7d2fe",
      heroFrom: "rgba(238, 242, 255, 0.85)",
      heroVia: "#ffffff",
      heroTo: "#f8fafc",
      ctaFrom: "#4f46e5",
      ctaTo: "#6d28d9"
    }
  },
  {
    id: "emerald-mint",
    name: "Emerald Studio",
    description: "Fresh modern studio palette with rich emerald and deep teal.",
    isDark: false,
    preview: { page: "#f6fbf9", surface: "#ffffff", accent: "#059669", text: "#064e3b" },
    vars: {
      bgPage: "#f6fbf9",
      bgSurface: "#ffffff",
      bgMuted: "#ecfdf5",
      bgHeader: "rgba(255, 255, 255, 0.9)",
      textMain: "#0f172a",
      textMuted: "#475569",
      borderColor: "#d1fae5",
      accent: "#059669",
      accentHover: "#047857",
      onAccent: "#ffffff",
      accentSoft: "#ecfdf5",
      accentText: "#047857",
      accentBorder: "#a7f3d0",
      heroFrom: "rgba(209, 250, 229, 0.65)",
      heroVia: "#ffffff",
      heroTo: "#f6fbf9",
      ctaFrom: "#059669",
      ctaTo: "#0f766e"
    }
  },
  {
    id: "amber-editorial",
    name: "Warm Editorial",
    description: "Warm stone paper canvas with terracotta and amber accents.",
    isDark: false,
    preview: { page: "#faf7f2", surface: "#ffffff", accent: "#d97706", text: "#1c1917" },
    vars: {
      bgPage: "#faf7f2",
      bgSurface: "#ffffff",
      bgMuted: "#f5f0e6",
      bgHeader: "rgba(250, 247, 242, 0.9)",
      textMain: "#1c1917",
      textMuted: "#57534e",
      borderColor: "#e7e0d3",
      accent: "#d97706",
      accentHover: "#b45309",
      onAccent: "#ffffff",
      accentSoft: "#fef3c7",
      accentText: "#b45309",
      accentBorder: "#fde68a",
      heroFrom: "rgba(254, 243, 199, 0.6)",
      heroVia: "#fffdf9",
      heroTo: "#faf7f2",
      ctaFrom: "#d97706",
      ctaTo: "#c2410c"
    }
  },
  {
    id: "rose-modern",
    name: "Rose Minimal",
    description: "Clean modern aesthetic with crisp rose and magenta highlights.",
    isDark: false,
    preview: { page: "#fff9fb", surface: "#ffffff", accent: "#e11d48", text: "#18181b" },
    vars: {
      bgPage: "#fdf8fa",
      bgSurface: "#ffffff",
      bgMuted: "#f4f4f5",
      bgHeader: "rgba(255, 255, 255, 0.88)",
      textMain: "#18181b",
      textMuted: "#52525b",
      borderColor: "#e4e4e7",
      accent: "#e11d48",
      accentHover: "#be123c",
      onAccent: "#ffffff",
      accentSoft: "#ffe4e6",
      accentText: "#be123c",
      accentBorder: "#fecdd3",
      heroFrom: "rgba(255, 228, 230, 0.65)",
      heroVia: "#ffffff",
      heroTo: "#fdf8fa",
      ctaFrom: "#e11d48",
      ctaTo: "#9333ea"
    }
  },
  {
    id: "midnight-cyber",
    name: "Midnight Cyber",
    description: "Deep dark slate interface with electric cyan & indigo glow.",
    isDark: true,
    preview: { page: "#020617", surface: "#0f172a", accent: "#06b6d4", text: "#f8fafc" },
    vars: {
      bgPage: "#020617",
      bgSurface: "#0f172a",
      bgMuted: "#1e293b",
      bgHeader: "rgba(15, 23, 42, 0.88)",
      textMain: "#f8fafc",
      textMuted: "#94a3b8",
      borderColor: "#1e293b",
      accent: "#06b6d4",
      accentHover: "#0891b2",
      onAccent: "#020617",
      accentSoft: "rgba(6, 182, 212, 0.14)",
      accentText: "#22d3ee",
      accentBorder: "rgba(34, 211, 238, 0.35)",
      heroFrom: "rgba(6, 182, 212, 0.14)",
      heroVia: "#0b1120",
      heroTo: "#020617",
      ctaFrom: "#0891b2",
      ctaTo: "#4f46e5"
    }
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Gold",
    description: "Luxury dark charcoal theme with warm brushed gold accents.",
    isDark: true,
    preview: { page: "#09090b", surface: "#18181b", accent: "#f59e0b", text: "#fafafa" },
    vars: {
      bgPage: "#09090b",
      bgSurface: "#18181b",
      bgMuted: "#27272a",
      bgHeader: "rgba(24, 24, 27, 0.88)",
      textMain: "#fafafa",
      textMuted: "#a1a1aa",
      borderColor: "#27272a",
      accent: "#f59e0b",
      accentHover: "#d97706",
      onAccent: "#09090b",
      accentSoft: "rgba(245, 158, 11, 0.14)",
      accentText: "#fbbf24",
      accentBorder: "rgba(251, 191, 36, 0.35)",
      heroFrom: "rgba(245, 158, 11, 0.12)",
      heroVia: "#111113",
      heroTo: "#09090b",
      ctaFrom: "#d97706",
      ctaTo: "#92400e"
    }
  }
];

export interface MetricItem {
  value: string;
  label: string;
}

export interface PageHeaderConfig {
  badge: string;
  title: string;
  description: string;
}

export interface SiteConfig {
  theme: {
    themeId: ThemeId;
    customAccentColor: string;
    fontStyle: FontStyle;
    cardRadius: RadiusStyle;
    pageBackgroundImageUrl: string;
    pageBackgroundOverlay: number;
    pageBackgroundFixed: boolean;
  };
  brand: {
    brandName: string;
    brandLogoLetter: string;
    brandLogoUrl: string;
    seoTitle: string;
    seoDescription: string;
    showCmsPortalButton: boolean;
    cmsButtonLabel: string;
    footerCopyright: string;
    footerTagline: string;
  };
  navigation: {
    showAbout: boolean;
    showProjects: boolean;
    showExperience: boolean;
    showEducation: boolean;
    showCertifications: boolean;
    showResume: boolean;
    showContact: boolean;
    labels: {
      home: string;
      about: string;
      projects: string;
      experience: string;
      education: string;
      certifications: string;
      resume: string;
      contact: string;
    };
  };
  hero: {
    showAvailabilityBadge: boolean;
    availabilityText: string;
    headline: string;
    subtitle: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    layout: HeroLayout;
    backgroundType: HeroBackgroundType;
    backgroundImageUrl: string;
    backgroundVideoUrl: string;
    backgroundOverlayOpacity: number;
    mediaType: HeroMediaType;
    mediaUrl: string;
    mediaCaption: string;
    videoAutoPlay: boolean;
    showMetrics: boolean;
    metrics: MetricItem[];
  };
  homeSections: {
    showFeaturedProjects: boolean;
    featuredBadge: string;
    featuredTitle: string;
    featuredLinkLabel: string;
    showSkills: boolean;
    skillsBadge: string;
    skillsTitle: string;
    skillsLinkLabel: string;
    showTestimonials: boolean;
    testimonialsBadge: string;
    testimonialsTitle: string;
    showCtaBanner: boolean;
    ctaBadge: string;
    ctaTitle: string;
    ctaDescription: string;
    ctaPrimaryLabel: string;
    ctaPrimaryHref: string;
    ctaSecondaryLabel: string;
    ctaSecondaryHref: string;
  };
  pages: {
    about: PageHeaderConfig & {
      skillsHeading: string;
      achievementsHeading: string;
    };
    projects: PageHeaderConfig & {
      searchPlaceholder: string;
    };
    experience: PageHeaderConfig;
    education: PageHeaderConfig;
    certifications: PageHeaderConfig;
    resume: {
      badge: string;
      title: string;
    };
    contact: PageHeaderConfig & {
      directChannelsTitle: string;
      contactEmailOverride: string;
      submitButtonLabel: string;
      successTitle: string;
      successMessage: string;
    };
  };
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  theme: {
    themeId: "indigo-clean",
    customAccentColor: "",
    fontStyle: "sans",
    cardRadius: "rounded",
    pageBackgroundImageUrl: "",
    pageBackgroundOverlay: 82,
    pageBackgroundFixed: true
  },
  brand: {
    brandName: "Portfolio",
    brandLogoLetter: "P",
    brandLogoUrl: "",
    seoTitle: "Professional Portfolio & Headless CMS",
    seoDescription:
      "Modern, dynamic engineering portfolio showcasing production web applications and cloud architecture.",
    showCmsPortalButton: true,
    cmsButtonLabel: "CMS Portal",
    footerCopyright: "Personal Portfolio",
    footerTagline: "Powered by Headless CMS"
  },
  navigation: {
    showAbout: true,
    showProjects: true,
    showExperience: true,
    showEducation: true,
    showCertifications: true,
    showResume: true,
    showContact: true,
    labels: {
      home: "Home",
      about: "About",
      projects: "Projects",
      experience: "Experience",
      education: "Education",
      certifications: "Certifications",
      resume: "Resume",
      contact: "Contact"
    }
  },
  hero: {
    showAvailabilityBadge: true,
    availabilityText: "Available for New Engineering Opportunities",
    headline: "Building Scalable Systems & Modern Digital Products",
    subtitle:
      "Full-Stack Software Engineer specializing in TypeScript, Next.js, and high-performance cloud backends. Every detail is dynamically powered by the built-in CMS.",
    primaryCtaLabel: "Explore Projects",
    primaryCtaHref: "/projects",
    secondaryCtaLabel: "Get in Touch",
    secondaryCtaHref: "/contact",
    layout: "split",
    backgroundType: "none",
    backgroundImageUrl: "",
    backgroundVideoUrl: "",
    backgroundOverlayOpacity: 55,
    mediaType: "none",
    mediaUrl: "",
    mediaCaption: "",
    videoAutoPlay: false,
    showMetrics: true,
    metrics: [
      { value: "8+", label: "Years Experience" },
      { value: "30+", label: "Projects Shipped" },
      { value: "99.9%", label: "System Uptime" },
      { value: "100%", label: "CMS Driven" }
    ]
  },
  homeSections: {
    showFeaturedProjects: true,
    featuredBadge: "Curated Showcase",
    featuredTitle: "Featured Projects",
    featuredLinkLabel: "View all projects",
    showSkills: true,
    skillsBadge: "Technical Stack",
    skillsTitle: "Skills & Expertise",
    skillsLinkLabel: "View full skillset",
    showTestimonials: true,
    testimonialsBadge: "Endorsements",
    testimonialsTitle: "What Colleagues & Clients Say",
    showCtaBanner: true,
    ctaBadge: "Open for Collaboration",
    ctaTitle: "Have a project or role in mind?",
    ctaDescription:
      "Review my experience and downloadable resume, or send a message directly through the contact form.",
    ctaPrimaryLabel: "Contact Me",
    ctaPrimaryHref: "/contact",
    ctaSecondaryLabel: "View Resume",
    ctaSecondaryHref: "/resume"
  },
  pages: {
    about: {
      badge: "About & Capabilities",
      title: "Engineering Background",
      description: "Learn more about my technical philosophy, core skills, and key milestones.",
      skillsHeading: "Technical Skills",
      achievementsHeading: "Key Achievements"
    },
    projects: {
      badge: "Portfolio Archive",
      title: "Engineering Showcase",
      description:
        "Explore production applications, distributed microservices, and client solutions managed dynamically through the backend CMS.",
      searchPlaceholder: "Search by project name, summary, or tech stack..."
    },
    experience: {
      badge: "Career Journey",
      title: "Work Experience",
      description: "Roles, technical leadership, and measurable engineering outcomes across production teams."
    },
    education: {
      badge: "Academic Foundation",
      title: "Education",
      description: "Degrees, formal computer science studies, and academic honors."
    },
    certifications: {
      badge: "Verified Credentials",
      title: "Certifications",
      description: "Industry-recognized technical certifications and cloud architecture credentials."
    },
    resume: {
      badge: "Curriculum Vitae",
      title: "Resume"
    },
    contact: {
      badge: "Get in Touch",
      title: "Contact Me",
      description: "Have an engineering role, architecture consultation, or project idea? Send a direct message.",
      directChannelsTitle: "Direct Channels",
      contactEmailOverride: "",
      submitButtonLabel: "Send Message",
      successTitle: "Message Received!",
      successMessage: "Thank you for reaching out. Your message has been saved directly to the portfolio inbox."
    }
  }
};

export function getThemePreset(themeId?: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === themeId) || THEME_PRESETS[0];
}

export function mergeSiteConfig(rawConfig?: any, legacyGeneral?: any): SiteConfig {
  const src = rawConfig || {};
  const merged: SiteConfig = {
    theme: { ...DEFAULT_SITE_CONFIG.theme, ...(src.theme || {}) },
    brand: { ...DEFAULT_SITE_CONFIG.brand, ...(src.brand || {}) },
    navigation: {
      ...DEFAULT_SITE_CONFIG.navigation,
      ...(src.navigation || {}),
      labels: {
        ...DEFAULT_SITE_CONFIG.navigation.labels,
        ...(src.navigation?.labels || {})
      }
    },
    hero: {
      ...DEFAULT_SITE_CONFIG.hero,
      ...(src.hero || {}),
      metrics:
        Array.isArray(src.hero?.metrics) && src.hero.metrics.length > 0
          ? src.hero.metrics
          : DEFAULT_SITE_CONFIG.hero.metrics
    },
    homeSections: { ...DEFAULT_SITE_CONFIG.homeSections, ...(src.homeSections || {}) },
    pages: {
      about: { ...DEFAULT_SITE_CONFIG.pages.about, ...(src.pages?.about || {}) },
      projects: { ...DEFAULT_SITE_CONFIG.pages.projects, ...(src.pages?.projects || {}) },
      experience: { ...DEFAULT_SITE_CONFIG.pages.experience, ...(src.pages?.experience || {}) },
      education: { ...DEFAULT_SITE_CONFIG.pages.education, ...(src.pages?.education || {}) },
      certifications: { ...DEFAULT_SITE_CONFIG.pages.certifications, ...(src.pages?.certifications || {}) },
      resume: { ...DEFAULT_SITE_CONFIG.pages.resume, ...(src.pages?.resume || {}) },
      contact: { ...DEFAULT_SITE_CONFIG.pages.contact, ...(src.pages?.contact || {}) }
    }
  };

  if (!rawConfig && legacyGeneral) {
    if (legacyGeneral.siteTitle) merged.brand.brandName = legacyGeneral.siteTitle;
    if (legacyGeneral.availabilityText) merged.hero.availabilityText = legacyGeneral.availabilityText;
    if (legacyGeneral.footerNote) merged.brand.footerTagline = legacyGeneral.footerNote;
  }

  return merged;
}

export function getThemeCssVariables(config: SiteConfig): React.CSSProperties {
  const preset = getThemePreset(config.theme.themeId);
  const v = preset.vars;
  const customHex = config.theme.customAccentColor?.trim();
  const hasCustom = /^#[0-9a-fA-F]{6}$/.test(customHex);
  const accent = hasCustom ? customHex : v.accent;
  const accentHover = hasCustom ? customHex : v.accentHover;

  const fontMap: Record<FontStyle, string> = {
    sans: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    serif: 'Georgia, Cambria, "Times New Roman", Times, serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
  };

  const cardRadiusMap: Record<RadiusStyle, string> = {
    rounded: "1rem",
    sharp: "0.375rem",
    pill: "1.5rem"
  };

  const btnRadiusMap: Record<RadiusStyle, string> = {
    rounded: "0.75rem",
    sharp: "0.375rem",
    pill: "9999px"
  };

  return {
    "--bg-page": v.bgPage,
    "--bg-surface": v.bgSurface,
    "--bg-muted": v.bgMuted,
    "--bg-header": v.bgHeader,
    "--text-main": v.textMain,
    "--text-muted": v.textMuted,
    "--border-color": v.borderColor,
    "--accent": accent,
    "--accent-hover": accentHover,
    "--on-accent": hasCustom ? "#ffffff" : v.onAccent,
    "--accent-soft": hasCustom ? `${customHex}1a` : v.accentSoft,
    "--accent-text": hasCustom ? customHex : v.accentText,
    "--accent-border": hasCustom ? `${customHex}55` : v.accentBorder,
    "--hero-from": v.heroFrom,
    "--hero-via": v.heroVia,
    "--hero-to": v.heroTo,
    "--cta-from": hasCustom ? customHex : v.ctaFrom,
    "--cta-to": v.ctaTo,
    "--radius-card": cardRadiusMap[config.theme.cardRadius] || "1rem",
    "--radius-btn": btnRadiusMap[config.theme.cardRadius] || "0.75rem",
    fontFamily: fontMap[config.theme.fontStyle] || fontMap.sans
  } as React.CSSProperties;
}

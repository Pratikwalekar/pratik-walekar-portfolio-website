import type React from "react";

export type ThemeId = string;

export type FontStyle =
  | "system"
  | "inter"
  | "plus-jakarta"
  | "poppins"
  | "space-grotesk"
  | "playfair"
  | "merriweather"
  | "jetbrains-mono"
  | "sans"
  | "serif"
  | "mono";

export const SYSTEM_FONT_STACK =
  'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export interface FontOption {
  id: FontStyle;
  name: string;
  category: string;
  description: string;
  cssFamily: string;
  googleFamily?: string;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "system",
    name: "PC System Default",
    category: "Auto (OS)",
    description: "Automatically uses your visitor's PC font (Segoe UI, SF Pro, Roboto)",
    cssFamily: SYSTEM_FONT_STACK
  },
  {
    id: "inter",
    name: "Inter",
    category: "Clean Sans",
    description: "Crisp tech & SaaS standard typography",
    cssFamily: `"Inter", ${SYSTEM_FONT_STACK}`,
    googleFamily: "Inter:wght@400;500;600;700;800"
  },
  {
    id: "plus-jakarta",
    name: "Plus Jakarta Sans",
    category: "Modern Sans",
    description: "Geometric startup & studio display headings",
    cssFamily: `"Plus Jakarta Sans", ${SYSTEM_FONT_STACK}`,
    googleFamily: "Plus+Jakarta+Sans:wght@400;500;600;700;800"
  },
  {
    id: "poppins",
    name: "Poppins",
    category: "Geometric",
    description: "Friendly, rounded modern letterforms",
    cssFamily: `"Poppins", ${SYSTEM_FONT_STACK}`,
    googleFamily: "Poppins:wght@400;500;600;700;800"
  },
  {
    id: "space-grotesk",
    name: "Space Grotesk",
    category: "Tech Display",
    description: "Distinctive futuristic engineering personality",
    cssFamily: `"Space Grotesk", ${SYSTEM_FONT_STACK}`,
    googleFamily: "Space+Grotesk:wght@400;500;600;700"
  },
  {
    id: "playfair",
    name: "Playfair Display",
    category: "Editorial Serif",
    description: "Elegant high-contrast creative director serif",
    cssFamily: '"Playfair Display", Georgia, Cambria, "Times New Roman", serif',
    googleFamily: "Playfair+Display:wght@500;600;700;800"
  },
  {
    id: "merriweather",
    name: "Merriweather",
    category: "Classic Serif",
    description: "Warm, highly readable publication serif",
    cssFamily: '"Merriweather", Georgia, Cambria, "Times New Roman", serif',
    googleFamily: "Merriweather:wght@400;700"
  },
  {
    id: "jetbrains-mono",
    name: "JetBrains Mono",
    category: "Monospace",
    description: "Sharp code-inspired developer monospace",
    cssFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    googleFamily: "JetBrains+Mono:wght@400;500;600;700"
  }
];

export function resolveFontOption(fontStyle?: FontStyle | string): FontOption {
  if (!fontStyle || fontStyle === "sans" || fontStyle === "system") {
    return FONT_OPTIONS[0];
  }
  if (fontStyle === "serif") {
    return {
      id: "serif",
      name: "Classic Editorial Serif",
      category: "Serif",
      description: "System serif stack",
      cssFamily: 'Georgia, Cambria, "Times New Roman", Times, serif'
    };
  }
  if (fontStyle === "mono") {
    return {
      id: "mono",
      name: "System Monospace",
      category: "Monospace",
      description: "System monospace stack",
      cssFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    };
  }
  return FONT_OPTIONS.find((f) => f.id === fontStyle) || FONT_OPTIONS[0];
}
export type RadiusStyle = "rounded" | "sharp" | "pill";
export type LoaderStyle = "ring" | "orbit" | "pulse-dots" | "bars" | "square-morph";
export type HeroBackgroundType = "none" | "image" | "video";
export type HeroMediaType = "none" | "image" | "video";
export type HeroLayout = "centered" | "split";
export type ProjectLayoutStyle =
  | "spotlight-grid"
  | "bento"
  | "editorial-rows"
  | "grid"
  | "carousel";

export type NavbarLayout = "classic" | "centered" | "floating-pill" | "minimal";
export type FooterLayout = "classic-bar" | "multi-column" | "centered-minimal" | "cta-card";

export const NAVBAR_LAYOUT_OPTIONS: {
  id: NavbarLayout;
  name: string;
  tag: string;
  description: string;
}[] = [
  {
    id: "classic",
    name: "Classic Header",
    tag: "Default",
    description: "Brand on the left, links centered, CTA buttons on the right"
  },
  {
    id: "centered",
    name: "Centered Studio",
    tag: "Editorial",
    description: "Brand showcase centered above a crisp centered navigation strip"
  },
  {
    id: "floating-pill",
    name: "Floating Glass Dock",
    tag: "Modern",
    description: "Detached frosted-glass pill bar floating smoothly over content"
  },
  {
    id: "minimal",
    name: "Minimal Hamburger",
    tag: "Ultra Clean",
    description: "Distraction-free header with brand, CTA, and slide-down menu toggle"
  }
];

export const FOOTER_LAYOUT_OPTIONS: {
  id: FooterLayout;
  name: string;
  tag: string;
  description: string;
}[] = [
  {
    id: "classic-bar",
    name: "Compact Bar",
    tag: "Default",
    description: "Clean single-row bar with copyright left and quick links right"
  },
  {
    id: "multi-column",
    name: "Studio Columns",
    tag: "Structured",
    description: "3-column layout featuring brand summary, navigation links, and actions"
  },
  {
    id: "centered-minimal",
    name: "Centered Minimal",
    tag: "Clean",
    description: "Symmetrical centered brand mark, horizontal links, and copyright below"
  },
  {
    id: "cta-card",
    name: "Frosted CTA Card",
    tag: "Premium",
    description: "Elevated glass card footer with built-in Contact CTA banner and links"
  }
];

export const PROJECT_LAYOUT_OPTIONS: {
  id: ProjectLayoutStyle;
  name: string;
  tag: string;
  description: string;
}[] = [
  {
    id: "spotlight-grid",
    name: "Spotlight + Cards",
    tag: "Recommended",
    description: "Full-width flagship case study hero card on top with balanced project cards below"
  },
  {
    id: "bento",
    name: "Asymmetric Bento",
    tag: "Modern",
    description: "Dynamic wide + compact architectural bento tiles with visual cover overlays"
  },
  {
    id: "editorial-rows",
    name: "Alternating Case Studies",
    tag: "Agency",
    description: "Staggered left/right widescreen media & engineering narrative rows"
  },
  {
    id: "carousel",
    name: "Horizontal Showcase",
    tag: "Interactive",
    description: "Smooth horizontal scroll-snap slider with Prev/Next controls and progress indicator"
  },
  {
    id: "grid",
    name: "Refined Glass Grid",
    tag: "Classic",
    description: "Clean multi-column frosted cards with uniform height and quick actions"
  }
];

export const LOADER_OPTIONS: { id: LoaderStyle; name: string; description: string }[] = [
  { id: "ring", name: "Classic Ring", description: "Smooth circular arc spinner" },
  { id: "orbit", name: "Dual Orbit", description: "Counter-rotating twin orbital rings" },
  { id: "pulse-dots", name: "Pulse Dots", description: "Three rhythmic bouncing dots" },
  { id: "bars", name: "Wave Bars", description: "Five animated equalizer bars" },
  { id: "square-morph", name: "Diamond Morph", description: "Rotating rounded square pulse" }
];

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("uploads/")) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    const apiOrigin = apiUrl.replace(/\/api\/v\d+\/?$/, "");
    return `${apiOrigin}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function scopePortfolioHref(basePath: string, href?: string): string {
  const target = href || "/";
  if (!basePath) return target;
  if (
    target.startsWith("http://") ||
    target.startsWith("https://") ||
    target.startsWith("/login") ||
    target.startsWith("/register") ||
    target.startsWith("/admin") ||
    target.startsWith("/u/")
  ) {
    return target;
  }
  if (target === "/") return basePath;
  return `${basePath}${target.startsWith("/") ? target : `/${target}`}`;
}

export interface ThemePreset {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  wallpaperUrl: string;
  overlayOpacity: number;
  fontStyle: FontStyle;
  cardRadius: RadiusStyle;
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
    name: "Windows Bloom (Light)",
    description: "Signature light Mica glass surfaces over a crisp blue Bloom wallpaper.",
    isDark: false,
    wallpaperUrl: "/themes/windows-bloom-light.svg",
    overlayOpacity: 42,
    fontStyle: "sans",
    cardRadius: "rounded",
    preview: { page: "#e0f2fe", surface: "#ffffff", accent: "#2563eb", text: "#0f172a" },
    vars: {
      bgPage: "#eef4ff",
      bgSurface: "rgba(255, 255, 255, 0.84)",
      bgMuted: "rgba(241, 245, 249, 0.86)",
      bgHeader: "rgba(255, 255, 255, 0.78)",
      textMain: "#0f172a",
      textMuted: "#475569",
      borderColor: "rgba(203, 213, 225, 0.85)",
      accent: "#2563eb",
      accentHover: "#1d4ed8",
      onAccent: "#ffffff",
      accentSoft: "rgba(219, 234, 254, 0.85)",
      accentText: "#1d4ed8",
      accentBorder: "#93c5fd",
      heroFrom: "rgba(224, 242, 254, 0.72)",
      heroVia: "rgba(255, 255, 255, 0.55)",
      heroTo: "rgba(238, 244, 255, 0.72)",
      ctaFrom: "#2563eb",
      ctaTo: "#4f46e5"
    }
  },
  {
    id: "midnight-cyber",
    name: "Windows Bloom (Dark)",
    description: "Deep midnight Acrylic glass with glowing cyan Bloom petals.",
    isDark: true,
    wallpaperUrl: "/themes/windows-bloom-dark.svg",
    overlayOpacity: 36,
    fontStyle: "sans",
    cardRadius: "rounded",
    preview: { page: "#071327", surface: "#0f172a", accent: "#38bdf8", text: "#f8fafc" },
    vars: {
      bgPage: "#020617",
      bgSurface: "rgba(15, 23, 42, 0.78)",
      bgMuted: "rgba(30, 41, 59, 0.82)",
      bgHeader: "rgba(10, 18, 36, 0.8)",
      textMain: "#f8fafc",
      textMuted: "#cbd5e1",
      borderColor: "rgba(56, 189, 248, 0.22)",
      accent: "#0ea5e9",
      accentHover: "#0284c7",
      onAccent: "#ffffff",
      accentSoft: "rgba(14, 165, 233, 0.16)",
      accentText: "#38bdf8",
      accentBorder: "rgba(56, 189, 248, 0.38)",
      heroFrom: "rgba(14, 165, 233, 0.14)",
      heroVia: "rgba(7, 19, 39, 0.55)",
      heroTo: "rgba(2, 6, 23, 0.7)",
      ctaFrom: "#0284c7",
      ctaTo: "#4338ca"
    }
  },
  {
    id: "emerald-mint",
    name: "Captured Motion",
    description: "Fluid emerald & teal ribbons with airy frosted studio cards.",
    isDark: false,
    wallpaperUrl: "/themes/captured-motion.svg",
    overlayOpacity: 40,
    fontStyle: "sans",
    cardRadius: "rounded",
    preview: { page: "#d1fae5", surface: "#ffffff", accent: "#059669", text: "#064e3b" },
    vars: {
      bgPage: "#ecfdf5",
      bgSurface: "rgba(255, 255, 255, 0.84)",
      bgMuted: "rgba(236, 253, 245, 0.88)",
      bgHeader: "rgba(255, 255, 255, 0.8)",
      textMain: "#0f172a",
      textMuted: "#475569",
      borderColor: "rgba(167, 243, 208, 0.9)",
      accent: "#059669",
      accentHover: "#047857",
      onAccent: "#ffffff",
      accentSoft: "rgba(209, 250, 229, 0.85)",
      accentText: "#047857",
      accentBorder: "#6ee7b7",
      heroFrom: "rgba(209, 250, 229, 0.65)",
      heroVia: "rgba(255, 255, 255, 0.55)",
      heroTo: "rgba(236, 253, 245, 0.7)",
      ctaFrom: "#059669",
      ctaTo: "#0f766e"
    }
  },
  {
    id: "amber-editorial",
    name: "Sunrise Horizon",
    description: "Warm golden-hour horizon wallpaper paired with editorial serif typography.",
    isDark: false,
    wallpaperUrl: "/themes/sunrise-horizon.svg",
    overlayOpacity: 42,
    fontStyle: "serif",
    cardRadius: "rounded",
    preview: { page: "#fde68a", surface: "#fffdf9", accent: "#d97706", text: "#1c1917" },
    vars: {
      bgPage: "#fef7e6",
      bgSurface: "rgba(255, 253, 249, 0.86)",
      bgMuted: "rgba(254, 243, 199, 0.65)",
      bgHeader: "rgba(255, 251, 240, 0.82)",
      textMain: "#1c1917",
      textMuted: "#57534e",
      borderColor: "rgba(231, 216, 185, 0.9)",
      accent: "#d97706",
      accentHover: "#b45309",
      onAccent: "#ffffff",
      accentSoft: "rgba(254, 243, 199, 0.9)",
      accentText: "#b45309",
      accentBorder: "#fcd34d",
      heroFrom: "rgba(254, 243, 199, 0.65)",
      heroVia: "rgba(255, 253, 249, 0.5)",
      heroTo: "rgba(254, 247, 230, 0.7)",
      ctaFrom: "#d97706",
      ctaTo: "#b45309"
    }
  },
  {
    id: "rose-modern",
    name: "Flow Pastels",
    description: "Soft flowing silk waves with pill-shaped buttons and rose accents.",
    isDark: false,
    wallpaperUrl: "/themes/flow-pastels.svg",
    overlayOpacity: 42,
    fontStyle: "sans",
    cardRadius: "pill",
    preview: { page: "#ffe4e6", surface: "#ffffff", accent: "#e11d48", text: "#18181b" },
    vars: {
      bgPage: "#fff5f7",
      bgSurface: "rgba(255, 255, 255, 0.84)",
      bgMuted: "rgba(255, 241, 242, 0.88)",
      bgHeader: "rgba(255, 255, 255, 0.8)",
      textMain: "#18181b",
      textMuted: "#52525b",
      borderColor: "rgba(254, 205, 211, 0.9)",
      accent: "#e11d48",
      accentHover: "#be123c",
      onAccent: "#ffffff",
      accentSoft: "rgba(255, 228, 230, 0.9)",
      accentText: "#be123c",
      accentBorder: "#fda4af",
      heroFrom: "rgba(255, 228, 230, 0.65)",
      heroVia: "rgba(255, 255, 255, 0.55)",
      heroTo: "rgba(255, 245, 247, 0.7)",
      ctaFrom: "#e11d48",
      ctaTo: "#9333ea"
    }
  },
  {
    id: "obsidian-gold",
    name: "Glow Midnight",
    description: "Luminous brushed-gold orb wallpaper with crisp obsidian glass cards.",
    isDark: true,
    wallpaperUrl: "/themes/glow-midnight.svg",
    overlayOpacity: 34,
    fontStyle: "sans",
    cardRadius: "sharp",
    preview: { page: "#09090b", surface: "#18181b", accent: "#f59e0b", text: "#fafafa" },
    vars: {
      bgPage: "#09090b",
      bgSurface: "rgba(24, 24, 27, 0.8)",
      bgMuted: "rgba(39, 39, 42, 0.84)",
      bgHeader: "rgba(15, 15, 18, 0.82)",
      textMain: "#fafafa",
      textMuted: "#d4d4d8",
      borderColor: "rgba(245, 158, 11, 0.25)",
      accent: "#f59e0b",
      accentHover: "#d97706",
      onAccent: "#09090b",
      accentSoft: "rgba(245, 158, 11, 0.16)",
      accentText: "#fbbf24",
      accentBorder: "rgba(251, 191, 36, 0.38)",
      heroFrom: "rgba(245, 158, 11, 0.14)",
      heroVia: "rgba(17, 17, 19, 0.55)",
      heroTo: "rgba(9, 9, 11, 0.72)",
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
    loaderStyle: LoaderStyle;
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
    footerLayout: FooterLayout;
  };
  navigation: {
    layout: NavbarLayout;
    stickyHeader: boolean;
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
    featuredLayout: ProjectLayoutStyle;
    featuredMaxItems: number;
    featuredShowTechTags: boolean;
    featuredShowActionLinks: boolean;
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
      layoutStyle: ProjectLayoutStyle;
      gridColumns: 2 | 3;
      showTechTags: boolean;
      showQuickActions: boolean;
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
    fontStyle: "system",
    cardRadius: "rounded",
    loaderStyle: "ring",
    pageBackgroundImageUrl: "/themes/windows-bloom-light.svg",
    pageBackgroundOverlay: 42,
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
    footerTagline: "Powered by Headless CMS",
    footerLayout: "classic-bar"
  },
  navigation: {
    layout: "classic",
    stickyHeader: true,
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
    featuredLayout: "spotlight-grid",
    featuredMaxItems: 6,
    featuredShowTechTags: true,
    featuredShowActionLinks: true,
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
      searchPlaceholder: "Search by project name, summary, or tech stack...",
      layoutStyle: "grid",
      gridColumns: 3,
      showTechTags: true,
      showQuickActions: true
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

export function mapDbThemeToPreset(dbTheme: any): ThemePreset {
  const vars = dbTheme.vars || {};
  return {
    id: dbTheme.slug,
    name: dbTheme.name,
    description: dbTheme.description || "",
    isDark: Boolean(dbTheme.isDark),
    wallpaperUrl: dbTheme.wallpaperUrl || "/themes/windows-bloom-light.svg",
    overlayOpacity: Number(dbTheme.overlayOpacity ?? 42),
    fontStyle: (dbTheme.fontStyle as FontStyle) || "sans",
    cardRadius: (dbTheme.cardRadius as RadiusStyle) || "rounded",
    preview: {
      page: vars.bgPage || (dbTheme.isDark ? "#020617" : "#f8fafc"),
      surface: vars.bgSurface || (dbTheme.isDark ? "#0f172a" : "#ffffff"),
      accent: vars.accent || "#2563eb",
      text: vars.textMain || (dbTheme.isDark ? "#f8fafc" : "#0f172a")
    },
    vars: {
      bgPage: vars.bgPage || "#eef4ff",
      bgSurface: vars.bgSurface || "rgba(255, 255, 255, 0.84)",
      bgMuted: vars.bgMuted || "rgba(241, 245, 249, 0.86)",
      bgHeader: vars.bgHeader || "rgba(255, 255, 255, 0.78)",
      textMain: vars.textMain || "#0f172a",
      textMuted: vars.textMuted || "#475569",
      borderColor: vars.borderColor || "rgba(203, 213, 225, 0.85)",
      accent: vars.accent || "#2563eb",
      accentHover: vars.accentHover || vars.accent || "#1d4ed8",
      onAccent: vars.onAccent || "#ffffff",
      accentSoft: vars.accentSoft || "rgba(219, 234, 254, 0.85)",
      accentText: vars.accentText || vars.accent || "#1d4ed8",
      accentBorder: vars.accentBorder || "#93c5fd",
      heroFrom: vars.heroFrom || "rgba(224, 242, 254, 0.72)",
      heroVia: vars.heroVia || "rgba(255, 255, 255, 0.55)",
      heroTo: vars.heroTo || "rgba(238, 244, 255, 0.72)",
      ctaFrom: vars.ctaFrom || vars.accent || "#2563eb",
      ctaTo: vars.ctaTo || vars.accentHover || "#4f46e5"
    }
  };
}

export function getThemePreset(themeId?: string, extraThemes?: ThemePreset[]): ThemePreset {
  const pool = extraThemes && extraThemes.length > 0 ? extraThemes : THEME_PRESETS;
  return (
    pool.find((t) => t.id === themeId) ||
    THEME_PRESETS.find((t) => t.id === themeId) ||
    pool[0] ||
    THEME_PRESETS[0]
  );
}

export function applyThemePresetToConfig(
  config: SiteConfig,
  themeId: ThemeId,
  extraThemes?: ThemePreset[]
): SiteConfig {
  const preset = getThemePreset(themeId, extraThemes);
  return {
    ...config,
    theme: {
      ...config.theme,
      themeId: preset.id,
      customAccentColor: "",
      fontStyle: config.theme.fontStyle || "system",
      cardRadius: preset.cardRadius,
      pageBackgroundImageUrl: preset.wallpaperUrl,
      pageBackgroundOverlay: preset.overlayOpacity,
      pageBackgroundFixed: true
    }
  };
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

export function getThemeCssVariables(
  config: SiteConfig,
  extraThemes?: ThemePreset[]
): React.CSSProperties {
  const preset = getThemePreset(config.theme.themeId, extraThemes);
  const v = preset.vars;
  const customHex = config.theme.customAccentColor?.trim();
  const hasCustom = /^#[0-9a-fA-F]{6}$/.test(customHex);
  const accent = hasCustom ? customHex : v.accent;
  const accentHover = hasCustom ? customHex : v.accentHover;

  const resolvedFont = resolveFontOption(config.theme.fontStyle);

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
    "--portfolio-font": resolvedFont.cssFamily,
    fontFamily: resolvedFont.cssFamily
  } as React.CSSProperties;
}

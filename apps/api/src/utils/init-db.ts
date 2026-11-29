import { prisma } from "@portfolio/database";
import { authConfig } from "../config/auth.config";
import { hashPassword } from "./hash";
import { logger } from "./logger";

const DEFAULT_SYSTEM_THEMES = [
  {
    slug: "indigo-clean",
    name: "Windows Bloom (Light)",
    description: "Signature light Mica glass surfaces over a crisp blue Bloom wallpaper.",
    isDark: false,
    wallpaperUrl: "/themes/windows-bloom-light.svg",
    overlayOpacity: 42,
    fontStyle: "sans",
    cardRadius: "rounded",
    isSystem: true,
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
    slug: "midnight-cyber",
    name: "Windows Bloom (Dark)",
    description: "Deep midnight Acrylic glass with glowing cyan Bloom petals.",
    isDark: true,
    wallpaperUrl: "/themes/windows-bloom-dark.svg",
    overlayOpacity: 36,
    fontStyle: "sans",
    cardRadius: "rounded",
    isSystem: true,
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
    slug: "emerald-mint",
    name: "Captured Motion",
    description: "Fluid emerald & teal ribbons with airy frosted studio cards.",
    isDark: false,
    wallpaperUrl: "/themes/captured-motion.svg",
    overlayOpacity: 40,
    fontStyle: "sans",
    cardRadius: "rounded",
    isSystem: true,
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
    slug: "amber-editorial",
    name: "Sunrise Horizon",
    description: "Warm golden-hour horizon wallpaper paired with editorial serif typography.",
    isDark: false,
    wallpaperUrl: "/themes/sunrise-horizon.svg",
    overlayOpacity: 42,
    fontStyle: "serif",
    cardRadius: "rounded",
    isSystem: true,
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
    slug: "rose-modern",
    name: "Flow Pastels",
    description: "Soft flowing silk waves with pill-shaped buttons and rose accents.",
    isDark: false,
    wallpaperUrl: "/themes/flow-pastels.svg",
    overlayOpacity: 42,
    fontStyle: "sans",
    cardRadius: "pill",
    isSystem: true,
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
    slug: "obsidian-gold",
    name: "Glow Midnight",
    description: "Luminous brushed-gold orb wallpaper with crisp obsidian glass cards.",
    isDark: true,
    wallpaperUrl: "/themes/glow-midnight.svg",
    overlayOpacity: 34,
    fontStyle: "sans",
    cardRadius: "sharp",
    isSystem: true,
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

export async function initDatabase() {
  try {
    await prisma.$connect();
    logger.info("[Database]: Connected to MySQL database via Prisma.");

    let admin = await prisma.user.findFirst({
      where: { role: "SUPER_ADMIN" }
    });

    if (!admin) {
      logger.info("[Auto-Seed]: No SUPER_ADMIN found in database. Initializing default SUPER_ADMIN...");
      const hashedPassword = await hashPassword(authConfig.defaultSuperAdmin.password);

      admin = await prisma.user.create({
        data: {
          email: authConfig.defaultSuperAdmin.email,
          username: "superadmin",
          password: hashedPassword,
          name: authConfig.defaultSuperAdmin.name,
          role: "SUPER_ADMIN",
          status: "APPROVED"
        }
      });

      logger.info(`[Auto-Seed]: Created default SUPER_ADMIN successfully (${admin.email}).`);
    } else if (admin.status !== "APPROVED" || !admin.username) {
      admin = await prisma.user.update({
        where: { id: admin.id },
        data: {
          status: "APPROVED",
          username: admin.username || "superadmin"
        }
      });
    }

    // Backfill any legacy orphan rows to SUPER_ADMIN
    await Promise.all([
      prisma.project.updateMany({ where: { userId: null }, data: { userId: admin.id } }),
      prisma.skill.updateMany({ where: { userId: null }, data: { userId: admin.id } }),
      prisma.experience.updateMany({ where: { userId: null }, data: { userId: admin.id } }),
      prisma.education.updateMany({ where: { userId: null }, data: { userId: admin.id } }),
      prisma.certification.updateMany({ where: { userId: null }, data: { userId: admin.id } }),
      prisma.achievement.updateMany({ where: { userId: null }, data: { userId: admin.id } }),
      prisma.testimonial.updateMany({ where: { userId: null }, data: { userId: admin.id } }),
      prisma.contactMessage.updateMany({ where: { userId: null }, data: { userId: admin.id } })
    ]);

    // Seed default system themes if none exist
    const themeCount = await prisma.themePack.count();
    if (themeCount === 0) {
      for (const theme of DEFAULT_SYSTEM_THEMES) {
        await prisma.themePack.upsert({
          where: { slug: theme.slug },
          create: theme,
          update: {}
        });
      }
      logger.info("[Auto-Seed]: Seeded 6 default Windows-style ThemePacks.");
    }
  } catch (error: any) {
    logger.warn(`[Database]: Connection note: ${error?.message || error}`);
  }
}

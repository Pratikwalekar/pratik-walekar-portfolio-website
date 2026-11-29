import { Router } from "express";
import { prisma } from "@portfolio/database";
import { ResponseUtil } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";
import { validateRequest } from "../../middleware/validate-request";
import { contactSchema } from "@portfolio/validations";

const router = Router();

async function findApprovedUser(identifier: string) {
  return prisma.user.findFirst({
    where: {
      status: "APPROVED",
      OR: [{ id: identifier }, { username: identifier }]
    },
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      role: true,
      siteConfig: true
    }
  });
}

// Public directory of approved user portfolios
router.get("/", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { status: "APPROVED" },
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        profile: {
          select: {
            headline: true,
            avatarUrl: true,
            location: true
          }
        },
        _count: {
          select: { projects: true }
        }
      }
    });
    return ResponseUtil.success(res, users);
  } catch (err) {
    next(err);
  }
});

// Full portfolio bundle for a specific user by ID or username
router.get("/:identifier", async (req, res, next) => {
  try {
    const user = await findApprovedUser(req.params.identifier);
    if (!user) {
      throw new ApiError(HttpStatus.NOT_FOUND, "Portfolio not found or not yet approved.");
    }

    const [profile, projects, skills, experience, education, certifications, achievements, testimonials, themes] =
      await Promise.all([
        prisma.profile.findUnique({
          where: { userId: user.id },
          include: { socialLinks: { orderBy: { order: "asc" } } }
        }),
        prisma.project.findMany({
          where: { userId: user.id },
          orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }]
        }),
        prisma.skill.findMany({ where: { userId: user.id }, orderBy: [{ order: "asc" }, { createdAt: "desc" }] }),
        prisma.experience.findMany({ where: { userId: user.id }, orderBy: [{ order: "asc" }, { startDate: "desc" }] }),
        prisma.education.findMany({ where: { userId: user.id }, orderBy: [{ order: "asc" }, { startDate: "desc" }] }),
        prisma.certification.findMany({ where: { userId: user.id }, orderBy: { issueDate: "desc" } }),
        prisma.achievement.findMany({ where: { userId: user.id }, orderBy: { date: "desc" } }),
        prisma.testimonial.findMany({ where: { userId: user.id }, orderBy: [{ order: "asc" }, { createdAt: "desc" }] }),
        prisma.themePack.findMany({ where: { isActive: true }, orderBy: [{ isSystem: "desc" }, { createdAt: "asc" }] })
      ]);

    // Fallback to global WebsiteSetting site_config if SUPER_ADMIN hasn't saved user.siteConfig yet
    let siteConfig = user.siteConfig;
    if (!siteConfig && user.role === "SUPER_ADMIN") {
      const globalSetting = await prisma.websiteSetting.findUnique({ where: { key: "site_config" } });
      siteConfig = globalSetting?.value || null;
    }

    return ResponseUtil.success(res, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username
      },
      profile: profile
        ? {
            ...profile,
            user: { name: user.name, email: user.email }
          }
        : null,
      projects,
      skills,
      experience,
      education,
      certifications,
      achievements,
      testimonials,
      siteConfig,
      themes
    });
  } catch (err) {
    next(err);
  }
});

// Single project detail scoped to user
router.get("/:identifier/projects/:slug", async (req, res, next) => {
  try {
    const user = await findApprovedUser(req.params.identifier);
    if (!user) {
      throw new ApiError(HttpStatus.NOT_FOUND, "Portfolio not found.");
    }

    const project = await prisma.project.findFirst({
      where: { userId: user.id, slug: req.params.slug }
    });
    if (!project) {
      throw new ApiError(HttpStatus.NOT_FOUND, "Project not found.");
    }

    return ResponseUtil.success(res, project);
  } catch (err) {
    next(err);
  }
});

// Public contact form submission directed to that specific user's inbox
router.post("/:identifier/contact", validateRequest(contactSchema), async (req, res, next) => {
  try {
    const user = await findApprovedUser(req.params.identifier);
    if (!user) {
      throw new ApiError(HttpStatus.NOT_FOUND, "Portfolio not found.");
    }

    const message = await prisma.contactMessage.create({
      data: {
        ...req.body,
        userId: user.id
      }
    });

    return ResponseUtil.created(res, message, "Message sent successfully");
  } catch (err) {
    next(err);
  }
});

export default router;

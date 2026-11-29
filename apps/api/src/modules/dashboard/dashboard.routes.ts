import { Router } from "express";
import { prisma } from "@portfolio/database";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";
import { ResponseUtil } from "../../utils/api-response";

const router = Router();
router.get("/stats", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const [
      projectsCount,
      skillsCount,
      experienceCount,
      educationCount,
      certificationsCount,
      achievementsCount,
      testimonialsCount,
      unreadMessages
    ] = await Promise.all([
      prisma.project.count(),
      prisma.skill.count(),
      prisma.experience.count(),
      prisma.education.count(),
      prisma.certification.count(),
      prisma.achievement.count(),
      prisma.testimonial.count(),
      prisma.contactMessage.count({ where: { read: false } })
    ]);
    return ResponseUtil.success(res, {
      projectsCount,
      skillsCount,
      experienceCount,
      educationCount,
      certificationsCount,
      achievementsCount,
      testimonialsCount,
      unreadMessages
    });
  } catch (err) {
    next(err);
  }
});
export default router;

import { Router } from "express";
import { prisma } from "@portfolio/database";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { ResponseUtil } from "../../utils/api-response";

const router = Router();

router.get("/stats", authenticate, requireApprovedUser, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const [
      projectsCount,
      skillsCount,
      experienceCount,
      educationCount,
      certificationsCount,
      achievementsCount,
      testimonialsCount,
      unreadMessages,
      pendingUsersCount,
      totalUsersCount,
      themesCount
    ] = await Promise.all([
      prisma.project.count({ where: { userId } }),
      prisma.skill.count({ where: { userId } }),
      prisma.experience.count({ where: { userId } }),
      prisma.education.count({ where: { userId } }),
      prisma.certification.count({ where: { userId } }),
      prisma.achievement.count({ where: { userId } }),
      prisma.testimonial.count({ where: { userId } }),
      prisma.contactMessage.count({ where: { userId, read: false } }),
      req.user!.role === "SUPER_ADMIN" ? prisma.user.count({ where: { status: "PENDING" } }) : Promise.resolve(0),
      req.user!.role === "SUPER_ADMIN" ? prisma.user.count() : Promise.resolve(0),
      req.user!.role === "SUPER_ADMIN" ? prisma.themePack.count() : Promise.resolve(0)
    ]);

    return ResponseUtil.success(res, {
      projectsCount,
      skillsCount,
      experienceCount,
      educationCount,
      certificationsCount,
      achievementsCount,
      testimonialsCount,
      unreadMessages,
      pendingUsersCount,
      totalUsersCount,
      themesCount
    });
  } catch (err) {
    next(err);
  }
});

export default router;

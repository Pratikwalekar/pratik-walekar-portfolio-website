import { Router } from "express";
import { prisma } from "@portfolio/database";
import { ResponseUtil } from "../../utils/api-response";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const profile = await prisma.profile.findFirst({
      include: {
        socialLinks: { orderBy: { order: "asc" } },
        user: { select: { name: true, email: true } }
      }
    });
    return ResponseUtil.success(res, profile);
  } catch (err) {
    next(err);
  }
});

router.put("/", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const user = await prisma.user.findFirst({ where: { role: "SUPER_ADMIN" } });
    if (!user) {
      return ResponseUtil.error(res, "Super admin user not found", 404);
    }

    const { name, headline, bio, avatarUrl, resumeUrl, location, phone } = req.body;

    if (name) {
      await prisma.user.update({ where: { id: user.id }, data: { name } });
    }

    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        headline: headline || "Senior Full-Stack Software Engineer",
        bio: bio || "",
        avatarUrl: avatarUrl || null,
        resumeUrl: resumeUrl || null,
        location: location || null,
        phone: phone || null
      },
      update: {
        ...(headline !== undefined && { headline }),
        ...(bio !== undefined && { bio }),
        ...(avatarUrl !== undefined && { avatarUrl: avatarUrl || null }),
        ...(resumeUrl !== undefined && { resumeUrl: resumeUrl || null }),
        ...(location !== undefined && { location: location || null }),
        ...(phone !== undefined && { phone: phone || null })
      },
      include: {
        socialLinks: { orderBy: { order: "asc" } },
        user: { select: { name: true, email: true } }
      }
    });

    return ResponseUtil.success(res, profile, "Profile updated successfully");
  } catch (err) {
    next(err);
  }
});

export default router;

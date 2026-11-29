import { Router } from "express";
import { prisma } from "@portfolio/database";
import { ResponseUtil } from "../../utils/api-response";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate, resolveTargetUserId } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, async (req, res, next) => {
  try {
    const userId = await resolveTargetUserId(req);
    const profile = userId
      ? await prisma.profile.findUnique({
          where: { userId },
          include: {
            socialLinks: { orderBy: { order: "asc" } },
            user: { select: { id: true, name: true, email: true, username: true } }
          }
        })
      : await prisma.profile.findFirst({
          include: {
            socialLinks: { orderBy: { order: "asc" } },
            user: { select: { id: true, name: true, email: true, username: true } }
          }
        });
    return ResponseUtil.success(res, profile);
  } catch (err) {
    next(err);
  }
});

router.put("/", authenticate, requireApprovedUser, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const { name, headline, bio, avatarUrl, resumeUrl, location, phone } = req.body;

    if (name && typeof name === "string" && name.trim()) {
      await prisma.user.update({ where: { id: userId }, data: { name: name.trim() } });
    }

    const profile = await prisma.profile.upsert({
      where: { userId },
      create: {
        userId,
        headline: headline || "Software Engineer",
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
        user: { select: { id: true, name: true, email: true, username: true } }
      }
    });

    return ResponseUtil.success(res, profile, "Profile updated successfully");
  } catch (err) {
    next(err);
  }
});

export default router;

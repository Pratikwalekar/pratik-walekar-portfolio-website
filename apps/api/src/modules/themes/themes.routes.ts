import { Router } from "express";
import { prisma } from "@portfolio/database";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";
import { ResponseUtil } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const includeInactive = req.query.all === "true";
    const themes = await prisma.themePack.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: [{ isSystem: "desc" }, { createdAt: "asc" }]
    });
    return ResponseUtil.success(res, themes);
  } catch (err) {
    next(err);
  }
});

router.post("/", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const {
      name,
      slug,
      description,
      isDark,
      wallpaperUrl,
      overlayOpacity,
      fontStyle,
      cardRadius,
      vars
    } = req.body;

    if (!name || !wallpaperUrl || !vars) {
      throw new ApiError(HttpStatus.BAD_REQUEST, "Name, wallpaperUrl, and color variables are required.");
    }

    const baseSlug = (slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    const existing = await prisma.themePack.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.themePack.create({
      data: {
        slug: finalSlug,
        name: name.trim(),
        description: description?.trim() || "Custom platform theme created by Super Admin.",
        isDark: Boolean(isDark),
        wallpaperUrl,
        overlayOpacity: Number(overlayOpacity ?? 40),
        fontStyle: fontStyle || "sans",
        cardRadius: cardRadius || "rounded",
        vars,
        isActive: true,
        isSystem: false
      }
    });

    return ResponseUtil.created(res, created, "Theme added to platform catalog");
  } catch (err) {
    next(err);
  }
});

router.put("/:id", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const { name, description, isDark, wallpaperUrl, overlayOpacity, fontStyle, cardRadius, vars, isActive } =
      req.body;

    const updated = await prisma.themePack.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(isDark !== undefined && { isDark: Boolean(isDark) }),
        ...(wallpaperUrl !== undefined && { wallpaperUrl }),
        ...(overlayOpacity !== undefined && { overlayOpacity: Number(overlayOpacity) }),
        ...(fontStyle !== undefined && { fontStyle }),
        ...(cardRadius !== undefined && { cardRadius }),
        ...(vars !== undefined && { vars }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) })
      }
    });

    return ResponseUtil.success(res, updated, "Theme updated successfully");
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const existing = await prisma.themePack.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new ApiError(HttpStatus.NOT_FOUND, "Theme not found.");
    }
    if (existing.isSystem) {
      throw new ApiError(HttpStatus.BAD_REQUEST, "Built-in system themes can be toggled inactive instead of deleted.");
    }

    await prisma.themePack.delete({ where: { id: existing.id } });
    return ResponseUtil.success(res, null, "Custom theme deleted");
  } catch (err) {
    next(err);
  }
});

export default router;

import { Router } from "express";
import { prisma } from "@portfolio/database";
import { ResponseUtil } from "../../utils/api-response";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser, requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

// Public global settings (used for root fallback)
router.get("/", async (req, res, next) => {
  try {
    const settings = await prisma.websiteSetting.findMany();
    return ResponseUtil.success(res, settings);
  } catch (err) {
    next(err);
  }
});

// Per-user site config (used by every approved user in CMS)
router.get("/my", authenticate, requireApprovedUser, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { siteConfig: true, role: true }
    });
    let siteConfig = user?.siteConfig || null;
    if (!siteConfig && user?.role === "SUPER_ADMIN") {
      const globalSetting = await prisma.websiteSetting.findUnique({ where: { key: "site_config" } });
      siteConfig = globalSetting?.value || null;
    }
    return ResponseUtil.success(res, siteConfig);
  } catch (err) {
    next(err);
  }
});

router.put("/my", authenticate, requireApprovedUser, async (req, res, next) => {
  try {
    const siteConfig = req.body?.siteConfig ?? req.body;
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { siteConfig }
    });

    if (req.user!.role === "SUPER_ADMIN") {
      await prisma.websiteSetting.upsert({
        where: { key: "site_config" },
        create: { key: "site_config", value: siteConfig ?? {} },
        update: { value: siteConfig ?? {} }
      });
    }

    return ResponseUtil.success(res, siteConfig, "Your website theme and settings have been published!");
  } catch (err) {
    next(err);
  }
});

router.delete("/my", authenticate, requireApprovedUser, async (req, res, next) => {
  try {
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { siteConfig: null as any }
    });
    if (req.user!.role === "SUPER_ADMIN") {
      await prisma.websiteSetting.deleteMany({ where: { key: "site_config" } });
    }
    return ResponseUtil.success(res, null, "Settings reset to defaults");
  } catch (err) {
    next(err);
  }
});

// Legacy global setting endpoints for SUPER_ADMIN
router.put("/", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const { key, value } = req.body;
    if (!key || typeof key !== "string") {
      return ResponseUtil.error(res, "Setting key is required", 400);
    }
    const setting = await prisma.websiteSetting.upsert({
      where: { key },
      create: { key, value: value ?? {} },
      update: { value: value ?? {} }
    });
    if (key === "site_config") {
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { siteConfig: value ?? {} }
      });
    }
    return ResponseUtil.success(res, setting, "Setting saved successfully");
  } catch (err) {
    next(err);
  }
});

router.delete("/:key", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    await prisma.websiteSetting.deleteMany({ where: { key: req.params.key } });
    if (req.params.key === "site_config") {
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { siteConfig: null as any }
      });
    }
    return ResponseUtil.success(res, null, "Setting reset successfully");
  } catch (err) {
    next(err);
  }
});

export default router;

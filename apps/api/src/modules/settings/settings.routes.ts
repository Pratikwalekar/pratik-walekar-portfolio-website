import { Router } from "express";
import { prisma } from "@portfolio/database";
import { ResponseUtil } from "../../utils/api-response";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const settings = await prisma.websiteSetting.findMany();
    return ResponseUtil.success(res, settings);
  } catch (err) {
    next(err);
  }
});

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
    return ResponseUtil.success(res, setting, "Setting saved successfully");
  } catch (err) {
    next(err);
  }
});

router.delete("/:key", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    await prisma.websiteSetting.deleteMany({ where: { key: req.params.key } });
    return ResponseUtil.success(res, null, "Setting reset successfully");
  } catch (err) {
    next(err);
  }
});

export default router;

import { Router } from "express";
import { AchievementController } from "./achievements.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", AchievementController.getAll);
router.get("/:id", AchievementController.getById);
router.post("/", authenticate, requireSuperAdmin, AchievementController.create);
router.put("/:id", authenticate, requireSuperAdmin, AchievementController.update);
router.delete("/:id", authenticate, requireSuperAdmin, AchievementController.delete);

export default router;

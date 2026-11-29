import { Router } from "express";
import { AchievementController } from "./achievements.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, AchievementController.getAll);
router.get("/:id", AchievementController.getById);
router.post("/", authenticate, requireApprovedUser, AchievementController.create);
router.put("/:id", authenticate, requireApprovedUser, AchievementController.update);
router.delete("/:id", authenticate, requireApprovedUser, AchievementController.delete);

export default router;

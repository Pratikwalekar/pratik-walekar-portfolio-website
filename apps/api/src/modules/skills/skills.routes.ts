import { Router } from "express";
import { SkillController } from "./skills.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", SkillController.getAll);
router.get("/:id", SkillController.getById);
router.post("/", authenticate, requireSuperAdmin, SkillController.create);
router.put("/:id", authenticate, requireSuperAdmin, SkillController.update);
router.delete("/:id", authenticate, requireSuperAdmin, SkillController.delete);

export default router;

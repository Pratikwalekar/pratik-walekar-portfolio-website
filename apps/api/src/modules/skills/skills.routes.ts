import { Router } from "express";
import { SkillController } from "./skills.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, SkillController.getAll);
router.get("/:id", SkillController.getById);
router.post("/", authenticate, requireApprovedUser, SkillController.create);
router.put("/:id", authenticate, requireApprovedUser, SkillController.update);
router.delete("/:id", authenticate, requireApprovedUser, SkillController.delete);

export default router;

import { Router } from "express";
import { ExperienceController } from "./experience.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", ExperienceController.getAll);
router.get("/:id", ExperienceController.getById);
router.post("/", authenticate, requireSuperAdmin, ExperienceController.create);
router.put("/:id", authenticate, requireSuperAdmin, ExperienceController.update);
router.delete("/:id", authenticate, requireSuperAdmin, ExperienceController.delete);

export default router;

import { Router } from "express";
import { ExperienceController } from "./experience.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, ExperienceController.getAll);
router.get("/:id", ExperienceController.getById);
router.post("/", authenticate, requireApprovedUser, ExperienceController.create);
router.put("/:id", authenticate, requireApprovedUser, ExperienceController.update);
router.delete("/:id", authenticate, requireApprovedUser, ExperienceController.delete);

export default router;

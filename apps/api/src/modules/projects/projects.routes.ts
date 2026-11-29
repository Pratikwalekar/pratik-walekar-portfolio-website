import { Router } from "express";
import { ProjectController } from "./projects.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { validateRequest } from "../../middleware/validate-request";
import { projectSchema, updateProjectSchema } from "@portfolio/validations";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, ProjectController.getAll);
router.get("/slug/:slug", optionalAuthenticate, ProjectController.getBySlug);

router.post("/", authenticate, requireApprovedUser, validateRequest(projectSchema), ProjectController.create);
router.get("/:id", authenticate, requireApprovedUser, ProjectController.getById);
router.put("/:id", authenticate, requireApprovedUser, validateRequest(updateProjectSchema), ProjectController.update);
router.delete("/:id", authenticate, requireApprovedUser, ProjectController.delete);

export default router;

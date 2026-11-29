import { Router } from "express";
import { ProjectController } from "./projects.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";
import { validateRequest } from "../../middleware/validate-request";
import { projectSchema, updateProjectSchema } from "@portfolio/validations";

const router = Router();

// Public routes (Showcased on portfolio frontend)
router.get("/", ProjectController.getAll);
router.get("/slug/:slug", ProjectController.getBySlug);

// CMS Admin routes (Protected by JWT Filter & SUPER_ADMIN check)
router.post("/", authenticate, requireSuperAdmin, validateRequest(projectSchema), ProjectController.create);
router.get("/:id", authenticate, requireSuperAdmin, ProjectController.getById);
router.put("/:id", authenticate, requireSuperAdmin, validateRequest(updateProjectSchema), ProjectController.update);
router.delete("/:id", authenticate, requireSuperAdmin, ProjectController.delete);

export default router;

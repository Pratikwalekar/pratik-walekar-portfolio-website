import { Router } from "express";
import { EducationController } from "./education.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", EducationController.getAll);
router.get("/:id", EducationController.getById);
router.post("/", authenticate, requireSuperAdmin, EducationController.create);
router.put("/:id", authenticate, requireSuperAdmin, EducationController.update);
router.delete("/:id", authenticate, requireSuperAdmin, EducationController.delete);

export default router;

import { Router } from "express";
import { CertificationController } from "./certifications.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", CertificationController.getAll);
router.get("/:id", CertificationController.getById);
router.post("/", authenticate, requireSuperAdmin, CertificationController.create);
router.put("/:id", authenticate, requireSuperAdmin, CertificationController.update);
router.delete("/:id", authenticate, requireSuperAdmin, CertificationController.delete);

export default router;

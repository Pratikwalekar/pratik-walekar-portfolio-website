import { Router } from "express";
import { CertificationController } from "./certifications.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, CertificationController.getAll);
router.get("/:id", CertificationController.getById);
router.post("/", authenticate, requireApprovedUser, CertificationController.create);
router.put("/:id", authenticate, requireApprovedUser, CertificationController.update);
router.delete("/:id", authenticate, requireApprovedUser, CertificationController.delete);

export default router;

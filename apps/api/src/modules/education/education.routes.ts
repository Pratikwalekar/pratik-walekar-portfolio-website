import { Router } from "express";
import { EducationController } from "./education.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, EducationController.getAll);
router.get("/:id", EducationController.getById);
router.post("/", authenticate, requireApprovedUser, EducationController.create);
router.put("/:id", authenticate, requireApprovedUser, EducationController.update);
router.delete("/:id", authenticate, requireApprovedUser, EducationController.delete);

export default router;

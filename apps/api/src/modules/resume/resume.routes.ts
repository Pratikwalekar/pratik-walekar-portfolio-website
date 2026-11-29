import { Router } from "express";
import multer from "multer";
import { ResumeController } from "./resume.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const router = Router();

// Public info
router.get("/info", ResumeController.getInfo);

// Protected Super Admin AI Resume routes
router.post(
  "/parse",
  authenticate,
  requireSuperAdmin,
  upload.single("resume"),
  ResumeController.parse
);

router.post(
  "/apply",
  authenticate,
  requireSuperAdmin,
  ResumeController.apply
);

export default router;

import { Router } from "express";
import multer from "multer";
import { ResumeController } from "./resume.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const router = Router();

// Public info
router.get("/info", ResumeController.getInfo);

// Protected AI Resume routes (available to any approved user)
router.post(
  "/parse",
  authenticate,
  requireApprovedUser,
  upload.single("resume"),
  ResumeController.parse
);

router.post(
  "/apply",
  authenticate,
  requireApprovedUser,
  ResumeController.apply
);

export default router;

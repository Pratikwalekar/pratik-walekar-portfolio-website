import { Router } from "express";
import { SocialLinkController } from "./social-links.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, SocialLinkController.getAll);
router.get("/:id", SocialLinkController.getById);
router.post("/", authenticate, requireApprovedUser, SocialLinkController.create);
router.put("/:id", authenticate, requireApprovedUser, SocialLinkController.update);
router.delete("/:id", authenticate, requireApprovedUser, SocialLinkController.delete);

export default router;

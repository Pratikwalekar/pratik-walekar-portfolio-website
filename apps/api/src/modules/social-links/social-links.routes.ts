import { Router } from "express";
import { SocialLinkController } from "./social-links.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", SocialLinkController.getAll);
router.get("/:id", SocialLinkController.getById);
router.post("/", authenticate, requireSuperAdmin, SocialLinkController.create);
router.put("/:id", authenticate, requireSuperAdmin, SocialLinkController.update);
router.delete("/:id", authenticate, requireSuperAdmin, SocialLinkController.delete);

export default router;

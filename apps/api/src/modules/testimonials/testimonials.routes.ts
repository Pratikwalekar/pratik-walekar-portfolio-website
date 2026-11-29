import { Router } from "express";
import { TestimonialController } from "./testimonials.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { optionalAuthenticate } from "../../utils/tenant-scope";

const router = Router();

router.get("/", optionalAuthenticate, TestimonialController.getAll);
router.get("/:id", TestimonialController.getById);
router.post("/", authenticate, requireApprovedUser, TestimonialController.create);
router.put("/:id", authenticate, requireApprovedUser, TestimonialController.update);
router.delete("/:id", authenticate, requireApprovedUser, TestimonialController.delete);

export default router;

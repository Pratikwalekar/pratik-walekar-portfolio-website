import { Router } from "express";
import { TestimonialController } from "./testimonials.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";

const router = Router();

router.get("/", TestimonialController.getAll);
router.get("/:id", TestimonialController.getById);
router.post("/", authenticate, requireSuperAdmin, TestimonialController.create);
router.put("/:id", authenticate, requireSuperAdmin, TestimonialController.update);
router.delete("/:id", authenticate, requireSuperAdmin, TestimonialController.delete);

export default router;

import { Router } from "express";
import { ContactMessageController } from "./contact.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";
import { validateRequest } from "../../middleware/validate-request";
import { contactSchema } from "@portfolio/validations";

const router = Router();

router.post("/", validateRequest(contactSchema), ContactMessageController.create);
router.get("/", authenticate, requireSuperAdmin, ContactMessageController.getAll);
router.get("/:id", authenticate, requireSuperAdmin, ContactMessageController.getById);
router.put("/:id", authenticate, requireSuperAdmin, ContactMessageController.update);
router.delete("/:id", authenticate, requireSuperAdmin, ContactMessageController.delete);

export default router;

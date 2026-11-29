import { Router } from "express";
import { ContactMessageController } from "./contact.controller";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { validateRequest } from "../../middleware/validate-request";
import { contactSchema } from "@portfolio/validations";

const router = Router();

router.post("/", validateRequest(contactSchema), ContactMessageController.create);
router.get("/", authenticate, requireApprovedUser, ContactMessageController.getAll);
router.get("/:id", authenticate, requireApprovedUser, ContactMessageController.getById);
router.put("/:id", authenticate, requireApprovedUser, ContactMessageController.update);
router.delete("/:id", authenticate, requireApprovedUser, ContactMessageController.delete);

export default router;

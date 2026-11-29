import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validateRequest } from "../../middleware/validate-request";
import { loginSchema } from "@portfolio/validations";
import { authenticate } from "../../middleware/authenticate";

const router = Router();

router.post("/login", validateRequest(loginSchema), AuthController.login);
router.get("/me", authenticate, AuthController.me);

export default router;

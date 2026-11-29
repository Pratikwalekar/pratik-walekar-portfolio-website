import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validateRequest } from "../../middleware/validate-request";
import { loginSchema, registerSchema } from "@portfolio/validations";
import { authenticate } from "../../middleware/authenticate";

const router = Router();

router.post("/register", validateRequest(registerSchema), AuthController.register);
router.post("/login", validateRequest(loginSchema), AuthController.login);
router.get("/me", authenticate, AuthController.me);

export default router;

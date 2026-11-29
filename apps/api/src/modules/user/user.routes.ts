import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { ResponseUtil } from "../../utils/api-response";

const router = Router();
router.get("/profile", authenticate, (req, res) => ResponseUtil.success(res, req.user));
export default router;

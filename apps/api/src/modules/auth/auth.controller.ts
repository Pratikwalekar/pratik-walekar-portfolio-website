import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service";
import { ResponseUtil } from "../../utils/api-response";

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AuthService.register(req.body);
      return ResponseUtil.created(res, data, data.message);
    } catch (err) {
      next(err);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AuthService.login(req.body);
      return ResponseUtil.success(res, data, "Login successful");
    } catch (err) {
      next(err);
    }
  }

  static async me(req: Request, res: Response) {
    return ResponseUtil.success(res, req.user);
  }
}

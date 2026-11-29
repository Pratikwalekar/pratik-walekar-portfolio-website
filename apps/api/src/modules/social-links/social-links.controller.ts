import { Request, Response, NextFunction } from "express";
import { SocialLinkService } from "./social-links.service";
import { ResponseUtil } from "../../utils/api-response";

export class SocialLinkController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await SocialLinkService.getAll();
      return ResponseUtil.success(res, items);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await SocialLinkService.getById(req.params.id);
      return ResponseUtil.success(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await SocialLinkService.create(req.body);
      return ResponseUtil.created(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await SocialLinkService.update(req.params.id, req.body);
      return ResponseUtil.success(res, item, "Updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await SocialLinkService.delete(req.params.id);
      return ResponseUtil.success(res, null, "Deleted successfully");
    } catch (err) {
      next(err);
    }
  }
}

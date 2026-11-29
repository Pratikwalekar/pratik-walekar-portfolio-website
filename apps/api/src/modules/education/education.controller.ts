import { Request, Response, NextFunction } from "express";
import { EducationService } from "./education.service";
import { ResponseUtil } from "../../utils/api-response";
import { resolveTargetUserId } from "../../utils/tenant-scope";

export class EducationController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = await resolveTargetUserId(req);
      const items = await EducationService.getAll(userId);
      return ResponseUtil.success(res, items);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await EducationService.getById(req.params.id);
      return ResponseUtil.success(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await EducationService.create(req.body, req.user!.id);
      return ResponseUtil.created(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await EducationService.update(req.params.id, req.body, req.user!.id);
      return ResponseUtil.success(res, item, "Updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await EducationService.delete(req.params.id, req.user!.id);
      return ResponseUtil.success(res, null, "Deleted successfully");
    } catch (err) {
      next(err);
    }
  }
}

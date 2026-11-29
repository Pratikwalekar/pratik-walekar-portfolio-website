import { Request, Response, NextFunction } from "express";
import { SkillService } from "./skills.service";
import { ResponseUtil } from "../../utils/api-response";
import { resolveTargetUserId } from "../../utils/tenant-scope";

export class SkillController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = await resolveTargetUserId(req);
      const items = await SkillService.getAll(userId);
      return ResponseUtil.success(res, items);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await SkillService.getById(req.params.id);
      return ResponseUtil.success(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await SkillService.create(req.body, req.user!.id);
      return ResponseUtil.created(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await SkillService.update(req.params.id, req.body, req.user!.id);
      return ResponseUtil.success(res, item, "Updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await SkillService.delete(req.params.id, req.user!.id);
      return ResponseUtil.success(res, null, "Deleted successfully");
    } catch (err) {
      next(err);
    }
  }
}

import { Request, Response, NextFunction } from "express";
import { CertificationService } from "./certifications.service";
import { ResponseUtil } from "../../utils/api-response";

export class CertificationController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await CertificationService.getAll();
      return ResponseUtil.success(res, items);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await CertificationService.getById(req.params.id);
      return ResponseUtil.success(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await CertificationService.create(req.body);
      return ResponseUtil.created(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await CertificationService.update(req.params.id, req.body);
      return ResponseUtil.success(res, item, "Updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await CertificationService.delete(req.params.id);
      return ResponseUtil.success(res, null, "Deleted successfully");
    } catch (err) {
      next(err);
    }
  }
}

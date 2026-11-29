import { Request, Response, NextFunction } from "express";
import { TestimonialService } from "./testimonials.service";
import { ResponseUtil } from "../../utils/api-response";

export class TestimonialController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await TestimonialService.getAll();
      return ResponseUtil.success(res, items);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await TestimonialService.getById(req.params.id);
      return ResponseUtil.success(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await TestimonialService.create(req.body);
      return ResponseUtil.created(res, item);
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await TestimonialService.update(req.params.id, req.body);
      return ResponseUtil.success(res, item, "Updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await TestimonialService.delete(req.params.id);
      return ResponseUtil.success(res, null, "Deleted successfully");
    } catch (err) {
      next(err);
    }
  }
}

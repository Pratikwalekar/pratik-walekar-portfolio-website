import { Request, Response, NextFunction } from "express";
import { ProjectService } from "./projects.service";
import { ResponseUtil } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";
import { resolveTargetUserId } from "../../utils/tenant-scope";

export class ProjectController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const featured = req.query.featured === "true";
      const userId = await resolveTargetUserId(req);
      const projects = await ProjectService.getAll(featured, userId);
      return ResponseUtil.success(res, projects, "Projects retrieved successfully");
    } catch (err) {
      next(err);
    }
  }

  static async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = await resolveTargetUserId(req);
      const project = await ProjectService.getBySlug(req.params.slug, userId);
      if (!project) {
        throw new ApiError(HttpStatus.NOT_FOUND, `Project with slug '${req.params.slug}' not found`);
      }
      return ResponseUtil.success(res, project);
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.getById(req.params.id, req.user!.id);
      if (!project) {
        throw new ApiError(HttpStatus.NOT_FOUND, "Project not found");
      }
      return ResponseUtil.success(res, project);
    } catch (err) {
      next(err);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.create(req.body, req.user!.id);
      return ResponseUtil.created(res, project, "Project created successfully in CMS");
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.update(req.params.id, req.body, req.user!.id);
      return ResponseUtil.success(res, project, "Project updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await ProjectService.delete(req.params.id, req.user!.id);
      return ResponseUtil.success(res, { id: req.params.id }, "Project deleted successfully");
    } catch (err) {
      next(err);
    }
  }
}

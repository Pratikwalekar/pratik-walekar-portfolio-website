import { Request, Response, NextFunction } from "express";
import { ProjectService } from "./projects.service";
import { ResponseUtil } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";

export class ProjectController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const featured = req.query.featured === "true";
      const projects = await ProjectService.getAll(featured);
      return ResponseUtil.success(res, projects, "Projects retrieved successfully");
    } catch (err) {
      next(err);
    }
  }

  static async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.getBySlug(req.params.slug);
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
      const project = await ProjectService.getById(req.params.id);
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
      const project = await ProjectService.create(req.body);
      return ResponseUtil.created(res, project, "Project created successfully in CMS");
    } catch (err) {
      next(err);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.update(req.params.id, req.body);
      return ResponseUtil.success(res, project, "Project updated successfully");
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await ProjectService.delete(req.params.id);
      return ResponseUtil.success(res, { id: req.params.id }, "Project deleted successfully");
    } catch (err) {
      next(err);
    }
  }
}

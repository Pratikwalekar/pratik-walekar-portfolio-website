import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError } from "zod";
import { ApiError } from "../utils/api-error";
import { HttpStatus } from "../constants/http-status";
import { ErrorCode } from "../constants/error-codes";

export const validateRequest = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(new ApiError(HttpStatus.BAD_REQUEST, "Validation failed", ErrorCode.VALIDATION_ERROR, error.errors));
      }
      next(error);
    }
  };
};

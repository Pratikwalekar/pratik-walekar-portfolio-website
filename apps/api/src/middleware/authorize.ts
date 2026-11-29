import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/api-error";
import { HttpStatus } from "../constants/http-status";
import { ErrorCode } from "../constants/error-codes";

export const requireSuperAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== "SUPER_ADMIN") {
    return next(
      new ApiError(
        HttpStatus.FORBIDDEN,
        "Access denied: This operation requires the SUPER_ADMIN role.",
        ErrorCode.FORBIDDEN
      )
    );
  }
  next();
};

export const requireApprovedUser = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.status !== "APPROVED") {
    return next(
      new ApiError(
        HttpStatus.FORBIDDEN,
        "Access denied: Account must be approved by the Super Admin.",
        ErrorCode.FORBIDDEN
      )
    );
  }
  next();
};

export const authorize = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ApiError(HttpStatus.FORBIDDEN, "Access denied: insufficient permissions", ErrorCode.FORBIDDEN)
      );
    }
    next();
  };
};

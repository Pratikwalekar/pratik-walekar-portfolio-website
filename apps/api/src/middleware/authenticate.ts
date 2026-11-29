import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { authConfig } from "../config/auth.config";
import { ApiError } from "../utils/api-error";
import { HttpStatus } from "../constants/http-status";
import { ErrorCode } from "../constants/error-codes";
import { UserSession } from "@portfolio/types";

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError(HttpStatus.UNAUTHORIZED, "Access token missing. Please log in.", ErrorCode.UNAUTHORIZED));
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, authConfig.accessSecret) as UserSession;
    req.user = decoded;
    next();
  } catch (error) {
    return next(new ApiError(HttpStatus.UNAUTHORIZED, "Invalid or expired JWT token.", ErrorCode.UNAUTHORIZED));
  }
};

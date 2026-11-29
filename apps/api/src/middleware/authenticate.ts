import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "@portfolio/database";
import { authConfig } from "../config/auth.config";
import { ApiError } from "../utils/api-error";
import { HttpStatus } from "../constants/http-status";
import { ErrorCode } from "../constants/error-codes";
import { UserSession } from "@portfolio/types";

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(
      new ApiError(HttpStatus.UNAUTHORIZED, "Access token missing. Please log in.", ErrorCode.UNAUTHORIZED)
    );
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, authConfig.accessSecret) as UserSession;
    const dbUser = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, name: true, role: true, status: true, username: true }
    });

    if (!dbUser) {
      return next(new ApiError(HttpStatus.UNAUTHORIZED, "User account no longer exists.", ErrorCode.UNAUTHORIZED));
    }

    if (dbUser.status !== "APPROVED") {
      return next(
        new ApiError(
          HttpStatus.FORBIDDEN,
          dbUser.status === "PENDING"
            ? "Your account is pending Super Admin approval."
            : "Your account is suspended or rejected.",
          ErrorCode.FORBIDDEN
        )
      );
    }

    req.user = {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
      status: dbUser.status,
      username: dbUser.username
    };
    next();
  } catch {
    return next(new ApiError(HttpStatus.UNAUTHORIZED, "Invalid or expired JWT token.", ErrorCode.UNAUTHORIZED));
  }
};

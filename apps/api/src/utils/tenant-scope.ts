import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "@portfolio/database";
import { authConfig } from "../config/auth.config";
import { UserSession } from "@portfolio/types";
import { ApiError } from "./api-error";
import { HttpStatus } from "../constants/http-status";

export const optionalAuthenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, authConfig.accessSecret) as UserSession;
      req.user = decoded;
    } catch {
      // Ignore invalid optional token for public GET routes
    }
  }
  next();
};

export async function resolveTargetUserId(req: Request): Promise<string | undefined> {
  if (req.query.scope === "mine" && req.user?.id) {
    return req.user.id;
  }
  if (typeof req.query.userId === "string" && req.query.userId.trim()) {
    return req.query.userId.trim();
  }
  const superAdmin = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN" },
    select: { id: true }
  });
  return superAdmin?.id;
}

export function assertRecordOwnership(record: { userId?: string | null } | null, currentUserId: string) {
  if (!record) {
    throw new ApiError(HttpStatus.NOT_FOUND, "Record not found.");
  }
  if (record.userId && record.userId !== currentUserId) {
    throw new ApiError(HttpStatus.FORBIDDEN, "You do not have permission to access this resource.");
  }
}

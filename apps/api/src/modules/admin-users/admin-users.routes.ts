import { Router } from "express";
import { prisma } from "@portfolio/database";
import { authenticate } from "../../middleware/authenticate";
import { requireSuperAdmin } from "../../middleware/authorize";
import { ResponseUtil } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";

const router = Router();

router.get("/", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        role: true,
        status: true,
        createdAt: true,
        profile: {
          select: {
            headline: true,
            location: true
          }
        },
        _count: {
          select: {
            projects: true,
            skills: true,
            experiences: true,
            contactMessages: true
          }
        }
      }
    });
    return ResponseUtil.success(res, users);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["PENDING", "APPROVED", "REJECTED", "SUSPENDED"].includes(status)) {
      throw new ApiError(HttpStatus.BAD_REQUEST, "Invalid user status value.");
    }

    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) {
      throw new ApiError(HttpStatus.NOT_FOUND, "User not found.");
    }

    if (target.role === "SUPER_ADMIN" && status !== "APPROVED") {
      throw new ApiError(HttpStatus.BAD_REQUEST, "Cannot suspend or reject the Super Admin account.");
    }

    const updated = await prisma.user.update({
      where: { id: target.id },
      data: { status },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        role: true,
        status: true
      }
    });

    return ResponseUtil.success(res, updated, `User status updated to ${status}`);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) {
      throw new ApiError(HttpStatus.NOT_FOUND, "User not found.");
    }
    if (target.role === "SUPER_ADMIN") {
      throw new ApiError(HttpStatus.BAD_REQUEST, "Cannot delete the Super Admin account.");
    }

    await prisma.user.delete({ where: { id: target.id } });
    return ResponseUtil.success(res, null, "User deleted successfully");
  } catch (err) {
    next(err);
  }
});

export default router;

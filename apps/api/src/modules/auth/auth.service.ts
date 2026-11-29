import { prisma } from "@portfolio/database";
import jwt from "jsonwebtoken";
import { authConfig } from "../../config/auth.config";
import { comparePassword, hashPassword } from "../../utils/hash";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";
import { ErrorCode } from "../../constants/error-codes";
import { LoginInput, RegisterInput } from "@portfolio/validations";

function slugifyHandle(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 28);
}

export class AuthService {
  static async register(input: RegisterInput) {
    const existingEmail = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
    if (existingEmail) {
      throw new ApiError(HttpStatus.CONFLICT, "An account with this email already exists.");
    }

    let handle = input.username?.trim() ? slugifyHandle(input.username) : slugifyHandle(input.name);
    if (!handle || handle.length < 3) {
      handle = `user-${Date.now().toString().slice(-6)}`;
    }

    const existingHandle = await prisma.user.findUnique({ where: { username: handle } });
    if (existingHandle) {
      if (input.username?.trim()) {
        throw new ApiError(HttpStatus.CONFLICT, "That portfolio handle is already taken.");
      }
      handle = `${handle}-${Date.now().toString().slice(-4)}`;
    }

    const hashedPassword = await hashPassword(input.password);

    const user = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email: input.email.toLowerCase().trim(),
        username: handle,
        password: hashedPassword,
        role: "USER",
        status: "PENDING",
        profile: {
          create: {
            headline: "Software Engineer",
            bio: `Hi, I am ${input.name.trim()}. Welcome to my portfolio.`
          }
        }
      },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        role: true,
        status: true,
        createdAt: true
      }
    });

    return {
      user,
      message: "Account created! Your account is pending Super Admin approval."
    };
  }

  static async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase().trim() } });
    if (!user) {
      throw new ApiError(HttpStatus.UNAUTHORIZED, "Invalid email or password", ErrorCode.UNAUTHORIZED);
    }

    const isValid = await comparePassword(input.password, user.password);
    if (!isValid) {
      throw new ApiError(HttpStatus.UNAUTHORIZED, "Invalid email or password", ErrorCode.UNAUTHORIZED);
    }

    if (user.status === "PENDING") {
      throw new ApiError(
        HttpStatus.FORBIDDEN,
        "Your account is pending Super Admin approval. Please wait until an admin approves your account.",
        ErrorCode.FORBIDDEN
      );
    }

    if (user.status === "REJECTED" || user.status === "SUSPENDED") {
      throw new ApiError(
        HttpStatus.FORBIDDEN,
        `Your account status is ${user.status}. Please contact the Super Admin.`,
        ErrorCode.FORBIDDEN
      );
    }

    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      username: user.username
    };

    const accessToken = jwt.sign(payload, authConfig.accessSecret, {
      expiresIn: authConfig.accessExpiresIn as any
    });
    const refreshToken = jwt.sign(payload, authConfig.refreshSecret, {
      expiresIn: authConfig.refreshExpiresIn as any
    });

    return { user: payload, tokens: { accessToken, refreshToken } };
  }
}

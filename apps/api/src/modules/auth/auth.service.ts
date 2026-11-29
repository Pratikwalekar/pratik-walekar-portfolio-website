import { prisma } from "@portfolio/database";
import jwt from "jsonwebtoken";
import { authConfig } from "../../config/auth.config";
import { comparePassword, hashPassword } from "../../utils/hash";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";
import { ErrorCode } from "../../constants/error-codes";
import { LoginInput } from "@portfolio/validations";

export class AuthService {
  static async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
      throw new ApiError(HttpStatus.UNAUTHORIZED, "Invalid email or password", ErrorCode.UNAUTHORIZED);
    }

    const isValid = await comparePassword(input.password, user.password);
    if (!isValid) {
      throw new ApiError(HttpStatus.UNAUTHORIZED, "Invalid email or password", ErrorCode.UNAUTHORIZED);
    }

    const payload = { id: user.id, email: user.email, name: user.name, role: user.role };
    const accessToken = jwt.sign(payload, authConfig.accessSecret, { expiresIn: authConfig.accessExpiresIn as any });
    const refreshToken = jwt.sign(payload, authConfig.refreshSecret, { expiresIn: authConfig.refreshExpiresIn as any });

    return { user: payload, tokens: { accessToken, refreshToken } };
  }
}

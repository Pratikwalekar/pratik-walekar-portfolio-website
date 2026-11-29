import { prisma } from "@portfolio/database";
import { authConfig } from "../config/auth.config";
import { hashPassword } from "./hash";
import { logger } from "./logger";

export async function initDatabase() {
  try {
    await prisma.$connect();
    logger.info("[Database]: Connected to MySQL database via Prisma.");

    // Check if any SUPER_ADMIN exists
    const count = await prisma.user.count({
      where: { role: "SUPER_ADMIN" }
    });

    if (count === 0) {
      logger.info("[Auto-Seed]: No SUPER_ADMIN found in database. Initializing default SUPER_ADMIN...");
      const hashedPassword = await hashPassword(authConfig.defaultSuperAdmin.password);
      
      const admin = await prisma.user.create({
        data: {
          email: authConfig.defaultSuperAdmin.email,
          password: hashedPassword,
          name: authConfig.defaultSuperAdmin.name,
          role: "SUPER_ADMIN"
        }
      });

      logger.info(`[Auto-Seed]: Created default SUPER_ADMIN successfully.`);
      logger.info(`[Auto-Seed]: Email: ${admin.email}`);
      logger.info(`[Auto-Seed]: Password: ${authConfig.defaultSuperAdmin.password}`);
    } else {
      logger.info(`[Database]: SUPER_ADMIN account already verified.`);
    }
  } catch (error: any) {
    logger.warn(`[Database]: Connection note: ${error?.message || error}`);
  }
}

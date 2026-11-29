import dotenv from "dotenv";
dotenv.config();

export const authConfig = {
  accessSecret: process.env.JWT_ACCESS_SECRET || "default_super_admin_jwt_secret_key_32_chars_min",
  refreshSecret: process.env.JWT_REFRESH_SECRET || "default_super_admin_jwt_refresh_key_32_chars_min",
  accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "7d",
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
  defaultSuperAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL || "superadmin@portfolio.com",
    password: process.env.SUPER_ADMIN_PASSWORD || "Admin@123456",
    name: process.env.SUPER_ADMIN_NAME || "Super Administrator"
  }
};

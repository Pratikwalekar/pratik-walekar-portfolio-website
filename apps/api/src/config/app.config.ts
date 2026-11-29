import dotenv from "dotenv";
dotenv.config();

export const appConfig = {
  port: parseInt(process.env.PORT || "5000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  apiPrefix: process.env.API_PREFIX || "/api/v1",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  isProduction: process.env.NODE_ENV === "production"
};

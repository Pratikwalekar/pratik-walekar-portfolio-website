import { app } from "./app";
import { appConfig } from "./config/app.config";
import { logger } from "./utils/logger";
import { initDatabase } from "./utils/init-db";
import { prisma } from "@portfolio/database";

const server = app.listen(appConfig.port, async () => {
  logger.info(`[Server]: REST API active on http://localhost:${appConfig.port}${appConfig.apiPrefix}`);
  await initDatabase();
});

process.on("SIGTERM", async () => {
  logger.info("SIGTERM signal received. Gracefully closing HTTP server and database...");
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});

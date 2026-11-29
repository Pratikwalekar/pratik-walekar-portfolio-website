import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { appConfig } from "./config/app.config";
import apiRouter from "./routes";
import { UPLOADS_ROOT } from "./modules/media/media.routes";
import { errorHandler } from "./middleware/error-handler";
import { apiLimiter } from "./middleware/rate-limiter";

export const app = express();


app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);
app.use(cors({ origin: appConfig.corsOrigin, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/uploads", express.static(UPLOADS_ROOT));
app.use(apiLimiter);

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use(appConfig.apiPrefix, apiRouter);
app.use(errorHandler);

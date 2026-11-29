import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/api-error";
import { ResponseUtil } from "../utils/api-response";
import { logger } from "../utils/logger";
import { HttpStatus } from "../constants/http-status";

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(err.message, { stack: err.stack, path: req.path });

  if (err instanceof ApiError) {
    return ResponseUtil.error(res, err.message, err.statusCode, err.code, err.details);
  }

  return ResponseUtil.error(
    res,
    "An unexpected internal error occurred",
    HttpStatus.INTERNAL_SERVER_ERROR,
    "ERR_INTERNAL"
  );
};

import { Response } from "express";
import { HttpStatus } from "../constants/http-status";

export class ResponseUtil {
  static success<T>(res: Response, data: T, message = "Success", statusCode: number = HttpStatus.OK, meta?: any) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      meta,
      error: null
    });
  }

  static created<T>(res: Response, data: T, message = "Resource created") {
    return this.success(res, data, message, HttpStatus.CREATED);
  }

  static error(res: Response, message: string, statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR, code = "ERR_INTERNAL", details: any = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      data: null,
      error: { code, details }
    });
  }
}

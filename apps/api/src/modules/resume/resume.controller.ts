import { Request, Response, NextFunction } from "express";
import { ResumeService } from "./resume.service";
import { ResponseUtil } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";

export class ResumeController {
  static async parse(req: Request, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      const rawText = req.body.text;

      if (!file && (!rawText || rawText.trim() === "")) {
        throw new ApiError(
          HttpStatus.BAD_REQUEST,
          "Please upload a resume file (PDF/Text) or provide raw resume text."
        );
      }

      const extractedData = await ResumeService.extractWithGemini(
        file?.buffer,
        file?.mimetype,
        rawText
      );

      return ResponseUtil.success(
        res,
        extractedData,
        "Resume analyzed and structured successfully via Gemini AI."
      );
    } catch (err) {
      next(err);
    }
  }

  static async apply(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      if (!data || Object.keys(data).length === 0) {
        throw new ApiError(HttpStatus.BAD_REQUEST, "Extracted resume payload is empty.");
      }

      const summary = await ResumeService.applyToDatabase(data, req.user!.id);
      return ResponseUtil.success(
        res,
        summary,
        "Resume data successfully populated into portfolio database."
      );
    } catch (err) {
      next(err);
    }
  }

  static async getInfo(req: Request, res: Response) {
    return ResponseUtil.success(res, {
      configured: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your-gemini-api-key-here",
      model: "gemini-2.5-flash",
      supportedFormats: ["PDF", "TXT", "Raw Text"]
    });
  }
}

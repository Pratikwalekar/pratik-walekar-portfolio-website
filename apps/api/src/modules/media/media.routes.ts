import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticate } from "../../middleware/authenticate";
import { requireApprovedUser } from "../../middleware/authorize";
import { ResponseUtil } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { HttpStatus } from "../../constants/http-status";

export const UPLOADS_ROOT = path.resolve(__dirname, "../../../../uploads");
const IMAGES_DIR = path.join(UPLOADS_ROOT, "images");
const VIDEOS_DIR = path.join(UPLOADS_ROOT, "videos");

function ensureUploadDirs() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });
}

ensureUploadDirs();

const IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif"
]);

const VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime"
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureUploadDirs();
    const isVideo = VIDEO_MIMES.has(file.mimetype) || file.mimetype.startsWith("video/");
    cb(null, isVideo ? VIDEOS_DIR : IMAGES_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")
      .slice(0, 48);
    cb(null, `${Date.now()}-${base || "media"}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB for images & videos
  fileFilter: (req, file, cb) => {
    if (IMAGE_MIMES.has(file.mimetype) || VIDEO_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new ApiError(
          HttpStatus.BAD_REQUEST,
          "Unsupported file type. Upload PNG, JPG, WEBP, GIF, SVG, AVIF images or MP4, WEBM, OGG, MOV videos."
        )
      );
    }
  }
});

const router = Router();

router.get("/", authenticate, requireApprovedUser, async (req, res, next) => {
  try {
    ensureUploadDirs();
    const readDirItems = (dir: string, folder: "images" | "videos", mediaType: "image" | "video") => {
      if (!fs.existsSync(dir)) return [];
      return fs
        .readdirSync(dir)
        .filter((name) => !name.startsWith("."))
        .map((filename) => {
          const fullPath = path.join(dir, filename);
          const stat = fs.statSync(fullPath);
          return {
            filename,
            folder,
            mediaType,
            size: stat.size,
            url: `/uploads/${folder}/${filename}`,
            createdAt: stat.birthtime.toISOString()
          };
        });
    };

    const all = [
      ...readDirItems(IMAGES_DIR, "images", "image"),
      ...readDirItems(VIDEOS_DIR, "videos", "video")
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return ResponseUtil.success(res, all);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/upload",
  authenticate,
  requireApprovedUser,
  (req: Request, res: Response, next: NextFunction) => {
    upload.single("file")(req, res, (err: any) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          return next(new ApiError(HttpStatus.BAD_REQUEST, err.message));
        }
        return next(err);
      }
      next();
    });
  },
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new ApiError(HttpStatus.BAD_REQUEST, "No file uploaded. Send form-data field 'file'.");
      }

      const isVideo = VIDEO_MIMES.has(req.file.mimetype) || req.file.mimetype.startsWith("video/");
      const folder = isVideo ? "videos" : "images";
      const mediaType = isVideo ? "video" : "image";

      return ResponseUtil.created(
        res,
        {
          filename: req.file.filename,
          folder,
          mediaType,
          mimeType: req.file.mimetype,
          size: req.file.size,
          url: `/uploads/${folder}/${req.file.filename}`,
          localPath: req.file.path
        },
        "Media uploaded to local folder successfully"
      );
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/:folder/:filename", authenticate, requireApprovedUser, async (req, res, next) => {
  try {
    const { folder, filename } = req.params;
    if (folder !== "images" && folder !== "videos") {
      throw new ApiError(HttpStatus.BAD_REQUEST, "Invalid media folder.");
    }
    const safeName = path.basename(filename);
    if (!safeName || safeName !== filename) {
      throw new ApiError(HttpStatus.BAD_REQUEST, "Invalid filename.");
    }
    const targetDir = folder === "videos" ? VIDEOS_DIR : IMAGES_DIR;
    const targetPath = path.join(targetDir, safeName);
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    return ResponseUtil.success(res, null, "Media deleted from local folder");
  } catch (err) {
    next(err);
  }
});

export default router;

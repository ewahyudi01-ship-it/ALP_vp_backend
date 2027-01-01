import { Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
};

const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 },
  storage: multer.diskStorage({
    destination: "uploads",
    filename: (_req, file, cb) => {
      const extension = allowedTypes[file.mimetype];
      cb(null, `course_${Date.now()}${extension}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    if (allowedTypes[file.mimetype]) cb(null, true);
    else cb(new Error("Jenis file tidak didukung"));
  },
});

export function uploadCourseGambar(req: Request, res: Response, next: NextFunction): void {
  upload.single("gambar")(req, res, (error) => {
    if (error) {
      res.status(400).json({
        message: "Gambar harus JPG, PNG, WEBP, atau HEIC, maksimal 10 MB",
      });
      return;
    }
    next();
  });
}

import { Response, NextFunction } from "express";
import multer from "multer";
import { AuthRequest } from "./authMiddleware";

// jenis gambar yang boleh dikirim, dan akhiran nama filenya
const jenisFoto: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
};

const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 }, // maksimal 10 MB
  storage: multer.diskStorage({
    destination: "uploads",
    filename: (req: AuthRequest, file, cb) => {
      // contoh hasil: foto_3_1766000000000.jpg
      cb(null, `foto_${req.user?.id}_${Date.now()}${jenisFoto[file.mimetype]}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    if (jenisFoto[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Jenis file tidak didukung"));
    }
  },
});

// simpan foto ke folder uploads, baru lanjut ke controller
export function uploadFoto(req: AuthRequest, res: Response, next: NextFunction): void {
  upload.single("foto")(req, res, (error) => {
    if (error) {
      res.status(400).json({ message: "Foto harus JPG, PNG, WEBP, atau HEIC, maksimal 10 MB" });
      return;
    }
    next();
  });
}

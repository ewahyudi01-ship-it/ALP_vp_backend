import express from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { uploadFoto } from "../middleware/uploadMiddleware";
import * as userController from "../controllers/userController";

const router = express.Router();

// alamat lengkapnya jadi /users/... (lihat app.use di index.ts)
router.get("/me", authMiddleware, userController.getMyProfile);
router.put("/me", authMiddleware, userController.updateMyProfile);
router.post("/me/foto", authMiddleware, uploadFoto, userController.updateMyFoto);

export default router;

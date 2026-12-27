import express from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import * as enrollmentController from "../controllers/enrollmentController";

const router = express.Router();

// semua alamat di file ini butuh login
router.use(authMiddleware);

router.get("/", enrollmentController.getMyCourses);
router.get("/:courseId", enrollmentController.getStatusIkuti);
router.post("/", enrollmentController.ikutiCourse);
router.delete("/:courseId", enrollmentController.berhentiIkuti);

export default router;

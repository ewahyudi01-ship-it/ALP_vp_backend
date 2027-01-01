import express from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import * as courseController from "../controllers/courseController";
import { uploadCourseGambar } from "../middleware/courseUploadMiddleware";

const router = express.Router();

router.get("/", courseController.getAllCourses);
router.post("/", uploadCourseGambar, courseController.createCourse);

router.put("/:id", authMiddleware, uploadCourseGambar, courseController.updateCourse);
router.delete("/:id", authMiddleware, courseController.deleteCourse);

export default router;

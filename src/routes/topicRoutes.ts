import express from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { uploadCourseGambar } from "../middleware/courseUploadMiddleware";
import * as topicController from "../controllers/topicController";

const router = express.Router();

// GET /topics/course/:courseId
router.get("/course/:courseId", topicController.getTopicsByCourse);

// POST /topics
router.post("/", authMiddleware, uploadCourseGambar, topicController.createTopic);

router.put("/:id", authMiddleware, uploadCourseGambar, topicController.updateTopic);
router.delete("/:id", authMiddleware, topicController.deleteTopic);

export default router;

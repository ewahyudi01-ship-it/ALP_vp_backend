import express from "express";
import * as topicController from "../controllers/topicController";

const router = express.Router();

// GET /topics/course/:courseId
router.get("/course/:courseId", topicController.getTopicsByCourse);

// POST /topics
router.post("/", topicController.createTopic);

export default router;

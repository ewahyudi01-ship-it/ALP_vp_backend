import express from "express";
import * as courseController from "../controllers/courseController";

const router = express.Router();

// alamat lengkapnya jadi /courses (lihat app.use di index.ts)
router.get("/", courseController.getAllCourses);
router.post("/", courseController.createCourse);

export default router;
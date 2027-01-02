import express from "express";
import * as feedbackController from "../controllers/feedbackController";

const router = express.Router();

// Mahasiswa kirim feedback baru
router.post("/", feedbackController.createFeedback);

// Dosen membalas feedback (mengisi kolom 'balasan' pada id tertentu)
router.patch("/:id/reply", feedbackController.replyFeedback);

// Ambil semua feedback di satu topik tertentu
router.get("/topik/:topikId", feedbackController.getFeedbacksByTopik);

// delete
router.delete("/:id", feedbackController.deleteFeedback);

export default router;
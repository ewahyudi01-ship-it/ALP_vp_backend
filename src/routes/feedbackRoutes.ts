import express from "express";
import * as feedbackController from "../controllers/feedbackController";

const router = express.Router();

// Mahasiswa kirim feedback baru
router.post("/", feedbackController.createFeedback);

// Dosen membalas feedback (mengisi kolom 'balasan' pada id tertentu)
router.patch("/:id/reply", feedbackController.replyFeedback);

// Ambil semua feedback di satu topik tertentu
router.get("/topik/:topikId", feedbackController.getFeedbacksByTopik);

// Inbox gabungan (untuk mahasiswa & dosen di halaman Profile)
router.get("/inbox/:userId", feedbackController.getInbox);

export default router;
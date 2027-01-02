import { Request, Response } from "express";
import prisma from "../prisma";

// 1. Mahasiswa membuat feedback baru (kolom 'balasan' otomatis null)
export const createFeedback = async (req: Request, res: Response) => {
  try {
    const { userId, topikId, isiPesan } = req.body;

    const feedback = await prisma.feedback.create({
      data: {
        userId: Number(userId),
        topikId: Number(topikId),
        isiPesan: isiPesan,
      },
    });

    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengirim feedback", error });
  }
};

// 2. Dosen membalas feedback (UPDATE kolom 'balasan' berdasarkan id feedback)
export const replyFeedback = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { balasan } = req.body;

    const updated = await prisma.feedback.update({
      where: { id: Number(id) },
      data: {
        balasan: balasan,
      },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Gagal membalas feedback", error });
  }
};

// 3. Ambil daftar feedback di suatu topik
export const getFeedbacksByTopik = async (req: Request, res: Response) => {
  try {
    const { topikId } = req.params;

    const feedbacks = await prisma.feedback.findMany({
      where: { topikId: Number(topikId) },
      include: {
        user: { select: { id: true, nama: true, role: true } },
        topik: {
          select: {
            course: { select: { pembuatId: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil feedback", error });
  }
};

// 4. delete 
export const deleteFeedback = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.feedback.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Feedback dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Gagal menghapus feedback", error });
  }
};
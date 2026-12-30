import { Response } from "express";
import prisma from "../prisma";
import { AuthRequest } from "../middleware/authMiddleware";

// GET /enrollments -> course yang diikuti user yang login (halaman My Progress)
export async function getMyCourses(req: AuthRequest, res: Response): Promise<void> {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: Number(req.user?.id) },
      orderBy: { createdAt: "desc" },
      include: {
        course: { include: { pembuat: { select: { id: true, nama: true } } } },
      },
    });

    // yang dibutuhkan Android cuma course-nya
    res.json(enrollments.map((enrollment) => enrollment.course));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil course yang diikuti" });
  }
}

// GET /enrollments/:courseId -> untuk menentukan tulisan di tombol Ikuti
export async function getStatusIkuti(req: AuthRequest, res: Response): Promise<Response | void> {
  try {
    const userId = Number(req.user?.id);
    const courseId = Number(req.params.courseId);

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return res.status(404).json({ message: "Course tidak ditemukan" });
    }

    const enrollment = await prisma.enrollment.findFirst({ where: { userId, courseId } });

    res.json({ diikuti: enrollment !== null, pemilik: course.pembuatId === userId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil status course" });
  }
}

// POST /enrollments -> ikuti course
export async function ikutiCourse(req: AuthRequest, res: Response): Promise<Response | void> {
  try {
    const userId = Number(req.user?.id);
    const { courseId } = req.body as { courseId?: number };

    if (!courseId) {
      return res.status(400).json({ message: "courseId wajib diisi" });
    }

    const course = await prisma.course.findUnique({ where: { id: Number(courseId) } });
    if (!course) {
      return res.status(404).json({ message: "Course tidak ditemukan" });
    }
    if (course.pembuatId === userId) {
      return res.status(400).json({ message: "Ini course buatanmu sendiri" });
    }

    // skipDuplicates: kalau sudah diikuti, tidak dibuat dua kali
    await prisma.enrollment.createMany({
      data: [{ userId, courseId: course.id }],
      skipDuplicates: true,
    });

    res.status(201).json({ diikuti: true, pemilik: false });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengikuti course" });
  }
}

// DELETE /enrollments/:courseId -> berhenti mengikuti course
export async function berhentiIkuti(req: AuthRequest, res: Response): Promise<void> {
  try {
    await prisma.enrollment.deleteMany({
      where: { userId: Number(req.user?.id), courseId: Number(req.params.courseId) },
    });

    res.json({ diikuti: false, pemilik: false });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal berhenti mengikuti course" });
  }
}

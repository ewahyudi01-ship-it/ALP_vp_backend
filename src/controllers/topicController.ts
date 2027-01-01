import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import prisma from "../prisma";

// GET /topics/course/:courseId
export async function getTopicsByCourse(req: AuthRequest, res: Response): Promise<void> {
  try {
    const courseId = Number(req.params.courseId);
    if (!Number.isInteger(courseId)) {
      res.status(400).json({ message: "courseId tidak valid" });
      return;
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });
    if (!course) {
      res.status(404).json({ message: "Course tidak ditemukan" });
      return;
    }

    const topics = await prisma.topik.findMany({
      where: { courseId },
      orderBy: { urutan: "asc" },
      include: { pages: true },
    });
    res.json(topics);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data topic" });
  }
}

// POST /topics
export async function createTopic(req: AuthRequest, res: Response): Promise<Response | void> {
  try {
    const { judul, deskripsi, courseId, urutan } = req.body as {
      judul?: string;
      deskripsi?: string;
      courseId?: number | string;
      urutan?: number | string;
    };

    if (!judul || !deskripsi || courseId === undefined) {
      return res.status(400).json({
        message: "Judul, deskripsi, dan courseId wajib diisi",
      });
    }

    const parsedCourseId = Number(courseId);
    if (!Number.isInteger(parsedCourseId)) {
      return res.status(400).json({ message: "courseId tidak valid" });
    }

    const course = await prisma.course.findUnique({
      where: { id: parsedCourseId },
      select: { id: true, pembuatId: true },
    });
    if (!course) {
      return res.status(404).json({ message: "Course tidak ditemukan" });
    }
    if (course.pembuatId !== Number(req.user?.id)) {
      return res.status(403).json({ message: "Kamu bukan pemilik Course ini" });
    }

    const topic = await prisma.topik.create({
      data: {
        judul,
        deskripsi,
        gambar: req.file ? `uploads/${req.file.filename}` : null,
        urutan: urutan !== undefined ? Number(urutan) : 1,
        courseId: parsedCourseId,
      },
    });

    res.status(201).json(topic);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal membuat topic" });
  }
}

async function findOwnedTopic(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const topic = Number.isInteger(id)
    ? await prisma.topik.findUnique({
        where: { id },
        include: { course: { select: { pembuatId: true } } },
      })
    : null;

  if (!topic) {
    res.status(404).json({ message: "Topic tidak ditemukan" });
    return null;
  }
  if (topic.course.pembuatId !== Number(req.user?.id)) {
    res.status(403).json({ message: "Kamu bukan pemilik Course ini" });
    return null;
  }
  return topic;
}

// PUT /topics/:id
export async function updateTopic(req: AuthRequest, res: Response): Promise<void> {
  try {
    const topic = await findOwnedTopic(req, res);
    if (!topic) return;

    const { judul, deskripsi, urutan, courseId } = req.body ?? {};
    if (!judul || !deskripsi) {
      res.status(400).json({ message: "Judul dan deskripsi wajib diisi" });
      return;
    }

    let parsedCourseId = topic.courseId;
    if (courseId !== undefined) {
      parsedCourseId = Number(courseId);
      if (!Number.isInteger(parsedCourseId)) {
        res.status(400).json({ message: "courseId tidak valid" });
        return;
      }

      const course = await prisma.course.findUnique({
        where: { id: parsedCourseId },
        select: { pembuatId: true },
      });
      if (!course) {
        res.status(404).json({ message: "Course tidak ditemukan" });
        return;
      }
      if (course.pembuatId !== Number(req.user?.id)) {
        res.status(403).json({ message: "Kamu bukan pemilik Course ini" });
        return;
      }
    }

    const updated = await prisma.topik.update({
      where: { id: topic.id },
      data: {
        judul,
        deskripsi,
        urutan: urutan !== undefined ? Number(urutan) : topic.urutan,
        courseId: parsedCourseId,
        ...(req.file && { gambar: `uploads/${req.file.filename}` }),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengubah topic" });
  }
}

// DELETE /topics/:id
export async function deleteTopic(req: AuthRequest, res: Response): Promise<void> {
  try {
    const topic = await findOwnedTopic(req, res);
    if (!topic) return;

    await prisma.topik.delete({ where: { id: topic.id } });
    res.json({ message: "Topic berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus topic" });
  }
}

import { Request, Response } from "express";
import prisma from "../prisma";

// GET /courses -> daftar semua course untuk Menu Utama
// GET /courses?search=art -> cari course berdasarkan judul (halaman Search)
export async function getAllCourses(req: Request, res: Response): Promise<void> {
  try {
    const search = String(req.query.search ?? "").trim();

    const courses = await prisma.course.findMany({
      where: { judul: { contains: search, mode: "insensitive" } },
      orderBy: { createdAt: "desc" },
      include: {
        pembuat: { select: { id: true, nama: true } }, // password jangan ikut dikirim
      },
    });
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data course" });
  }
}

export async function createCourse(req: Request, res: Response): Promise<Response | void> {
  try {
    const { judul, deskripsi, gambar, pembuatId } = req.body as {
      judul?: string;
      deskripsi?: string;
      gambar?: string | null;
      pembuatId?: number | string;
    };

    if (!judul || !deskripsi || !pembuatId) {
      return res.status(400).json({
        message: "Judul, deskripsi, dan pembuatId wajib diisi",
      });
    }

    const course = await prisma.course.create({
      data: {
        judul,
        deskripsi,
        gambar: gambar || null,
        pembuatId: Number(pembuatId),
      },
      include: {
        pembuat: { select: { id: true, nama: true } },
      },
    });

    res.status(201).json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal membuat course",
    });
  }
}

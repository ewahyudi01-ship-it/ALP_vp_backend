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
    const { judul, deskripsi, pembuatId } = req.body as {
      judul?: string;
      deskripsi?: string;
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
        gambar: req.file ? `uploads/${req.file.filename}` : null,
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

// Ambil Course dan pastikan user yang login adalah pemilik course-nya.
// Kalau tidak boleh, response langsung dikirim dan hasilnya null.
async function findOwnedCourse(req: Request, res: Response) {
  const id = Number(req.params.id);
  const data = Number.isInteger(id)
    ? await prisma.course.findUnique({ where: { id } })
    : null;

  if (!data) {
    res.status(404).json({ message: "Course tidak ditemukan" });
    return null;
  }
  if (data.pembuatId !== Number((req as any).user?.id)) {
    res.status(403).json({ message: "Kamu bukan pemilik Course ini" });
    return null;
  }
  return data;
}

// PUT /courses/:id
export async function updateCourse(req: Request, res: Response) {
  try {
    const data = await findOwnedCourse(req, res);
    if (!data) return;

    const { judul, deskripsi } = req.body ?? {};
    if (!judul || !deskripsi) {
      res.status(400).json({ message: "Judul dan deskripsi wajib diisi" });
      return;
    }

    const updated = await prisma.course.update({
      where: { id: data.id },
      data: {
        judul,
        deskripsi,
        // gambar lama tetap dipakai kalau tidak ada file baru
        ...(req.file && { gambar: `uploads/${req.file.filename}` }),
      }, include: { pembuat: { select: { id: true, nama: true } } },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengubah Course" });
  }
}

// DELETE /courses/:id
export async function deleteCourse(req: Request, res: Response) {
  try {
    const data = await findOwnedCourse(req, res);
    if (!data) return;

    await prisma.course.delete({ where: { id: data.id } });
    res.json({ message: "Course berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menghapus Course" });
  }
}

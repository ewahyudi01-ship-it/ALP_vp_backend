
import { Request, Response } from "express";
import prisma from "../prisma";

// Mengecek apakah user adalah pemilik Course
async function checkOwner(topikId: number, userId: number) {
    const topik = await prisma.topik.findUnique({
        where: {
            id: topikId
        },
        include: {
            course: true
        }
    });

    if (!topik) return false;

    return topik.course.pembuatId === userId;
}

// GET semua Page berdasarkan Topic
export const getPagesByTopic = async (req: Request, res: Response) => {
  try {
    const topikId = Number(req.params.topikId);

    if (isNaN(topikId)) {
      return res.status(400).json({ message: "Topik ID tidak valid" });
    }

    const topik = await prisma.topik.findUnique({
      where: { id: topikId },
      include: {
        course: true
      }
    });

    if (!topik) {
      return res.status(404).json({ message: "Topik tidak ditemukan" });
    }

    const pages = await prisma.page.findMany({
      where: { topikId },
      orderBy: { urutan: "asc" }
    });

    const userId = Number((req as any).user?.id);

    const isOwner =
      userId > 0 && topik.course.pembuatId === userId;

    return res.json({
      pages,
      isOwner
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Gagal mengambil Page"
    });
  }
};

// GET detail Page
export const getPageById = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        const page = await prisma.page.findUnique({
            where: { id }
        });

        if (!page) {
            return res.status(404).json({
                message: "Page tidak ditemukan"
            });
        }

        return res.json(page);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Gagal mengambil Page"
        });
    }
};

// CREATE Page
export const createPage = async (req: Request, res: Response) => {
    try {
        const { judul, isi, urutan, topikId } = req.body ?? {};

        if (!judul || !isi || !topikId) {
            return res.status(400).json({
                message: "Judul, isi, dan topikId wajib diisi"
            });
        }

        const userId = Number((req as any).user?.id);

        if (!userId) {
            return res.status(401).json({
                message: "Silakan login terlebih dahulu"
            });
        }

        const isOwner = await checkOwner(Number(topikId), userId);

        if (!isOwner) {
            return res.status(403).json({
                message: "Kamu bukan pemilik Course ini"
            });
        }

        const page = await prisma.page.create({
            data: {
                judul,
                isi,
                gambar: req.file ? `uploads/${req.file.filename}` : null,
                urutan: urutan ? Number(urutan) : 1,
                topikId: Number(topikId)
            }
        });

        return res.status(201).json(page);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Gagal membuat Page"
        });
    }
};

// UPDATE Page
export const updatePage = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        const existingPage = await prisma.page.findUnique({
            where: { id }
        });

        if (!existingPage) {
            return res.status(404).json({
                message: "Page tidak ditemukan"
            });
        }

        const userId = Number((req as any).user?.id);

        if (!userId) {
            return res.status(401).json({
                message: "Silakan login terlebih dahulu"
            });
        }

        const isOwner = await checkOwner(existingPage.topikId, userId);

        if (!isOwner) {
            return res.status(403).json({
                message: "Kamu bukan pemilik Course ini"
            });
        }

        const { judul, isi, urutan } = req.body ?? {};

        const updatedPage = await prisma.page.update({
            where: { id },
            data: {
                ...(judul !== undefined && { judul }),
                ...(isi !== undefined && { isi }),
                // gambar lama tetap dipakai kalau tidak ada file baru
                ...(req.file && { gambar: `uploads/${req.file.filename}` }),
                ...(urutan !== undefined && { urutan: Number(urutan) })
            }
        });

        return res.json(updatedPage);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Gagal mengubah Page"
        });
    }
};

// DELETE Page
export const deletePage = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        const page = await prisma.page.findUnique({
            where: { id }
        });

        if (!page) {
            return res.status(404).json({
                message: "Page tidak ditemukan"
            });
        }

        const userId = Number((req as any).user?.id);

        if (!userId) {
            return res.status(401).json({
                message: "Silakan login terlebih dahulu"
            });
        }

        const isOwner = await checkOwner(page.topikId, userId);

        if (!isOwner) {
            return res.status(403).json({
                message: "Kamu bukan pemilik Course ini"
            });
        }

        await prisma.page.delete({
            where: { id }
        });

        return res.json({
            message: "Page berhasil dihapus"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Gagal menghapus Page"
        });
    }
};

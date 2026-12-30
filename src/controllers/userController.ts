import { Response } from "express";
import { Prisma } from "@prisma/client";
import prisma from "../prisma";
import { AuthRequest } from "../middleware/authMiddleware";

// data user yang boleh dikirim ke Android (password jangan ikut dikirim)
const dataProfil: Prisma.UserSelect = {
  id: true,
  nama: true,
  email: true,
  role: true,
  foto: true,
  bio: true,
  courses: {
    orderBy: { createdAt: "desc" },
    include: { pembuat: { select: { id: true, nama: true } } },
  },
};

// GET /users/me -> profil user yang sedang login (halaman My Profile)
export async function getMyProfile(req: AuthRequest, res: Response): Promise<Response | void> {
  try {
    const userId = Number(req.user?.id);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: dataProfil,
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil profil" });
  }
}

// PUT /users/me -> simpan nama dan bio (halaman Edit Profile)
export async function updateMyProfile(req: AuthRequest, res: Response): Promise<Response | void> {
  try {
    const userId = Number(req.user?.id);
    const { nama, bio } = req.body as { nama?: string; bio?: string };

    if (!nama || !nama.trim()) {
      return res.status(400).json({ message: "Nama wajib diisi" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { nama: nama.trim(), bio: bio?.trim() || null },
      select: dataProfil,
    });

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menyimpan profil" });
  }
}

// POST /users/me/foto -> ganti foto profil. Filenya sudah disimpan oleh uploadMiddleware
export async function updateMyFoto(req: AuthRequest, res: Response): Promise<Response | void> {
  try {
    const userId = Number(req.user?.id);

    if (!req.file) {
      return res.status(400).json({ message: "Foto wajib dikirim" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { foto: `uploads/${req.file.filename}` },
      select: dataProfil,
    });

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menyimpan foto" });
  }
}

import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prisma";

// REGISTER
export async function register(req: Request, res: Response): Promise<Response> {
  try {
    const { nama, email, password } = req.body as {
      nama?: string;
      email?: string;
      password?: string;
    };

    // 1. Periksa input
    if (!nama || !email || !password) {
      return res.status(400).json({
        message: "Nama, email, dan password wajib diisi",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password minimal 8 karakter",
      });
    }

    // 2. Periksa apakah email sudah digunakan
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email sudah terdaftar",
      });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Simpan user ke database
    const user = await prisma.user.create({
      data: {
        nama,
        email,
        password: hashedPassword,
        role: "mahasiswa",
      },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
      },
    });

    return res.status(201).json({
      message: "Registrasi berhasil",
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Registrasi gagal",
    });
  }
}

// LOGIN
export async function login(req: Request, res: Response): Promise<Response> {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return res.status(401).json({
        message: "Email atau password salah",
      });
    }

    // 1. Cari akun berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        message: "Email atau password salah",
      });
    }

    // 2. Bandingkan password
    const passwordMatch = await bcrypt.compare(password, user.password);
    console.log("[LOGIN] Password cocok:", passwordMatch);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Email atau password salah",
      });
    }

    // 3. Buat JWT
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET belum diatur di .env");
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      jwtSecret,
      { expiresIn: "7d" }
    );

    // 4. Kirim response ke Android
    return res.json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        foto: user.foto,
        bio: user.bio,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Login gagal",
    });
  }
}
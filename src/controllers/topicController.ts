import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET: Mengambil topic berdasarkan courseId
export const getTopicsByCourse = async (
    req: Request,
    res: Response
) => {
    try {
        const courseId = Number(req.params.courseId);

        const topics = await prisma.topik.findMany({
            where: {
                courseId: courseId
            },
            orderBy: {
                urutan: "asc"
            }
        });

        return res.json(topics);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Gagal mengambil topic"
        });
    }
};

// POST: Membuat topic baru
export const createTopic = async (
    req: Request,
    res: Response
) => {
    try {
        const {
            judul,
            deskripsi,
            gambar,
            urutan,
            courseId
        } = req.body;

        if (!judul || !deskripsi || !courseId) {
            return res.status(400).json({
                message: "Data topic belum lengkap"
            });
        }

        const topic = await prisma.topik.create({
            data: {
                judul,
                deskripsi,
                gambar: gambar || null,
                urutan: Number(urutan) || 1,
                courseId: Number(courseId)
            }
        });

        return res.status(201).json(topic);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Gagal membuat topic"
        });
    }
};

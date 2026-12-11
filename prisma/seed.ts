import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const hashedPassword = await bcrypt.hash("12345678", 10);

  await prisma.page.deleteMany();
  await prisma.topik.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const erick = await prisma.user.create({
    data: { nama: "Erick", email: "erick@mail.com", password: hashedPassword, role: "mahasiswa" },
  });

  console.log("Seed password valid:", await bcrypt.compare("12345678", erick.password));

  const william = await prisma.user.create({
    data: { nama: "William", email: "william@mail.com", password: hashedPassword, role: "mahasiswa" },
  });

  await prisma.user.create({
    data: { nama: "Jordan", email: "jordan@mail.com", password: hashedPassword, role: "mahasiswa" },
  });

  await prisma.course.create({
    data: {
      judul: "Art",
      deskripsi: "Belajar dasar-dasar menggambar dan teori warna.",
      pembuatId: erick.id,
      topik: {
        create: [
          {
            judul: "Topik 1",
            deskripsi: "Mengenal alat gambar",
            urutan: 1,
            pages: {
              create: [
                { judul: "Pensil", isi: "Pensil ada banyak jenis, mulai dari 2H sampai 8B.", urutan: 1 },
                { judul: "Kertas", isi: "Pilih kertas yang tebal supaya tidak gampang sobek.", urutan: 2 },
              ],
            },
          },
          { judul: "Topik 2", deskripsi: "Teori warna", urutan: 2 },
          { judul: "Topik 3", deskripsi: "Menggambar bentuk dasar", urutan: 3 },
        ],
      },
    },
  });

  await prisma.course.create({
    data: {
      judul: "SQL database",
      deskripsi: "Belajar query SQL dari nol: SELECT, INSERT, UPDATE, DELETE.",
      pembuatId: william.id,
      topik: {
        create: [
          { judul: "Topik 1", deskripsi: "Apa itu database", urutan: 1 },
          { judul: "Topik 2", deskripsi: "Perintah SELECT", urutan: 2 },
        ],
      },
    },
  });

  console.log("Seed selesai!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
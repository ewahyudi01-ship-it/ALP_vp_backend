// Satu PrismaClient saja untuk seluruh server (mirip ServiceLocator di Android)
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default prisma;
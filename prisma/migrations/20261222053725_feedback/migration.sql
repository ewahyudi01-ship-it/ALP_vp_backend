/*
  Warnings:

  - You are about to drop the `Reply` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `isiPesan` to the `Feedback` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Reply" DROP CONSTRAINT "Reply_feedbackId_fkey";

-- DropForeignKey
ALTER TABLE "Reply" DROP CONSTRAINT "Reply_userId_fkey";

-- AlterTable
ALTER TABLE "Feedback" ADD COLUMN     "balasan" TEXT,
ADD COLUMN     "isiPesan" TEXT NOT NULL;

-- DropTable
DROP TABLE "Reply";

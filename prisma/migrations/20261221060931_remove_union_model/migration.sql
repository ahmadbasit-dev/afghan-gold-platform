/*
  Warnings:

  - You are about to drop the column `unionId` on the `RatePublication` table. All the data in the column will be lost.
  - You are about to drop the column `unionId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `Union` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "RatePublication" DROP CONSTRAINT "RatePublication_unionId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_unionId_fkey";

-- DropIndex
DROP INDEX "RatePublication_unionId_publishedAt_idx";

-- DropIndex
DROP INDEX "User_unionId_idx";

-- AlterTable
ALTER TABLE "RatePublication" DROP COLUMN "unionId";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "unionId";

-- DropTable
DROP TABLE "Union";

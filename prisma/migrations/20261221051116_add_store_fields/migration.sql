/*
  Warnings:

  - You are about to drop the column `apiKeyHash` on the `Store` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `Store` table. All the data in the column will be lost.
  - You are about to drop the column `unionId` on the `Store` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[email]` on the table `Store` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[phone]` on the table `Store` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `email` to the `Store` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ownerName` to the `Store` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phone` to the `Store` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Store" DROP CONSTRAINT "Store_unionId_fkey";

-- DropIndex
DROP INDEX "Store_apiKeyHash_key";

-- DropIndex
DROP INDEX "Store_slug_key";

-- DropIndex
DROP INDEX "Store_unionId_idx";

-- AlterTable
ALTER TABLE "Store" DROP COLUMN "apiKeyHash",
DROP COLUMN "slug",
DROP COLUMN "unionId",
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "ownerName" TEXT NOT NULL,
ADD COLUMN     "phone" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Store_email_key" ON "Store"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Store_phone_key" ON "Store"("phone");

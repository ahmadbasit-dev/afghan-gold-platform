-- CreateEnum
CREATE TYPE "Karat" AS ENUM ('KARAT_18', 'KARAT_21', 'KARAT_22', 'KARAT_24');

-- CreateEnum
CREATE TYPE "AdjustmentType" AS ENUM ('FIXED', 'PERCENTAGE');

-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "Union" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Union_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Store" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "websiteUrl" TEXT,
    "apiKeyHash" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "unionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RatePublication" (
    "id" TEXT NOT NULL,
    "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "note" TEXT,
    "unionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RatePublication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnionGoldRate" (
    "id" TEXT NOT NULL,
    "karat" "Karat" NOT NULL,
    "pricePerGram" DECIMAL(18,4) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'AFN',
    "publicationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UnionGoldRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StorePricingConfig" (
    "id" TEXT NOT NULL,
    "karat" "Karat" NOT NULL,
    "adjustmentType" "AdjustmentType" NOT NULL DEFAULT 'FIXED',
    "buyAdjustment" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "sellAdjustment" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "storeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StorePricingConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Store_slug_key" ON "Store"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Store_websiteUrl_key" ON "Store"("websiteUrl");

-- CreateIndex
CREATE UNIQUE INDEX "Store_apiKeyHash_key" ON "Store"("apiKeyHash");

-- CreateIndex
CREATE INDEX "Store_unionId_idx" ON "Store"("unionId");

-- CreateIndex
CREATE INDEX "Store_isActive_idx" ON "Store"("isActive");

-- CreateIndex
CREATE INDEX "RatePublication_unionId_publishedAt_idx" ON "RatePublication"("unionId", "publishedAt");

-- CreateIndex
CREATE INDEX "RatePublication_status_idx" ON "RatePublication"("status");

-- CreateIndex
CREATE INDEX "UnionGoldRate_karat_idx" ON "UnionGoldRate"("karat");

-- CreateIndex
CREATE UNIQUE INDEX "UnionGoldRate_publicationId_karat_key" ON "UnionGoldRate"("publicationId", "karat");

-- CreateIndex
CREATE INDEX "StorePricingConfig_storeId_idx" ON "StorePricingConfig"("storeId");

-- CreateIndex
CREATE UNIQUE INDEX "StorePricingConfig_storeId_karat_key" ON "StorePricingConfig"("storeId", "karat");

-- AddForeignKey
ALTER TABLE "Store" ADD CONSTRAINT "Store_unionId_fkey" FOREIGN KEY ("unionId") REFERENCES "Union"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RatePublication" ADD CONSTRAINT "RatePublication_unionId_fkey" FOREIGN KEY ("unionId") REFERENCES "Union"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UnionGoldRate" ADD CONSTRAINT "UnionGoldRate_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "RatePublication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StorePricingConfig" ADD CONSTRAINT "StorePricingConfig_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

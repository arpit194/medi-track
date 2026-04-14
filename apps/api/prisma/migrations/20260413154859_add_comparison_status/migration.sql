/*
  Warnings:

  - Added the required column `updatedAt` to the `ReportComparison` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ReportComparison" ADD COLUMN     "error" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'processing',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT NOW(),
ALTER COLUMN "result" DROP NOT NULL,
ALTER COLUMN "llmProvider" DROP NOT NULL,
ALTER COLUMN "llmModel" DROP NOT NULL,
ALTER COLUMN "inputTokens" DROP NOT NULL,
ALTER COLUMN "outputTokens" DROP NOT NULL;

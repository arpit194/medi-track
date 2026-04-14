-- AlterTable
ALTER TABLE "ReportExtraction" ADD COLUMN     "inputTokens" INTEGER,
ADD COLUMN     "llmModel" TEXT,
ADD COLUMN     "llmProvider" TEXT,
ADD COLUMN     "outputTokens" INTEGER;

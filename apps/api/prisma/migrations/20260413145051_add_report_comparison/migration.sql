-- CreateTable
CREATE TABLE "ReportComparison" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reportAId" TEXT NOT NULL,
    "reportBId" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "llmProvider" TEXT NOT NULL,
    "llmModel" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReportComparison_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ReportComparison_reportAId_reportBId_key" ON "ReportComparison"("reportAId", "reportBId");

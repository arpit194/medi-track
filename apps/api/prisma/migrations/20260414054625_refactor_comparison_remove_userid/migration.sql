/*
  Warnings:

  - You are about to drop the column `userId` on the `ReportComparison` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ReportComparison" DROP COLUMN "userId",
ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AddForeignKey
ALTER TABLE "ReportComparison" ADD CONSTRAINT "ReportComparison_reportAId_fkey" FOREIGN KEY ("reportAId") REFERENCES "Report"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReportComparison" ADD CONSTRAINT "ReportComparison_reportBId_fkey" FOREIGN KEY ("reportBId") REFERENCES "Report"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

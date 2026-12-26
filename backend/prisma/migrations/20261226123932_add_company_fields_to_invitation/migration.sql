-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN     "clientType" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
ADD COLUMN     "companyName" TEXT,
ADD COLUMN     "companyRif" TEXT;

-- CreateIndex
CREATE INDEX "Invitation_clientType_idx" ON "Invitation"("clientType");

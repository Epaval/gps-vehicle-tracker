/*
  Warnings:

  - A unique constraint covering the columns `[simNumber]` on the table `Vehicle` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN     "simNumber" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_simNumber_key" ON "Vehicle"("simNumber");

-- AddForeignKey
ALTER TABLE "GpsQuery" ADD CONSTRAINT "GpsQuery_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

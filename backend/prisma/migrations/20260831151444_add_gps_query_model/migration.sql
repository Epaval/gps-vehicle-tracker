-- CreateTable
CREATE TABLE "GpsQuery" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GpsQuery_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "GpsQuery" ADD CONSTRAINT "GpsQuery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

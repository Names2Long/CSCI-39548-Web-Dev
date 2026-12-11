-- CreateEnum
CREATE TYPE "Position" AS ENUM ('TOP', 'JUNGLE', 'MID', 'BOT', 'SUPPORT');

-- CreateEnum
CREATE TYPE "Tier" AS ENUM ('IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER');

-- CreateEnum
CREATE TYPE "Region" AS ENUM ('NA', 'EUW', 'EUNE', 'KR', 'BR', 'LAN', 'LAS', 'OCE', 'JP');

-- CreateTable
CREATE TABLE "Profile" (
    "id" SERIAL NOT NULL,
    "riotId" TEXT NOT NULL,
    "region" "Region" NOT NULL,
    "tier" "Tier" NOT NULL,
    "division" INTEGER,
    "averageKda" DOUBLE PRECISION NOT NULL,
    "mainPosition" "Position" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Profile_riotId_key" ON "Profile"("riotId");

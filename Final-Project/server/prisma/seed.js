/*
Ishraq Chowdhury
File: seed.js
December 14, 2026
Fills the database with sample player profiles so matchmaking can be demonstrated and tested
*/

import { prisma } from "../lib/prisma.js";

// Sample players use the made up tag #DUQ so they are clearly demo accounts, not real Riot IDs
const samplePlayers = [
  { riotId: "WardQueen#DUQ", region: "NA", tier: "GOLD", division: 2, averageKda: 3.4, mainPosition: "SUPPORT" },
  { riotId: "HookCity#DUQ", region: "NA", tier: "GOLD", division: 3, averageKda: 2.9, mainPosition: "SUPPORT" },
  { riotId: "KiteKing#DUQ", region: "NA", tier: "GOLD", division: 1, averageKda: 3.1, mainPosition: "BOT" },
  { riotId: "PeelForMe#DUQ", region: "NA", tier: "PLATINUM", division: 4, averageKda: 3.8, mainPosition: "SUPPORT" },
  { riotId: "JungleDiff#DUQ", region: "NA", tier: "EMERALD", division: 3, averageKda: 4.2, mainPosition: "JUNGLE" },
  { riotId: "MidOrFeed#DUQ", region: "NA", tier: "PLATINUM", division: 2, averageKda: 2.5, mainPosition: "MID" },
  { riotId: "TopGapped#DUQ", region: "NA", tier: "SILVER", division: 1, averageKda: 1.9, mainPosition: "TOP" },
  { riotId: "SmiteSteal#DUQ", region: "NA", tier: "GOLD", division: 4, averageKda: 2.7, mainPosition: "JUNGLE" },
  { riotId: "FlashOnD#DUQ", region: "EUW", tier: "GOLD", division: 2, averageKda: 3.0, mainPosition: "BOT" },
  { riotId: "BaronBait#DUQ", region: "NA", tier: "DIAMOND", division: 1, averageKda: 4.5, mainPosition: "MID" },
  { riotId: "ShieldBot#DUQ", region: "NA", tier: "BRONZE", division: 2, averageKda: 2.2, mainPosition: "SUPPORT" },
  { riotId: "ApexAce#DUQ", region: "NA", tier: "MASTER", division: null, averageKda: 5.1, mainPosition: "BOT" },
];

async function main() {
  const seededProfiles = [];

  for (const player of samplePlayers) {
    // upsert = update the profile if this Riot ID already exists, otherwise create it,
    // so running the seed twice never causes a duplicate error
    const profile = await prisma.profile.upsert({
      where: { riotId: player.riotId },
      update: player,
      create: player,
    });
    seededProfiles.push(profile);
  }

  // Prints each sample player's id, which is useful for testing matchmaking
  console.table(
    seededProfiles.map(({ id, riotId, tier, division, mainPosition }) => ({
      id,
      riotId,
      tier,
      division,
      mainPosition,
    }))
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  
  .finally(() => prisma.$disconnect());
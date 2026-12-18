/*
Ishraq Chowdhury
File: matchmaking.js
December 14, 2026
DUQ's matchmaking rules: filters and scores possible duo partners by region, rank, position, and KDA for each role
*/

import { getKdaTier } from "./kdaTiers.js";

// Tiers from lowest to highest, matching the Tier enum in schema.prisma
const tierOrder = [
  "IRON",
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "EMERALD",
  "DIAMOND",
  "MASTER",
  "GRANDMASTER",
  "CHALLENGER",
];

// Players more than this many divisions apart are not recommended (4 divisions = one full tier)
const maxRankGap = 4;

// Roles that naturally work together in a game
const complementaryRoles = {
  TOP: ["JUNGLE"],
  JUNGLE: ["TOP", "MID"],
  MID: ["JUNGLE"],
  BOT: ["SUPPORT"],
  SUPPORT: ["BOT"],
};

// Turns a rank into one number so two ranks can be compared:
// Iron IV = 0, Iron I = 3, Bronze IV = 4, ... Diamond I = 27, Master = 28.
// Master and above have no division, so they count as the start of their tier.
export function getRankValue(tier, division) {
  const tierIndex = tierOrder.indexOf(tier);
  return tierIndex * 4 + (4 - (division ?? 4));
}

// Scores one candidate from 0 to 100, or returns null if they shouldn't be matched at all
export function scoreMatch(player, candidate) {
  // Step 3a: two players can't both play the same role in one game
  if (player.mainPosition === candidate.mainPosition) {
    return null;
  }

  // Step 2: ranks must be close enough to queue together fairly
  const rankGap = Math.abs(
    getRankValue(player.tier, player.division) -
      getRankValue(candidate.tier, candidate.division)
  );
  if (rankGap > maxRankGap) {
    return null;
  }

  const reasons = [];

  // Rank closeness: up to 40 points (same division = 40, four divisions apart = 0)
  const rankPoints = 40 - rankGap * 10;
  reasons.push(rankGap === 0 ? "Same rank" : `${rankGap} division${rankGap === 1 ? "" : "s"} apart`);

  // Step 3b: role fit, 40 points for roles that play together, 20 for any other pair
  const isComplementary = complementaryRoles[player.mainPosition].includes(candidate.mainPosition);
  const rolePoints = isComplementary ? 40 : 20;
  if (isComplementary) {
    reasons.push("Roles that work well together");
  }

  // Step 4: KDA, up to 20 points. Matches are always between different roles, and KDA naturally
  // differs by role, so each KDA is first rated against its own role (see kdaTiers.js).
  // For example, 3.0 is above average for a top laner but only average for a support.
  // Same rating = 20 points, one level apart = 10, two levels apart = 0.
  const playerKdaTier = getKdaTier(player.mainPosition, player.averageKda);
  const candidateKdaTier = getKdaTier(candidate.mainPosition, candidate.averageKda);
  const kdaTierGap = Math.abs(playerKdaTier.level - candidateKdaTier.level);
  const kdaPoints = 20 - kdaTierGap * 10;
  if (kdaTierGap === 0) {
    reasons.push("Similar KDA for your roles");
  }

  return { score: Math.round(rankPoints + rolePoints + kdaPoints), reasons };
}

// Runs every candidate through the rules and returns the best matches first
export function findMatches(player, candidates, limit = 10) {
  const matches = [];

  for (const candidate of candidates) {
    // Step 1: only players on the same server can queue together, and never match someone with themselves
    if (candidate.id === player.id || candidate.region !== player.region) {
      continue;
    }

    const result = scoreMatch(player, candidate);
    if (result) {
      matches.push({ profile: candidate, ...result });
    }
  }

  // Step 5: return the recommendations, highest score first
  matches.sort((a, b) => b.score - a.score);
  return matches.slice(0, limit);
}
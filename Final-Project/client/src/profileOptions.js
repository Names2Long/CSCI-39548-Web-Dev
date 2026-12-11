/*
Ishraq Chowdhury
File: profileOptions.js
December 14, 2026
Lists the allowed profile values (matching schema.prisma) and helpers that display them nicely
*/

export const regionOptions = ["NA", "EUW", "EUNE", "KR", "BR", "LAN", "LAS", "OCE", "JP"];

export const tierOptions = [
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

export const positionOptions = ["TOP", "JUNGLE", "MID", "BOT", "SUPPORT"];

// Master, Grandmaster, and Challenger have no divisions
export const apexTiers = ["MASTER", "GRANDMASTER", "CHALLENGER"];

const romanNumerals = { 1: "I", 2: "II", 3: "III", 4: "IV" };

// "GOLD" -> "Gold", "SUPPORT" -> "Support"
export function formatLabel(value) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

// tier "GOLD" + division 2 -> "Gold II"; apex tiers show the tier alone
export function formatRank(tier, division) {
  if (apexTiers.includes(tier) || !division) {
    return formatLabel(tier);
  }
  return `${formatLabel(tier)} ${romanNumerals[division]}`;
}
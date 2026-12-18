/*
Ishraq Chowdhury
File: kdaTiers.js
December 14, 2026
Rates a player's KDA as below average, average, or above average for their main role, since KDA naturally differs between roles
*/

// KDA cutoffs for each role. These are rough starting estimates to tune with real player data later.
// Supports get the highest cutoffs because their assists count toward KDA.
// A KDA under "average" is below average, and a KDA at or over "aboveAverage" is above average.
export const kdaCutoffs = {
  TOP: { average: 2.0, aboveAverage: 3.0 },
  JUNGLE: { average: 2.5, aboveAverage: 3.5 },
  MID: { average: 2.3, aboveAverage: 3.3 },
  BOT: { average: 2.3, aboveAverage: 3.3 },
  SUPPORT: { average: 2.8, aboveAverage: 4.0 },
};

// Labels for each level, lowest to highest
const kdaTierLabels = ["Below average", "Average", "Above average"];

// Rates a KDA for a role: level 0, 1, or 2 for comparing, and a label to show users
export function getKdaTier(mainPosition, averageKda) {
  const cutoffs = kdaCutoffs[mainPosition];
  let level = 0;
  if (averageKda >= cutoffs.aboveAverage) {
    level = 2;
  } else if (averageKda >= cutoffs.average) {
    level = 1;
  }
  return { level, label: kdaTierLabels[level] };
}

// Returns a copy of a profile with its KDA rating added, ready to send to the client
export function addKdaTier(profile) {
  return { ...profile, kdaTier: getKdaTier(profile.mainPosition, profile.averageKda).label };
}
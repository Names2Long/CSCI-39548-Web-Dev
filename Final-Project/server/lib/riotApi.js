/*
Ishraq Chowdhury
File: riotApi.js
December 14, 2026
Looks up a player with the Riot Games API and turns their account, rank, and recent ranked games into DUQ profile values
*/

// Riot splits its API into routes. Ranks use one server (the platform route),
// while accounts and matches use a group of servers (the regional route).
const regionRoutes = {
  NA: { platform: "na1", account: "americas", match: "americas" },
  BR: { platform: "br1", account: "americas", match: "americas" },
  LAN: { platform: "la1", account: "americas", match: "americas" },
  LAS: { platform: "la2", account: "americas", match: "americas" },
  EUW: { platform: "euw1", account: "europe", match: "europe" },
  EUNE: { platform: "eun1", account: "europe", match: "europe" },
  KR: { platform: "kr", account: "asia", match: "asia" },
  JP: { platform: "jp1", account: "asia", match: "asia" },
  OCE: { platform: "oc1", account: "asia", match: "sea" },
};

// Riot's lane names in match data, turned into DUQ's position names
const riotPositions = {
  TOP: "TOP",
  JUNGLE: "JUNGLE",
  MIDDLE: "MID",
  BOTTOM: "BOT",
  UTILITY: "SUPPORT",
};

const divisionNumbers = { I: 1, II: 2, III: 3, IV: 4 };

// Master, Grandmaster, and Challenger have no divisions
const apexTiers = ["MASTER", "GRANDMASTER", "CHALLENGER"];

// How many recent ranked games to use. Each game is one Riot request, and a
// development key allows 20 requests per second, so one import stays under that.
const gamesToCount = 10;

// An error that carries the HTTP status DUQ should send back to the browser
export class RiotError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// True when server/.env has a Riot key, and not the blank or example value
export function hasRiotKey() {
  const key = process.env.RIOT_API_KEY;
  return Boolean(key) && key !== "RGAPI-your-key-here";
}

// Sends one request to Riot with the secret key, which never leaves the server,
// and turns Riot's error codes into messages a player can act on
async function riotRequest(url) {
  let response;
  try {
    response = await fetch(url, { headers: { "X-Riot-Token": process.env.RIOT_API_KEY } });
  } catch {
    throw new RiotError(502, "Couldn't reach Riot's servers. Check your internet connection.");
  }

  if (response.ok) {
    return response.json();
  }
  if (response.status === 404) {
    throw new RiotError(404, "Riot couldn't find that player. Check the Riot ID and region.");
  }
  if (response.status === 401 || response.status === 403) {
    throw new RiotError(503, "The Riot API key is invalid or expired. Development keys expire every 24 hours.");
  }
  if (response.status === 429) {
    throw new RiotError(429, "Too many Riot requests at once. Wait a minute and try again.");
  }
  throw new RiotError(502, `Riot's servers returned an error (${response.status}). Try again later.`);
}

// Returns the value that appears most often in a list, or null for an empty list
function mostCommon(values) {
  const counts = {};
  let best = null;
  for (const value of values) {
    counts[value] = (counts[value] || 0) + 1;
    if (best === null || counts[value] > counts[best]) {
      best = value;
    }
  }
  return best;
}

// Looks up a Riot ID and returns the values DUQ can fill into the profile form.
// Any value Riot can't provide comes back as null so the player can enter it by hand.
export async function lookUpPlayer(riotId, region) {
  const routes = regionRoutes[region];
  if (!routes) {
    throw new RiotError(400, "Pick a valid server region");
  }
  const [gameName, tagLine] = riotId.split("#");

  // 1. Riot ID -> account. The PUUID is Riot's permanent id for a player.
  const account = await riotRequest(
    `https://${routes.account}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/` +
      `${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`
  );
  const { puuid } = account;

  // 2. Rank and 3. recent ranked game ids, sent together since neither needs the other
  const [leagueEntries, matchIds] = await Promise.all([
    riotRequest(`https://${routes.platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${puuid}`),
    riotRequest(
      `https://${routes.match}.api.riotgames.com/lol/match/v5/matches/by-puuid/${puuid}/ids` +
        `?type=ranked&count=${gamesToCount}`
    ),
  ]);

  // Solo/duo is the ranked queue duo partners play together
  const soloQueue = leagueEntries.find((entry) => entry.queueType === "RANKED_SOLO_5x5");

  // 4. The details of each game, then this player's stats in each one
  const matches = await Promise.all(
    matchIds.map((matchId) =>
      riotRequest(`https://${routes.match}.api.riotgames.com/lol/match/v5/matches/${matchId}`)
    )
  );

  let kills = 0;
  let deaths = 0;
  let assists = 0;
  const positions = [];
  for (const match of matches) {
    const stats = match.info.participants.find((participant) => participant.puuid === puuid);
    const position = riotPositions[stats?.teamPosition];
    // Skip remakes and games with no lane, since they don't show how someone really plays
    if (!stats || !position || stats.gameEndedInEarlySurrender) {
      continue;
    }
    kills += stats.kills;
    deaths += stats.deaths;
    assists += stats.assists;
    positions.push(position);
  }

  // KDA = (kills + assists) / deaths over all counted games. Deaths count as at least 1
  // so a perfect game doesn't divide by zero. Rounded to one decimal, like 2.8.
  const gamesCounted = positions.length;
  const averageKda =
    gamesCounted > 0 ? Math.round(((kills + assists) / Math.max(1, deaths)) * 10) / 10 : null;

  return {
    // Riot's own spelling and capitals, like "Name#NA1"
    riotId: `${account.gameName}#${account.tagLine}`,
    tier: soloQueue ? soloQueue.tier : null,
    division:
      soloQueue && !apexTiers.includes(soloQueue.tier) ? divisionNumbers[soloQueue.rank] : null,
    averageKda,
    mainPosition: mostCommon(positions),
    gamesCounted,
  };
}

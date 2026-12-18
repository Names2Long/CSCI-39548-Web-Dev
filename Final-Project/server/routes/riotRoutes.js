/*
Ishraq Chowdhury
File: riotRoutes.js
December 14, 2026
API route that imports a player's rank, KDA, and main role from the Riot Games API so the profile form can fill them in
*/

import express from "express";
import { requireLogin } from "../lib/auth.js";
import { hasRiotKey, lookUpPlayer, RiotError } from "../lib/riotApi.js";

const riotRoutes = express.Router();

// IMPORT: GET /api/riot/player?riotId=Name%23TAG&region=NA
// Only logged-in users can use it, so strangers can't use up DUQ's Riot rate limit.
// It only looks data up: nothing is saved until the player saves their profile.
riotRoutes.get("/player", requireLogin, async (req, res) => {
  if (!hasRiotKey()) {
    return res
      .status(503)
      .json({ error: "Riot import isn't set up on this server. Enter your stats by hand." });
  }

  const riotId = String(req.query.riotId || "").trim();
  const region = String(req.query.region || "");
  if (!/^.+#.+$/.test(riotId)) {
    return res.status(400).json({ error: "Enter your Riot ID as Name#TAG first" });
  }

  try {
    const player = await lookUpPlayer(riotId, region);
    res.json(player);
  } catch (error) {
    // Riot problems get a clear message; anything else goes to the error handler in index.js
    if (error instanceof RiotError) {
      return res.status(error.status).json({ error: error.message });
    }
    throw error;
  }
});

export default riotRoutes;

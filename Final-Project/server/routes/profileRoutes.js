/*
Ishraq Chowdhury
File: profileRoutes.js
December 14, 2026
Defines the REST API routes for player profiles: anyone can browse and find matches, but only logged-in owners can create, edit, or delete. Every profile sent back includes its KDA rating for its role
*/

import express from "express";
import { prisma } from "../lib/prisma.js";
import { requireLogin } from "../lib/auth.js";
import { findMatches } from "../lib/matchmaking.js";
import { addKdaTier } from "../lib/kdaTiers.js";

const profileRoutes = express.Router();

// Keeps only the fields a client is allowed to send, so extra fields in a request
// (like id, userId, or createdAt) are ignored
function getProfileData(body = {}) {
  const { riotId, region, tier, division, averageKda, mainPosition } = body;
  return { riotId, region, tier, division, averageKda, mainPosition };
}

// Finds a profile and checks that it belongs to the logged-in user.
// If the request is not allowed, it sends the error response itself and returns null.
async function findOwnProfile(req, res) {
  const profile = await prisma.profile.findUnique({ where: { id: Number(req.params.id) } });
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return null;
  }
  if (profile.userId !== req.userId) {
    res.status(403).json({ error: "You can only change your own profile" });
    return null;
  }
  return profile;
}

// READ: every profile, newest first (anyone can browse)
profileRoutes.get("/", async (req, res) => {
  const profiles = await prisma.profile.findMany({ orderBy: { createdAt: "desc" } });
  res.json(profiles.map(addKdaTier));
});

// READ: one profile by id
profileRoutes.get("/:id", async (req, res) => {
  const profile = await prisma.profile.findUnique({ where: { id: Number(req.params.id) } });
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(addKdaTier(profile));
});

// CREATE: a logged-in user can create one profile, which belongs to their account
profileRoutes.post("/", requireLogin, async (req, res) => {
  const profileData = getProfileData(req.body);
  const { riotId, region, tier, mainPosition, averageKda } = profileData;
  if (!riotId || !region || !tier || !mainPosition || averageKda === undefined) {
    return res
      .status(400)
      .json({ error: "riotId, region, tier, mainPosition, and averageKda are required" });
  }

  const existingProfile = await prisma.profile.findUnique({ where: { userId: req.userId } });
  if (existingProfile) {
    return res.status(409).json({ error: "You already have a profile. Edit it instead." });
  }

  const profile = await prisma.profile.create({ data: { ...profileData, userId: req.userId } });
  res.status(201).json(addKdaTier(profile));
});

// UPDATE: only the owner can change their profile, and only the fields sent change
profileRoutes.patch("/:id", requireLogin, async (req, res) => {
  const profile = await findOwnProfile(req, res);
  if (!profile) {
    return;
  }
  const updatedProfile = await prisma.profile.update({
    where: { id: profile.id },
    data: getProfileData(req.body),
  });
  res.json(addKdaTier(updatedProfile));
});

// DELETE: only the owner can delete their profile
profileRoutes.delete("/:id", requireLogin, async (req, res) => {
  const profile = await findOwnProfile(req, res);
  if (!profile) {
    return;
  }
  await prisma.profile.delete({ where: { id: profile.id } });
  res.status(204).end();
});

// MATCHMAKING: recommended duo partners for one profile, best match first
profileRoutes.get("/:id/matches", async (req, res) => {
  const player = await prisma.profile.findUnique({ where: { id: Number(req.params.id) } });
  if (!player) {
    return res.status(404).json({ error: "Profile not found" });
  }
  const allProfiles = await prisma.profile.findMany();
  const matches = findMatches(player, allProfiles);
  // Each matched profile gets its KDA rating too, so its card can show it
  res.json(matches.map((match) => ({ ...match, profile: addKdaTier(match.profile) })));
});

export default profileRoutes;
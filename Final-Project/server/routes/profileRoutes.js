/*
Ishraq Chowdhury
File: profileRoutes.js
December 14, 2026
Defines the REST API routes to create, read, update, and delete player profiles
*/

import express from "express";
import { prisma } from "../lib/prisma.js";

const profileRoutes = express.Router();

// Keeps only the fields a client is allowed to send, so extra fields in a request (like id or createdAt) are ignored
function getProfileData(body = {}) {
  const { riotId, region, tier, division, averageKda, mainPosition } = body;
  return { riotId, region, tier, division, averageKda, mainPosition };
}

// READ: every profile, newest first
profileRoutes.get("/", async (req, res) => {
  const profiles = await prisma.profile.findMany({ orderBy: { createdAt: "desc" } });
  res.json(profiles);
});

// READ: one profile by id
profileRoutes.get("/:id", async (req, res) => {
  const profile = await prisma.profile.findUnique({ where: { id: Number(req.params.id) } });
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(profile);
});

// CREATE: a new profile
profileRoutes.post("/", async (req, res) => {
  const profileData = getProfileData(req.body);
  const { riotId, region, tier, mainPosition, averageKda } = profileData;
  if (!riotId || !region || !tier || !mainPosition || averageKda === undefined) {
    return res
      .status(400)
      .json({ error: "riotId, region, tier, mainPosition, and averageKda are required" });
  }
  const profile = await prisma.profile.create({ data: profileData });
  res.status(201).json(profile);
});

// UPDATE: only the fields included in the request change
profileRoutes.patch("/:id", async (req, res) => {
  const profile = await prisma.profile.update({
    where: { id: Number(req.params.id) },
    data: getProfileData(req.body),
  });
  res.json(profile);
});

// DELETE: a profile by id
profileRoutes.delete("/:id", async (req, res) => {
  await prisma.profile.delete({ where: { id: Number(req.params.id) } });
  res.status(204).end();
});

export default profileRoutes;
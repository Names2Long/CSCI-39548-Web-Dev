/*
Ishraq Chowdhury
File: index.js
December 14, 2026
Starts the DUQ Express server, connects the API routes (accounts, profiles, and Riot import), and turns errors into clear responses
*/

import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import riotRoutes from "./routes/riotRoutes.js";

// Logins can't work without the secret, so stop right away with a clear message if it's missing
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from server/.env");
}

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Every route in authRoutes.js is reached through /api/auth
app.use("/api/auth", authRoutes);

// Every route in profileRoutes.js is reached through /api/profiles
app.use("/api/profiles", profileRoutes);

// Every route in riotRoutes.js is reached through /api/riot
app.use("/api/riot", riotRoutes);

// Error handler: Express 5 sends any error thrown inside an async route here.
// Express recognizes it as an error handler because it has four parameters,
// so next must stay even though it isn't used.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body is not valid JSON" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ error: "Profile not found" });
  }
  if (err.code === "P2002") {
    return res.status(409).json({ error: "A profile with that Riot ID already exists" });
  }
  if (err.name === "PrismaClientValidationError") {
    return res.status(400).json({ error: "Invalid data: check field names and allowed values" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`DUQ API running on http://localhost:${port}`));
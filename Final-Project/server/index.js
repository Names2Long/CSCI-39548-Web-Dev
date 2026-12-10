/*
Ishraq Chowdhury
File: index.js
December 14, 2026
Starts the DUQ Express server, enables JSON request bodies, and defines the API routes
*/

import "dotenv/config";
import express from "express";

const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`DUQ API running on http://localhost:${port}`));
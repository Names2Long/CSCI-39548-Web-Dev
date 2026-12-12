/*
Ishraq Chowdhury
File: authRoutes.js
December 14, 2026
Defines the account routes: register, log in, log out, and check who is logged in
*/

import express from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { clearLoginCookie, getUserIdFromRequest, setLoginCookie } from "../lib/auth.js";

const authRoutes = express.Router();

// The only user fields ever sent back to the browser (never the password hash)
const publicUserFields = { id: true, username: true };

// Returns an error message if the username or password is not acceptable, otherwise null
function validateCredentials(username, password) {
  if (typeof username !== "string" || !/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    return "Username must be 3 to 20 letters, numbers, or underscores";
  }
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  return null;
}

// REGISTER: create an account, store only a hash of the password, and log the new user in
authRoutes.post("/register", async (req, res) => {
  const { username, password } = req.body ?? {};
  const problem = validateCredentials(username, password);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const existingUser = await prisma.user.findUnique({ where: { username } });
  if (existingUser) {
    return res.status(409).json({ error: "That username is already taken" });
  }

  // bcrypt mixes in a random salt and repeats the hash 2^10 times,
  // so the original password can't be worked out from what is stored
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, passwordHash },
    select: publicUserFields,
  });

  setLoginCookie(res, user.id);
  res.status(201).json({ user });
});

// LOG IN: check the password against the stored hash
authRoutes.post("/login", async (req, res) => {
  const { username, password } = req.body ?? {};
  const user =
    typeof username === "string" ? await prisma.user.findUnique({ where: { username } }) : null;
  const passwordMatches =
    user && (await bcrypt.compare(String(password ?? ""), user.passwordHash));

  // The same message for a wrong username or a wrong password,
  // so nobody can use this form to find out which usernames exist
  if (!passwordMatches) {
    return res.status(401).json({ error: "Wrong username or password" });
  }

  setLoginCookie(res, user.id);
  res.json({ user: { id: user.id, username: user.username } });
});

// LOG OUT: delete the login cookie
authRoutes.post("/logout", (req, res) => {
  clearLoginCookie(res);
  res.status(204).end();
});

// WHO AM I: tells the React app whether someone is already logged in when the page loads
authRoutes.get("/me", async (req, res) => {
  const userId = getUserIdFromRequest(req);
  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId }, select: publicUserFields })
    : null;
  res.json({ user });
});

export default authRoutes;
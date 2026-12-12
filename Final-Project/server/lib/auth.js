/*
Ishraq Chowdhury
File: auth.js
December 14, 2026
Login helpers: creates and reads the signed login token stored in a cookie, and blocks requests from users who are not logged in
*/

import jwt from "jsonwebtoken";

const cookieName = "duqToken";
const tokenLifetimeDays = 7;

const cookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read the cookie, which protects it from XSS attacks
  sameSite: "lax", // the browser won't send it with requests started by other websites
  secure: process.env.NODE_ENV === "production", // HTTPS only once the app is deployed
};

// Signs a token that says which user is logged in and stores it in a cookie.
// Only the server knows JWT_SECRET, so nobody else can create a valid token.
export function setLoginCookie(res, userId) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: `${tokenLifetimeDays}d`,
  });
  res.cookie(cookieName, token, {
    ...cookieOptions,
    maxAge: tokenLifetimeDays * 24 * 60 * 60 * 1000,
  });
}

export function clearLoginCookie(res) {
  res.clearCookie(cookieName, cookieOptions);
}

// Returns the logged-in user's id, or null if there is no valid token
export function getUserIdFromRequest(req) {
  const token = req.cookies?.[cookieName];
  if (!token) {
    return null;
  }
  try {
    return jwt.verify(token, process.env.JWT_SECRET).userId;
  } catch {
    // The token was expired or tampered with
    return null;
  }
}

// Middleware for routes that need a logged-in user: adds req.userId, or answers 401
export function requireLogin(req, res, next) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return res.status(401).json({ error: "Please log in first" });
  }
  req.userId = userId;
  next();
}
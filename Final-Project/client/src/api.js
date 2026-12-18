/*
Ishraq Chowdhury
File: api.js
December 14, 2026
Holds every request the React app sends to the DUQ Express API
*/

import axios from "axios";

// "/api" is forwarded to the Express server by the proxy in vite.config.js
const api = axios.create({ baseURL: "/api" });

// Turns a failed request into an Error carrying the server's own message,
// such as "A profile with that Riot ID already exists"
api.interceptors.response.use(
  (response) => response,
  (error) => {
    throw new Error(error.response?.data?.error || error.message);
  }
);

// PROFILES
export const getProfiles = () => api.get("/profiles").then((response) => response.data);

export const createProfile = (profileData) =>
  api.post("/profiles", profileData).then((response) => response.data);

export const updateProfile = (id, profileData) =>
  api.patch(`/profiles/${id}`, profileData).then((response) => response.data);

export const deleteProfile = (id) => api.delete(`/profiles/${id}`);

// MATCHMAKING
export const getMatches = (profileId) =>
  api.get(`/profiles/${profileId}/matches`).then((response) => response.data);

// RIOT IMPORT: looks up a Riot ID's rank, KDA, and main role. The server holds the Riot key.
// params lets axios encode the # in a Riot ID so it reaches the server safely.
export const importFromRiot = (riotId, region) =>
  api.get("/riot/player", { params: { riotId, region } }).then((response) => response.data);

// ACCOUNTS: the login cookie is sent and saved by the browser automatically
export const registerUser = (credentials) =>
  api.post("/auth/register", credentials).then((response) => response.data.user);

export const loginUser = (credentials) =>
  api.post("/auth/login", credentials).then((response) => response.data.user);

export const logoutUser = () => api.post("/auth/logout");

export const getCurrentUser = () => api.get("/auth/me").then((response) => response.data.user);
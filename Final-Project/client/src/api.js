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

export const getProfiles = () => api.get("/profiles").then((response) => response.data);

export const createProfile = (profileData) =>
  api.post("/profiles", profileData).then((response) => response.data);

export const updateProfile = (id, profileData) =>
  api.patch(`/profiles/${id}`, profileData).then((response) => response.data);

export const deleteProfile = (id) => api.delete(`/profiles/${id}`);

export const getMatches = (profileId) =>
  api.get(`/profiles/${profileId}/matches`).then((response) => response.data);
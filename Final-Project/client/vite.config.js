/*
Ishraq Chowdhury
File: vite.config.js
December 14, 2026
Configures Vite for React and forwards /api requests to the Express server
*/

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": "http://localhost:3001" },
  },
});
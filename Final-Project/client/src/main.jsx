/*
Ishraq Chowdhury
File: main.jsx
December 14, 2026
Entry point: loads the global styles and renders the App component into index.html
*/

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
/*
Ishraq Chowdhury
File: main.jsx
December 14, 2026
Entry point: loads the global styles and starts React Router, which decides which page to show for each URL
*/

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { router } from "./router.jsx";
import "./index.css";
import "./app.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
/*
Ishraq Chowdhury
File: router.jsx
December 14, 2026
Lists DUQ's pages and the URL for each: the home page, the log in page, and the create account page
*/

import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import HomePage from "./pages/HomePage.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />, // the header and login check shared by every page
    children: [
      { index: true, element: <HomePage /> }, // matches "/"
      { path: "login", element: <AuthPage key="login" mode="login" /> }, // matches "/login"
      { path: "register", element: <AuthPage key="register" mode="register" /> }, // matches "/register"
    ],
  },
]);
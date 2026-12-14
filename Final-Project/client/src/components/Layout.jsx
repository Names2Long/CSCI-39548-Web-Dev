/*
Ishraq Chowdhury
File: Layout.jsx
December 14, 2026
Shared frame for every page: the DUQ header, the login check, and the spot where the current page appears
*/

import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { getCurrentUser, logoutUser } from "../api.js";

export default function Layout() {
  // Who is signed in (null when nobody is), and whether the first check is still running
  const [currentUser, setCurrentUser] = useState(null);
  const [isCheckingLogin, setIsCheckingLogin] = useState(true);
  const navigate = useNavigate();

  // Ask the server whether this browser is already logged in (the login cookie survives page refreshes)
  useEffect(() => {
    getCurrentUser()
      .then(setCurrentUser)
      .catch(() => setCurrentUser(null))
      .finally(() => setIsCheckingLogin(false));
  }, []);

  // LOG OUT: the server deletes the cookie, then the user goes back to the log in page
  async function handleLogout() {
    try {
      await logoutUser();
      setCurrentUser(null);
      navigate("/login");
    } catch (error) {
      window.alert(error.message);
    }
  }

  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-title-link">
          <h1 className="site-title">DUQ</h1>
        </Link>
        <p className="site-tagline">Find your League of Legends duo</p>

        {/* Only shown when logged in, since the log in and create account pages link to each other */}
        {currentUser && (
          <nav className="user-bar" aria-label="Account">
            <span>
              Signed in as <strong>{currentUser.username}</strong>
            </span>
            <button type="button" className="button button-secondary" onClick={handleLogout}>
              Log out
            </button>
          </nav>
        )}
      </header>

      {/* The page for the current URL appears here, and can read who is signed in */}
      <Outlet context={{ currentUser, setCurrentUser, isCheckingLogin }} />
    </>
  );
}
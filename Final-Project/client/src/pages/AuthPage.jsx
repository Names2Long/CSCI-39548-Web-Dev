/*
Ishraq Chowdhury
File: AuthPage.jsx
December 14, 2026
The log in page and the create account page: sends the form to the API, remembers the user, and returns to the home page
*/

import { useState } from "react";
import { Navigate, useNavigate, useOutletContext } from "react-router";
import { loginUser, registerUser } from "../api.js";
import AuthForm from "../components/AuthForm.jsx";

export default function AuthPage({ mode }) {
  const { currentUser, setCurrentUser } = useOutletContext();
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  // Someone already signed in has no reason to be here, so send them home
  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  // LOG IN or CREATE ACCOUNT, then go back to the home page.
  // Returns false when it failed, so the form knows to clear its password.
  async function handleSubmit(credentials) {
    try {
      const user =
        mode === "register" ? await registerUser(credentials) : await loginUser(credentials);
      setCurrentUser(user);
      navigate("/");
      return true;
    } catch (error) {
      setErrorMessage(error.message);
      return false;
    }
  }

  return (
    <main className="auth-page">
      {errorMessage && (
        <p className="error-message" role="alert">
          {errorMessage}
        </p>
      )}
      <section className="form-panel">
        <AuthForm mode={mode} onSubmit={handleSubmit} />
      </section>
    </main>
  );
}
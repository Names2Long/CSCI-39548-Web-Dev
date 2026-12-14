/*
Ishraq Chowdhury
File: AuthForm.jsx
December 14, 2026
The form on the log in and create account pages, with a link to switch to the other page
*/

import { useState } from "react";
import { Link } from "react-router";

export default function AuthForm({ mode, onSubmit }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegistering = mode === "register";

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    const wasSuccessful = await onSubmit({ username: username.trim(), password });
    // On success the page changes, so only a failed attempt needs cleaning up.
    // Only the password is cleared so the username doesn't need retyping.
    if (!wasSuccessful) {
      setIsSubmitting(false);
      setPassword("");
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2 className="section-title">{isRegistering ? "Create an Account" : "Log In"}</h2>
      <p className="auth-intro">
        {isRegistering
          ? "Make a DUQ account to create your player profile."
          : "Log in to manage your profile and find your duo."}
      </p>

      <label className="form-field">
        Username
        <input
          name="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          minLength={3}
          maxLength={20}
          pattern="[A-Za-z0-9_]+"
          title="Letters, numbers, and underscores only"
          required
        />
      </label>

      <label className="form-field">
        Password
        <input
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete={isRegistering ? "new-password" : "current-password"}
          minLength={isRegistering ? 8 : undefined}
          required
        />
      </label>

      <button type="submit" className="button button-primary" disabled={isSubmitting}>
        {isSubmitting ? "Please wait…" : isRegistering ? "Create Account" : "Log In"}
      </button>

      <p className="auth-switch">
        {isRegistering ? "Already have an account?" : "New to DUQ?"}{" "}
        <Link to={isRegistering ? "/login" : "/register"} className="text-link">
          {isRegistering ? "Log in" : "Create an account"}
        </Link>
      </p>

      <p className="auth-note">
        This is a DUQ account, not your Riot account. Never use your Riot password here.
      </p>
    </form>
  );
}
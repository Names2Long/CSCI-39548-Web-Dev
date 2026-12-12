/*
Ishraq Chowdhury
File: AuthForm.jsx
December 14, 2026
Log in and create account form for DUQ accounts, with a button to switch between the two
*/

import { useState } from "react";

export default function AuthForm({ onSubmit }) {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegistering = mode === "register";

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    const wasSuccessful = await onSubmit(mode, { username: username.trim(), password });
    setIsSubmitting(false);
    // After a failed attempt, clear only the password so the username doesn't need retyping
    if (!wasSuccessful) {
      setPassword("");
    }
  }

  function switchMode() {
    setMode(isRegistering ? "login" : "register");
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
        <button type="button" className="link-button" onClick={switchMode}>
          {isRegistering ? "Log in" : "Create an account"}
        </button>
      </p>

      <p className="auth-note">
        This is a DUQ account, not your Riot account. Never use your Riot password here.
      </p>
    </form>
  );
}
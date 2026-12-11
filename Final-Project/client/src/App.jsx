/*
Ishraq Chowdhury
File: App.jsx
December 14, 2026
Top-level DUQ component: holds the profile list and connects the form and cards to the API
*/

import "./app.css";

import { useEffect, useState } from "react";
import { createProfile, deleteProfile, getProfiles, updateProfile } from "./api.js";
import ProfileForm from "./components/ProfileForm.jsx";
import ProfileList from "./components/ProfileList.jsx";

export default function App() {
  const [profiles, setProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [editingProfile, setEditingProfile] = useState(null);

  // READ: load every saved profile once, when the page first opens
  useEffect(() => {
    getProfiles()
      .then(setProfiles)
      .catch((error) => setErrorMessage(error.message))
      .finally(() => setIsLoading(false));
  }, []);

  // CREATE or UPDATE, depending on whether a profile is being edited.
  // Returns true when the save worked, so the form knows it can clear itself.
  async function handleSave(profileData) {
    try {
      if (editingProfile) {
        const updatedProfile = await updateProfile(editingProfile.id, profileData);
        setProfiles((currentProfiles) =>
          currentProfiles.map((profile) =>
            profile.id === updatedProfile.id ? updatedProfile : profile
          )
        );
        setEditingProfile(null);
      } else {
        const newProfile = await createProfile(profileData);
        setProfiles((currentProfiles) => [newProfile, ...currentProfiles]);
      }
      setErrorMessage("");
      return true;
    } catch (error) {
      setErrorMessage(error.message);
      return false;
    }
  }

  // DELETE, after the user confirms
  async function handleDelete(profileToDelete) {
    if (!window.confirm(`Delete ${profileToDelete.riotId}? This can't be undone.`)) {
      return;
    }
    try {
      await deleteProfile(profileToDelete.id);
      setProfiles((currentProfiles) =>
        currentProfiles.filter((profile) => profile.id !== profileToDelete.id)
      );
      if (editingProfile?.id === profileToDelete.id) {
        setEditingProfile(null);
      }
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error.message);
    }
  }

  // Puts a profile into the form and scrolls up so the form is visible
  function handleEdit(profile) {
    setEditingProfile(profile);
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <header className="site-header">
        <h1 className="site-title">DUQ</h1>
        <p className="site-tagline">Find your League of Legends duo</p>
      </header>

      <main className="page-layout">
        {errorMessage && (
          <p className="error-message" role="alert">
            {errorMessage}
          </p>
        )}

        <section className="form-panel" aria-label="Profile form">
          {/* A new key makes React build a fresh form, so its fields refill from profileToEdit */}
          <ProfileForm
            key={editingProfile ? editingProfile.id : "new"}
            profileToEdit={editingProfile}
            onSave={handleSave}
            onCancel={() => setEditingProfile(null)}
          />
        </section>

        <section className="profiles-panel" aria-label="Player profiles">
          <h2 className="section-title">Players</h2>
          {isLoading ? (
            <p>Loading profiles…</p>
          ) : (
            <ProfileList profiles={profiles} onEdit={handleEdit} onDelete={handleDelete} />
          )}
        </section>
      </main>
    </>
  );
}
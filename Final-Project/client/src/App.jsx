/*
Ishraq Chowdhury
File: App.jsx
December 14, 2026
Top-level DUQ component: holds the profiles and match results, and connects the form, cards, and matchmaking to the API
*/

import { useEffect, useRef, useState } from "react";
import { createProfile, deleteProfile, getMatches, getProfiles, updateProfile } from "./api.js";
import MatchList from "./components/MatchList.jsx";
import ProfileForm from "./components/ProfileForm.jsx";
import ProfileList from "./components/ProfileList.jsx";
import "./app.css";

export default function App() {
  const [profiles, setProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [editingProfile, setEditingProfile] = useState(null);

  // Matchmaking: whose matches are showing, the results, and whether they are still loading
  const [matchPlayer, setMatchPlayer] = useState(null);
  const [matches, setMatches] = useState([]);
  const [isLoadingMatches, setIsLoadingMatches] = useState(false);
  const matchesSectionRef = useRef(null);

  // READ: load every saved profile once, when the page first opens
  useEffect(() => {
    getProfiles()
      .then(setProfiles)
      .catch((error) => setErrorMessage(error.message))
      .finally(() => setIsLoading(false));
  }, []);

  // When matches open for a player, scroll them into view (on phones they sit below the form)
  useEffect(() => {
    if (matchPlayer) {
      matchesSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [matchPlayer]);

  function closeMatches() {
    setMatchPlayer(null);
    setMatches([]);
  }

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
      // A changed profile can change who matches, so old results are cleared
      closeMatches();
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
      closeMatches();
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

  // MATCHMAKING: ask the API for this player's best duo partners
  async function handleFindMatches(profile) {
    setMatchPlayer(profile);
    setMatches([]);
    setIsLoadingMatches(true);
    setErrorMessage("");
    try {
      setMatches(await getMatches(profile.id));
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoadingMatches(false);
    }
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
          {matchPlayer && (
            <section ref={matchesSectionRef} className="matches-panel" aria-label="Duo matches">
              <MatchList
                player={matchPlayer}
                matches={matches}
                isLoading={isLoadingMatches}
                onClose={closeMatches}
              />
            </section>
          )}

          <h2 className="section-title">Players</h2>
          {isLoading ? (
            <p>Loading profiles…</p>
          ) : (
            <ProfileList
              profiles={profiles}
              onFindMatches={handleFindMatches}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </section>
      </main>
    </>
  );
}
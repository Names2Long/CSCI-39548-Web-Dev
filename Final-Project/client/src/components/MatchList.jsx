/*
Ishraq Chowdhury
File: MatchList.jsx
December 14, 2026
Shows the matchmaking results for one player: their best duo partners with a score and reasons for each
*/

import ProfileCard from "./ProfileCard.jsx";

export default function MatchList({ player, matches, isLoading, onClose }) {
  return (
    <>
      <div className="matches-header">
        <h2 className="section-title">Top matches for {player.riotId}</h2>
        <button type="button" className="button button-secondary" onClick={onClose}>
          Close
        </button>
      </div>

      {isLoading && <p>Finding your DUQ…</p>}

      {!isLoading && matches.length === 0 && (
        <p className="empty-message">
          No compatible players yet. A match needs the same region, a different main position, and
          a rank within one tier.
        </p>
      )}

      <div className="profile-grid">
        {matches.map((match) => (
          <ProfileCard key={match.profile.id} profile={match.profile} match={match} />
        ))}
      </div>
    </>
  );
}
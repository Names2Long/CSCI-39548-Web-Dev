/*
Ishraq Chowdhury
File: ProfileCard.jsx
December 14, 2026
Displays one player profile as a card; buttons appear only for actions passed in, and match results show a score and reasons
*/

import { formatLabel, formatRank } from "../profileOptions.js";

export default function ProfileCard({ profile, match, onFindMatches, onEdit, onDelete }) {
  const hasActions = onFindMatches || onEdit || onDelete;

  return (
    <article className="profile-card">
      <header className="profile-card-header">
        <h3 className="profile-card-name">{profile.riotId}</h3>
        <span className="position-badge">{formatLabel(profile.mainPosition)}</span>
      </header>

      {/* Only shown when this card is a matchmaking result */}
      {match && (
        <div className="match-summary">
          <p className="match-score">{match.score}% match</p>
          <ul className="match-reasons">
            {match.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      <dl className="profile-stats">
        <div className="profile-stat">
          <dt>Rank</dt>
          <dd>{formatRank(profile.tier, profile.division)}</dd>
        </div>
        <div className="profile-stat">
          <dt>Region</dt>
          <dd>{profile.region}</dd>
        </div>
        <div className="profile-stat">
          <dt>Avg KDA</dt>
          <dd>{profile.averageKda}</dd>
        </div>
      </dl>

      {hasActions && (
        <div className="profile-card-actions">
          {onFindMatches && (
            <button
              type="button"
              className="button button-primary button-full"
              onClick={() => onFindMatches(profile)}
              aria-label={`Find duo matches for ${profile.riotId}`}
            >
              Find my DUQ
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => onEdit(profile)}
              aria-label={`Edit ${profile.riotId}`}
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="button button-danger"
              onClick={() => onDelete(profile)}
              aria-label={`Delete ${profile.riotId}`}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
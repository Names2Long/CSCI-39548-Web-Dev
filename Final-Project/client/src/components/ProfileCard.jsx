/*
Ishraq Chowdhury
File: ProfileCard.jsx
December 14, 2026
Displays one player profile as a card with its KDA rating for its role; buttons appear only for actions passed in, and match results show a score, reasons, and a Most Compatible label for the top match
*/

import { formatLabel, formatRank } from "../profileOptions.js";

export default function ProfileCard({
  profile,
  match,
  isMostCompatible = false,
  onFindMatches,
  onEdit,
  onDelete,
}) {
  const hasActions = onFindMatches || onEdit || onDelete;

  // The top match gets a gold ring, like Hinge's Most Compatible pick
  const cardClassName = isMostCompatible ? "profile-card most-compatible-card" : "profile-card";

  return (
    <article className={cardClassName}>
      <header className="profile-card-header">
        <h3 className="profile-card-name">{profile.riotId}</h3>
        <span className="position-badge">{formatLabel(profile.mainPosition)}</span>
      </header>

      {/* Only shown when this card is a matchmaking result */}
      {match && (
        <div className="match-summary">
          {isMostCompatible && <p className="most-compatible-label">Most Compatible</p>}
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
          {/* The server rates the KDA against the player's role, shown like "Average for Support" */}
          {profile.kdaTier && (
            <dd className="kda-tier">
              {profile.kdaTier} for {formatLabel(profile.mainPosition)}
            </dd>
          )}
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
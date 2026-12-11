/*
Ishraq Chowdhury
File: ProfileCard.jsx
December 14, 2026
Displays one player profile as a card with Edit and Delete buttons
*/

import { formatLabel, formatRank } from "../profileOptions.js";

export default function ProfileCard({ profile, onEdit, onDelete }) {
  return (
    <article className="profile-card">
      <header className="profile-card-header">
        <h3 className="profile-card-name">{profile.riotId}</h3>
        <span className="position-badge">{formatLabel(profile.mainPosition)}</span>
      </header>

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

      <div className="profile-card-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={() => onEdit(profile)}
          aria-label={`Edit ${profile.riotId}`}
        >
          Edit
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={() => onDelete(profile)}
          aria-label={`Delete ${profile.riotId}`}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
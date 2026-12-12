/*
Ishraq Chowdhury
File: ProfileList.jsx
December 14, 2026
Shows every saved profile as a grid of cards, or a message when there are none
*/

import ProfileCard from "./ProfileCard.jsx";

export default function ProfileList({ profiles, onFindMatches, onEdit, onDelete }) {
  if (profiles.length === 0) {
    return <p className="empty-message">No profiles yet. Create the first one!</p>;
  }

  return (
    <div className="profile-grid">
      {profiles.map((profile) => (
        <ProfileCard
          key={profile.id}
          profile={profile}
          onFindMatches={onFindMatches}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
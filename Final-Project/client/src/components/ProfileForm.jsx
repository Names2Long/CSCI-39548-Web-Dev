/*
Ishraq Chowdhury
File: ProfileForm.jsx
December 14, 2026
Form for creating a new player profile or editing an existing one
*/

import { useState } from "react";
import {
  apexTiers,
  formatLabel,
  positionOptions,
  regionOptions,
  tierOptions,
} from "../profileOptions.js";

// Starting values for a brand new profile (form inputs always hold strings)
const emptyForm = {
  riotId: "",
  region: "NA",
  tier: "GOLD",
  division: "4",
  averageKda: "",
  mainPosition: "TOP",
};

// Turns a saved profile into form values
function toFormValues(profile) {
  return {
    riotId: profile.riotId,
    region: profile.region,
    tier: profile.tier,
    division: profile.division ? String(profile.division) : "4",
    averageKda: String(profile.averageKda),
    mainPosition: profile.mainPosition,
  };
}

export default function ProfileForm({ profileToEdit, onSave, onCancel }) {
  const isEditing = Boolean(profileToEdit);
  const [formValues, setFormValues] = useState(
    isEditing ? toFormValues(profileToEdit) : emptyForm
  );
  const [isSaving, setIsSaving] = useState(false);

  // Master, Grandmaster, and Challenger have no division, so that field is hidden
  const isApexTier = apexTiers.includes(formValues.tier);

  // One handler for every input: each input's name attribute says which field changed
  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues({ ...formValues, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);

    // Convert the form's strings into the types the API expects
    const profileData = {
      ...formValues,
      riotId: formValues.riotId.trim(),
      division: isApexTier ? null : Number(formValues.division),
      averageKda: Number(formValues.averageKda),
    };

    const wasSaved = await onSave(profileData);
    setIsSaving(false);
    if (wasSaved && !isEditing) {
      setFormValues(emptyForm);
    }
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <h2 className="section-title">{isEditing ? "Edit Profile" : "Create Your Profile"}</h2>

      <label className="form-field">
        Riot ID
        <input
          name="riotId"
          value={formValues.riotId}
          onChange={handleChange}
          placeholder="PlayerName#NA1"
          pattern=".+#.+"
          title="Use the format Name#TAG"
          required
        />
      </label>

      <label className="form-field">
        Server region
        <select name="region" value={formValues.region} onChange={handleChange}>
          {regionOptions.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </label>

      <div className="form-row">
        <label className="form-field">
          Rank tier
          <select name="tier" value={formValues.tier} onChange={handleChange}>
            {tierOptions.map((tier) => (
              <option key={tier} value={tier}>
                {formatLabel(tier)}
              </option>
            ))}
          </select>
        </label>

        {!isApexTier && (
          <label className="form-field">
            Division
            <select name="division" value={formValues.division} onChange={handleChange}>
              <option value="4">IV</option>
              <option value="3">III</option>
              <option value="2">II</option>
              <option value="1">I</option>
            </select>
          </label>
        )}
      </div>

      <div className="form-row">
        <label className="form-field">
          Average KDA
          <input
            name="averageKda"
            type="number"
            min="0"
            step="0.01"
            value={formValues.averageKda}
            onChange={handleChange}
            placeholder="2.8"
            required
          />
        </label>

        <label className="form-field">
          Main position
          <select name="mainPosition" value={formValues.mainPosition} onChange={handleChange}>
            {positionOptions.map((position) => (
              <option key={position} value={position}>
                {formatLabel(position)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={isSaving}>
          {isSaving ? "Saving…" : isEditing ? "Save Changes" : "Create Profile"}
        </button>
        {isEditing && (
          <button type="button" className="button button-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
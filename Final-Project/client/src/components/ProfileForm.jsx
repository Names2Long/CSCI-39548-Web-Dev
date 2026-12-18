/*
Ishraq Chowdhury
File: ProfileForm.jsx
December 14, 2026
Form for creating a new player profile or editing an existing one, with a button that imports rank, KDA, and main role from the Riot API
*/

import { useState } from "react";
import { importFromRiot } from "../api.js";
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

// Builds the message shown after an import, including anything the player still has to fill in
function describeImport(player) {
  const parts = [];
  if (player.gamesCounted > 0) {
    parts.push(`Imported from your last ${player.gamesCounted} ranked games.`);
  } else {
    parts.push("No recent ranked games found, so enter your KDA and main position by hand.");
  }
  if (!player.tier) {
    parts.push("No solo/duo rank found, so pick your rank by hand.");
  }
  parts.push("Check the values, then save.");
  return parts.join(" ");
}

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
  const [isImporting, setIsImporting] = useState(false);
  // The result of the last import: { text, isError }, or null before any import
  const [importMessage, setImportMessage] = useState(null);

  // Master, Grandmaster, and Challenger have no division, so that field is hidden
  const isApexTier = apexTiers.includes(formValues.tier);

  // One handler for every input: each input's name attribute says which field changed
  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues({ ...formValues, [name]: value });
  }

  // Fills in rank, KDA, and main role from the player's Riot account.
  // Nothing is saved until they click Create Profile or Save Changes.
  async function handleImport() {
    setIsImporting(true);
    setImportMessage(null);
    try {
      const player = await importFromRiot(formValues.riotId.trim(), formValues.region);
      // Only replace the values Riot actually had; the rest stay as they were
      setFormValues((currentValues) => ({
        ...currentValues,
        riotId: player.riotId,
        tier: player.tier ?? currentValues.tier,
        division: player.division ? String(player.division) : currentValues.division,
        averageKda: player.averageKda !== null ? String(player.averageKda) : currentValues.averageKda,
        mainPosition: player.mainPosition ?? currentValues.mainPosition,
      }));
      setImportMessage({ text: describeImport(player), isError: false });
    } catch (error) {
      setImportMessage({ text: error.message, isError: true });
    }
    setIsImporting(false);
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

      <div className="import-row">
        <button
          type="button"
          className="button button-secondary"
          onClick={handleImport}
          disabled={isImporting}
        >
          {isImporting ? "Importing…" : "Import from Riot"}
        </button>
        <p className="import-hint">Fills in your rank, KDA, and main role from recent ranked games</p>
      </div>

      {importMessage && (
        <p className={importMessage.isError ? "import-message import-error" : "import-message"}>
          {importMessage.text}
        </p>
      )}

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
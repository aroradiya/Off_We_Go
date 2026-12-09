import { useState } from "react";

// The small form used both for adding a new activity and for editing an existing one.
// "initial" is empty when adding, and the activity when editing.
export default function ActivityForm({ initial = {}, onSave, onCancel }) {
  const [time, setTime] = useState(initial.time || "");
  const [name, setName] = useState(initial.name || "");
  const [description, setDescription] = useState(initial.description || "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!name.trim()) {
      setError("Please enter a name for the activity.");
      return;
    }
    onSave({ time, name: name.trim(), description: description.trim() });
  }

  return (
    <div className="activity-form">
      <input
        className="activity-input activity-input-time"
        type="time"
        aria-label="Time"
        value={time}
        onChange={(event) => setTime(event.target.value)}
      />
      <input
        className="activity-input"
        type="text"
        placeholder="What are you doing?"
        aria-label="Activity name"
        maxLength={100}
        value={name}
        onChange={(event) => setName(event.target.value)}
        autoFocus
      />
      <input
        className="activity-input"
        type="text"
        placeholder="Details (optional)"
        aria-label="Details"
        maxLength={300}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />

      {error && <p className="activity-error" role="alert" style={{ color: "#b91c1c", fontSize: 13 }}>{error}</p>}

      <div className="activity-form-buttons">
        <button type="button" className="small-btn primary" onClick={handleSave}>Save</button>
        <button type="button" className="small-btn" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
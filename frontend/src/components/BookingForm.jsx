import { useState } from "react";
import { useAuth } from "../context/auth";
import { BOOKING_TYPES, CURRENCIES, STATUS_LABELS } from "../utils/bookings";
import { userCurrency } from "../utils/userPrefs";

// The form for adding a booking (existing = null) or editing one.
// onSave receives the cleaned data and returns a promise; if it fails, the message shows here.
export default function BookingForm({ existing, initialType, onSave, onCancel }) {
  const { user } = useAuth();

  // All the fields live in ONE state object. Cost is kept as text while typing.
  const [form, setForm] = useState({
    type: existing?.type || initialType || "flight",
    title: existing?.title || "",
    provider: existing?.provider || "",
    confirmationNumber: existing?.confirmationNumber || "",
    startDate: existing?.startDate || "",
    endDate: existing?.endDate || "",
    cost: existing && existing.cost > 0 ? String(existing.cost) : "",
    currency: existing?.currency || userCurrency(user), // new bookings start with the currency chosen in Settings
    status: existing?.status || "booked",
    notes: existing?.notes || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // One handler for every input: the input's name is the field's name in "form"
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Labels and hints change with the type (flight: departure/arrival, stay: check-in/check-out)
  const info = BOOKING_TYPES[form.type];

  async function handleSave() {
    const data = {
      ...form,
      title: form.title.trim(),
      provider: form.provider.trim(),
      confirmationNumber: form.confirmationNumber.trim(),
      notes: form.notes.trim(),
      cost: form.cost === "" ? 0 : Number(form.cost),
      currency: (form.currency.trim() || "INR").toUpperCase(),
    };

    if (!data.title) return setError("Please say what this booking is.");
    if (!data.startDate) return setError("Please choose a date.");
    if (data.endDate && data.endDate < data.startDate) return setError("The end date cannot be before the start date.");
    if (!(data.cost >= 0)) return setError("Cost must be a number that is zero or more.");
    if (!/^[A-Z]{3}$/.test(data.currency)) return setError("Currency should be a 3-letter code like INR or USD.");

    setError("");
    setSaving(true);
    try {
      await onSave(data); // the panel closes the form when this succeeds
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="booking-form">
      <h3>{existing ? "Edit booking" : "Add a booking"}</h3>

      <div className="booking-form-grid">
        <label className="booking-field">
          <span>Type</span>
          <select className="activity-input" name="type" value={form.type} onChange={handleChange}>
            {Object.entries(BOOKING_TYPES).map(([key, type]) => (
              <option key={key} value={key}>{type.icon} {type.label}</option>
            ))}
          </select>
        </label>

        <label className="booking-field">
          <span>What is it?</span>
          <input className="activity-input" type="text" name="title" maxLength={100} placeholder={info.titleHint} value={form.title} onChange={handleChange} autoFocus />
        </label>

        <label className="booking-field">
          <span>Provider</span>
          <input className="activity-input" type="text" name="provider" maxLength={100} placeholder="Airline, hotel or website" value={form.provider} onChange={handleChange} />
        </label>

        <label className="booking-field">
          <span>Confirmation / reference</span>
          <input className="activity-input" type="text" name="confirmationNumber" maxLength={50} placeholder="PNR or booking reference" value={form.confirmationNumber} onChange={handleChange} />
        </label>

        <label className="booking-field">
          <span>{info.startLabel}</span>
          <input className="activity-input" type="date" name="startDate" value={form.startDate} onChange={handleChange} />
        </label>

        <label className="booking-field">
          <span>{info.endLabel}</span>
          <input className="activity-input" type="date" name="endDate" value={form.endDate} onChange={handleChange} />
        </label>

        <label className="booking-field">
          <span>Cost</span>
          <input className="activity-input" type="number" name="cost" min="0" step="any" placeholder="0" value={form.cost} onChange={handleChange} />
        </label>

        <label className="booking-field">
          <span>Currency</span>
          <input className="activity-input" type="text" name="currency" maxLength={3} list="currencyOptions" value={form.currency} onChange={handleChange} />
          <datalist id="currencyOptions">
            {CURRENCIES.map((code) => <option key={code} value={code} />)}
          </datalist>
        </label>

        <label className="booking-field">
          <span>Status</span>
          <select className="activity-input" name="status" value={form.status} onChange={handleChange}>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>

        <label className="booking-field wide">
          <span>Notes</span>
          <textarea className="activity-input" name="notes" maxLength={500} rows={2} placeholder="Anything worth remembering (optional)" value={form.notes} onChange={handleChange} />
        </label>
      </div>

      {error && <p role="alert" style={{ color: "#b91c1c", fontSize: 14, margin: "10px 0" }}>{error}</p>}

      <div className="activity-form-buttons">
        <button type="button" className="small-btn primary" disabled={saving} onClick={handleSave}>
          {existing ? "Save changes" : "Add booking"}
        </button>
        <button type="button" className="small-btn" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
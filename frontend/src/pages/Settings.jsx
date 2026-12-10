import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword, deleteAccount, exportMyData, updateSettings } from "../api/client";
import { useAuth } from "../context/auth";
import usePageStyles from "../hooks/usePageStyles";
import profileCss from "../styles/profile.css?inline";
import settingsCss from "../styles/settings.css?inline";
import { CURRENCIES } from "../utils/bookings";
import { currencySymbol, userCurrency, userTemperatureUnit } from "../utils/userPrefs";

// ---------- Default currency and temperature unit (saved as soon as you change them) ----------

function AppPreferences({ user, updateUser }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  const currency = userCurrency(user);
  const unit = userTemperatureUnit(user);

  async function save(changes) {
    setBusy(true);
    setMessage({ text: "Saving...", isError: false });
    try {
      updateUser(await updateSettings(changes));
      setMessage({ text: "Saved", isError: false });
    } catch (error) {
      setMessage(error.status === 401 ? { text: "", isError: false } : { text: error.message, isError: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pf-card">
      <h2>Preferences</h2>
      <p className="pf-sub">These apply across the whole app and are saved as soon as you change them.</p>

      <label className="pf-field">
        <span>Default currency</span>
        <select value={currency} disabled={busy} onChange={(event) => save({ currency: event.target.value })}>
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code} ({currencySymbol(code)})
            </option>
          ))}
        </select>
        <small>Used for new trips and bookings. Existing ones keep the currency they were saved with.</small>
      </label>

      <div className="pf-field">
        <span className="st-segment-label">Temperature unit</span>
        <div className="st-segment">
          <button
            type="button"
            className={unit === "celsius" ? "selected" : ""}
            aria-pressed={unit === "celsius"}
            disabled={busy}
            onClick={() => unit !== "celsius" && save({ temperatureUnit: "celsius" })}
          >
            °C Celsius
          </button>
          <button
            type="button"
            className={unit === "fahrenheit" ? "selected" : ""}
            aria-pressed={unit === "fahrenheit"}
            disabled={busy}
            onClick={() => unit !== "fahrenheit" && save({ temperatureUnit: "fahrenheit" })}
          >
            °F Fahrenheit
          </button>
        </div>
        <small>Shown in the weather on your trip cards.</small>
      </div>

      <p className={"photo-status st-saved" + (message.isError ? " error" : "")}>{message.text}</p>
    </section>
  );
}

// ---------- Change password ----------

function ChangePassword() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  async function handleSubmit(event) {
    event.preventDefault();

    if (!current || !next || !again) return setMessage({ text: "Please fill in all three fields.", isError: true });
    if (next.length < 6) return setMessage({ text: "The new password must be at least 6 characters.", isError: true });
    if (next !== again) return setMessage({ text: "The new passwords do not match.", isError: true });
    if (next === current) return setMessage({ text: "Please choose a password different from the current one.", isError: true });

    setSaving(true);
    setMessage({ text: "", isError: false });
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setAgain("");
      setMessage({ text: "Password changed", isError: false });
    } catch (error) {
      if (error.status !== 401) setMessage({ text: error.message, isError: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="pf-card">
      <h2>Change password</h2>
      <p className="pf-sub">Use at least 6 characters.</p>

      <form onSubmit={handleSubmit}>
        <label className="pf-field">
          <span>Current password</span>
          <input type="password" autoComplete="current-password" value={current} onChange={(event) => setCurrent(event.target.value)} />
        </label>

        <div className="pf-row">
          <label className="pf-field">
            <span>New password</span>
            <input type="password" autoComplete="new-password" value={next} onChange={(event) => setNext(event.target.value)} />
          </label>

          <label className="pf-field">
            <span>Repeat new password</span>
            <input type="password" autoComplete="new-password" value={again} onChange={(event) => setAgain(event.target.value)} />
          </label>
        </div>

        <div className="pf-actions">
          <button type="submit" className="photo-btn primary" disabled={saving}>
            {saving ? "Changing..." : "Change password"}
          </button>
          <span className={"photo-status" + (message.isError ? " error" : "")}>{message.text}</span>
        </div>
      </form>
    </section>
  );
}

// ---------- Download my data ----------

function YourData() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  async function handleDownload() {
    setBusy(true);
    setMessage({ text: "Preparing your file...", isError: false });
    try {
      const data = await exportMyData();

      // Turn the data into a file in the browser and "click" a download link for it
      const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "offwego-my-data-" + new Date().toLocaleDateString("en-CA") + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setMessage({ text: "Your file has been downloaded", isError: false });
    } catch (error) {
      if (error.status !== 401) setMessage({ text: error.message, isError: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pf-card">
      <h2>Your data</h2>
      <p className="pf-sub">
        Download a copy of your profile, preferences, wishlist, trips, itineraries and bookings as one file.
      </p>

      <div className="pf-actions">
        <button type="button" className="photo-btn primary" disabled={busy} onClick={handleDownload}>
          Download my data
        </button>
        <span className={"photo-status" + (message.isError ? " error" : "")}>{message.text}</span>
      </div>
    </section>
  );
}

// ---------- Delete account ----------

function DeleteAccount({ onDeleted }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const ready = password.length > 0 && typed === "DELETE";

  function close() {
    setOpen(false);
    setPassword("");
    setTyped("");
    setError("");
  }

  async function handleDelete(event) {
    event.preventDefault();
    if (!ready) return;

    setBusy(true);
    setError("");
    try {
      await deleteAccount(password);
      onDeleted(); // the account is gone: log out and leave
    } catch (err) {
      if (err.status !== 401) setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="pf-card st-danger">
      <h2>Delete account</h2>
      <p className="pf-sub">Permanently remove your account and everything in it.</p>

      {!open && (
        <button type="button" className="photo-btn danger" onClick={() => setOpen(true)}>
          Delete my account
        </button>
      )}

      {open && (
        <form onSubmit={handleDelete}>
          <div className="st-warning">
            This cannot be undone. Deleting your account permanently removes:
            <ul>
              <li>your trips, itineraries and cover photos</li>
              <li>your bookings and their documents</li>
              <li>your wishlist, profile photo and preferences</li>
            </ul>
            You may want to download your data first.
          </div>

          <label className="pf-field">
            <span>Your password</span>
            <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>

          <label className="pf-field">
            <span>Type DELETE to confirm</span>
            <input type="text" autoComplete="off" value={typed} onChange={(event) => setTyped(event.target.value)} />
          </label>

          {error && <p className="photo-status error" role="alert" style={{ marginTop: 0 }}>{error}</p>}

          <div className="st-buttons">
            <button type="button" className="photo-btn" disabled={busy} onClick={close}>Cancel</button>
            <button type="submit" className="photo-btn st-delete" disabled={!ready || busy}>
              {busy ? "Deleting..." : "Permanently delete my account"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

// ---------- The page ----------

export default function Settings() {
  usePageStyles([profileCss, settingsCss]); // the cards and buttons come from profile.css

  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  function leave(to) {
    logout();
    navigate(to, { replace: true });
  }

  if (!user) return null; // ProtectedRoute makes sure this does not happen

  return (
    <section className="dashboard-content">
      <div className="welcome-section">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and how OffWeGo works for you.</p>
        </div>
      </div>

      <AppPreferences user={user} updateUser={updateUser} />
      <ChangePassword />
      <YourData />

      <section className="pf-card">
        <h2>Log out</h2>
        <p className="pf-sub">Sign out of OffWeGo on this device.</p>
        <button type="button" className="photo-btn" onClick={() => leave("/login")}>
          Log out
        </button>
      </section>

      <DeleteAccount onDeleted={() => leave("/")} />
    </section>
  );
}
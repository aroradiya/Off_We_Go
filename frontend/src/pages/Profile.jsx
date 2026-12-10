import { useRef, useState } from "react";
import { deleteAvatar, updateProfile, uploadAvatar } from "../api/client";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/auth";
import useAllBookings from "../hooks/useAllBookings";
import usePageStyles from "../hooks/usePageStyles";
import useWishlist from "../hooks/useWishlist";
import profileCss from "../styles/profile.css?inline";
import { INTERESTS } from "../utils/interests";
import { travelStats } from "../utils/stats";
import { userPreferences } from "../utils/userPrefs";

// ---------- Account details: editable name, read-only email ----------

function AccountDetails({ user, updateUser }) {
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  const trimmed = name.trim();
  const changed = trimmed !== user.name;

  async function handleSave(event) {
    event.preventDefault();

    if (trimmed.length < 2 || trimmed.length > 60) {
      return setMessage({ text: "Name must be between 2 and 60 characters.", isError: true });
    }

    setSaving(true);
    setMessage({ text: "", isError: false });
    try {
      updateUser(await updateProfile({ name: trimmed }));
      setMessage({ text: "Name updated", isError: false });
    } catch (error) {
      if (error.status !== 401) setMessage({ text: error.message, isError: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="pf-card">
      <h2>Account details</h2>
      <p className="pf-sub">Your name appears in the sidebar and on your dashboard.</p>

      <form onSubmit={handleSave}>
        <label className="pf-field">
          <span>Name</span>
          <input type="text" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} />
        </label>

        <label className="pf-field">
          <span>Email</span>
          <input type="email" value={user.email} readOnly disabled />
          <small>Your email is what you log in with, so it cannot be changed.</small>
        </label>

        <div className="pf-actions">
          <button type="submit" className="photo-btn primary" disabled={!changed || saving}>
            {saving ? "Saving..." : "Save name"}
          </button>
          <span className={"photo-status" + (message.isError ? " error" : "")}>{message.text}</span>
        </div>
      </form>
    </section>
  );
}

// ---------- Travel statistics, worked out from the user's own trips and bookings ----------

function TravelStats() {
  const { status, trips, bookings } = useAllBookings();
  const { slugs } = useWishlist();

  let content;
  if (status === "loading") {
    content = <p className="pf-sub">Loading your statistics...</p>;
  } else if (status === "error") {
    content = <p className="pf-sub">Your statistics could not be loaded right now.</p>;
  } else {
    const stats = travelStats(trips, bookings, slugs.length);
    const tiles = [
      [stats.totalTrips, "Total trips"],
      [stats.completedTrips, "Completed trips"],
      [stats.ongoingAndUpcoming, "Ongoing & upcoming"],
      [stats.daysTravelled, "Days travelled"],
      [stats.placesVisited, "Places visited"],
      [stats.bookings, "Bookings"],
      [stats.totalBooked, "Total booked"],
      [stats.wishlist, "Wishlist"],
    ];

    content = (
      <div className="pf-stats">
        {tiles.map(([value, label]) => (
          <div className="pf-stat" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className="pf-card">
      <h2>Travel statistics</h2>
      <p className="pf-sub">Days and places count your completed trips. Cancelled bookings are left out.</p>
      {content}
    </section>
  );
}

// ---------- Travel preferences: the trip planner starts from these ----------

function TravelPreferences({ user, updateUser }) {
  const saved = userPreferences(user);

  const [interests, setInterests] = useState(saved.interests);
  const [adults, setAdults] = useState(String(saved.adults));
  const [children, setChildren] = useState(String(saved.children));
  const [homeCity, setHomeCity] = useState(saved.homeCity);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  function toggleInterest(name) {
    setInterests(interests.includes(name) ? interests.filter((item) => item !== name) : [...interests, name]);
  }

  async function handleSave(event) {
    event.preventDefault();

    const adultCount = Number(adults);
    const childCount = Number(children);

    if (!Number.isInteger(adultCount) || adultCount < 1 || adultCount > 50) {
      return setMessage({ text: "Adults must be a whole number from 1 to 50.", isError: true });
    }
    if (!Number.isInteger(childCount) || childCount < 0 || childCount > 50) {
      return setMessage({ text: "Children must be a whole number from 0 to 50.", isError: true });
    }

    setSaving(true);
    setMessage({ text: "", isError: false });
    try {
      updateUser(
        await updateProfile({
          preferences: { interests, adults: adultCount, children: childCount, homeCity: homeCity.trim() },
        })
      );
      setMessage({ text: "Preferences saved", isError: false });
    } catch (error) {
      if (error.status !== 401) setMessage({ text: error.message, isError: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="pf-card">
      <h2>Travel preferences</h2>
      <p className="pf-sub">New trips start from these, so you do not have to enter them every time.</p>

      <form onSubmit={handleSave}>
        <label className="pf-field">
          <span>Home city</span>
          <input
            type="text"
            value={homeCity}
            maxLength={100}
            placeholder="e.g. Rajpura"
            onChange={(event) => setHomeCity(event.target.value)}
          />
        </label>

        <div className="pf-field">
          <span>Favourite interests</span>
          <div className="pf-chips">
            {INTERESTS.map(([name, icon]) => (
              <button
                type="button"
                key={name}
                className={"pf-chip" + (interests.includes(name) ? " selected" : "")}
                aria-pressed={interests.includes(name)}
                onClick={() => toggleInterest(name)}
              >
                {icon} {name}
              </button>
            ))}
          </div>
        </div>

        <div className="pf-row">
          <label className="pf-field">
            <span>Usual number of adults</span>
            <input type="number" min="1" max="50" value={adults} onChange={(event) => setAdults(event.target.value)} />
          </label>

          <label className="pf-field">
            <span>Usual number of children</span>
            <input type="number" min="0" max="50" value={children} onChange={(event) => setChildren(event.target.value)} />
          </label>
        </div>

        <div className="pf-actions">
          <button type="submit" className="photo-btn primary" disabled={saving}>
            {saving ? "Saving..." : "Save preferences"}
          </button>
          <span className={"photo-status" + (message.isError ? " error" : "")}>{message.text}</span>
        </div>
      </form>
    </section>
  );
}

// ---------- The page ----------

export default function Profile() {
  usePageStyles([profileCss]);

  // The user comes from the login state. updateUser puts the new user back there,
  // so the picture and name in the sidebar change together with this page.
  const { user, updateUser } = useAuth();

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });
  const [confirmOpen, setConfirmOpen] = useState(false);

  // A hidden <input type="file">. The "Change photo" button clicks it for us.
  const fileInput = useRef(null);

  const avatarUrl = user?.avatar?.url;
  const hasPhoto = Boolean(avatarUrl);
  // only trust https pictures, like the old site did
  const showPicture = hasPhoto && avatarUrl.startsWith("https://");

  function showStatus(text, isError = false) {
    setMessage({ text, isError });
  }

  // 401 means the login ran out. client.js already logs the user out and
  // the app returns to /login, so there is nothing to show.
  function showError(error) {
    if (error.status !== 401) showStatus(error.message, true);
  }

  async function handleFileChosen(event) {
    const file = event.target.files[0];
    if (!file) return;

    setBusy(true);
    showStatus("Uploading...");

    try {
      updateUser(await uploadAvatar(file));
      showStatus("Photo updated");
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
      // reset, so choosing the same file again still triggers onChange
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function handleRemove() {
    setConfirmOpen(false);
    setBusy(true);
    showStatus("Removing...");

    try {
      updateUser(await deleteAvatar());
      showStatus("Photo removed");
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  if (!user) return null; // ProtectedRoute makes sure this does not happen

  return (
    <section className="dashboard-content">
      <div className="welcome-section">
        <div>
          <h1>Your profile</h1>
          <p>Your details, travel statistics and preferences.</p>
        </div>
      </div>

      <section className="profile-card">
        <div className="profile-photo">
          {showPicture ? <img src={avatarUrl} alt={user.name} /> : String(user.name).charAt(0).toUpperCase()}
        </div>

        <div className="profile-details">
          <h2>{user.name}</h2>
          <p className="profile-email">{user.email}</p>

          <div className="profile-actions">
            <button
              type="button"
              className="photo-btn primary"
              disabled={busy}
              onClick={() => fileInput.current.click()}
            >
              Change photo
            </button>

            {hasPhoto && (
              <button
                type="button"
                className="photo-btn danger"
                disabled={busy}
                onClick={() => setConfirmOpen(true)}
              >
                Remove photo
              </button>
            )}

            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={handleFileChosen}
            />
          </div>

          <p className={"photo-status" + (message.isError ? " error" : "")}>{message.text}</p>
          <p className="photo-hint">JPG, PNG or WebP, up to 5 MB.</p>
        </div>
      </section>

      {/* "key" gives each form a fresh start if a different account is ever shown */}
      <AccountDetails key={user._id + "-account"} user={user} updateUser={updateUser} />
      <TravelStats />
      <TravelPreferences key={user._id + "-prefs"} user={user} updateUser={updateUser} />

      <ConfirmDialog
        open={confirmOpen}
        message="Remove your profile photo?"
        onConfirm={handleRemove}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}
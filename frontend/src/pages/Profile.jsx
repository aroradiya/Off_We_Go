import { useRef, useState } from "react";
import { deleteAvatar, uploadAvatar } from "../api/client";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/auth";
import usePageStyles from "../hooks/usePageStyles";
import profileCss from "../styles/profile.css?inline";

export default function Profile() {
  usePageStyles([profileCss]);

  // The user comes from the login state. updateUser puts the new user back there,
  // so the picture in the top-right corner changes together with this page.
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
          <p>Your account details and profile photo.</p>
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

      <ConfirmDialog
        open={confirmOpen}
        message="Remove your profile photo?"
        onConfirm={handleRemove}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}

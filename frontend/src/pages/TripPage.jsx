import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteTrip, getTrip, uploadTripCover } from "../api/trips";
import ConfirmDialog from "../components/ConfirmDialog";
import BookingsPanel from "../components/BookingsPanel";
import ItineraryPanel from "../components/ItineraryPanel";
import useBookings from "../hooks/useBookings";
import usePageStyles from "../hooks/usePageStyles";
import confirmCss from "../styles/confirm.css?inline";
import readonlyCss from "../styles/readonly.css?inline";
import tripCss from "../styles/trip.css?inline";
import { isTripCompleted } from "../utils/completed";
import { showBudget, showDate } from "../utils/tripPlan";

export default function TripPage() {
  // confirm.css is the look of the "Are you sure?" box (it was only loaded on the Profile page before)
  usePageStyles([tripCss, confirmCss, readonlyCss]);

  const { id } = useParams();
  const navigate = useNavigate();

  // The reply is stored with the id it belongs to (same trick as the Destination page)
  const [result, setResult] = useState({ id: null, trip: null, error: "" });
  const [tab, setTab] = useState("itinerary");
  const [askDelete, setAskDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [coverStatus, setCoverStatus] = useState("");
  const coverInput = useRef(null);
  const bookingState = useBookings(id); // lives here so the tab title can show the count

  useEffect(() => {
    let cancelled = false;

    getTrip(id)
      .then((trip) => !cancelled && setResult({ id, trip, error: "" }))
      .catch((err) => !cancelled && setResult({ id, trip: null, error: err.message }));

    return () => {
      cancelled = true;
    };
  }, [id]);

  const current = result.id === id ? result : null;
  const trip = current?.trip;

  async function handleDelete() {
    setAskDelete(false);
    setBusy(true);
    try {
      await deleteTrip(id);
      navigate("/trips", { state: { message: "Trip deleted." } });
    } catch (err) {
      setCoverStatus(err.message);
      setBusy(false);
    }
  }

  async function handleCover(event) {
    const file = event.target.files[0];
    if (!file) return;

    setBusy(true);
    setCoverStatus("Uploading...");
    try {
      await uploadTripCover(id, file);
      setCoverStatus("Cover photo updated");
    } catch (err) {
      setCoverStatus(err.message);
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  if (current?.error) {
    return (
      <div className="itinerary-page">
        <Link to="/trips" className="back-link">← Back to My Trips</Link>
        <div className="trip-details"><p>{current.error}</p></div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="itinerary-page">
        <p>Loading your trip...</p>
      </div>
    );
  }

  // A completed trip is a read-only record: it can be viewed and deleted, not changed
  const completed = isTripCompleted(trip);

  return (
    <div className="itinerary-page">
      <Link to="/trips" className="back-link">← Back to My Trips</Link>

      <h1>{trip.destination}</h1>
      <p>{showDate(trip.startDate)} - {showDate(trip.endDate)}</p>

      <div className="trip-details">
        <p><strong>Travellers:</strong> {trip.adults} Adults · {trip.children} Children</p>
        <p><strong>Budget:</strong> {showBudget(trip)}</p>
        <p><strong>Interests:</strong> {trip.interests.length > 0 ? trip.interests.join(", ") : "None"}</p>
        <p><strong>Notes:</strong> {trip.notes || "None"}</p>
      </div>

      {completed && (
        <p className="completed-notice">
          🕓 This trip has been completed. Its records are preserved here for future reference. You can still add or
          replace booking documents.
        </p>
      )}

      <div className="trip-actions">
        {!completed && (
          <Link to={`/trips/${trip.id}/edit`} className="edit-trip-btn">✎ Edit trip</Link>
        )}

        <button type="button" className="delete-trip-btn" disabled={busy} onClick={() => setAskDelete(true)}>
          🗑 Delete trip
        </button>

        {!completed && (
          <>
            <button type="button" className="cover-trip-btn" disabled={busy} onClick={() => coverInput.current.click()}>
              🖼 Change cover photo
            </button>
            <input ref={coverInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleCover} />
          </>
        )}
        <span className="cover-status">{coverStatus}</span>
      </div>

      <section className="itinerary-section">
        <div className="workspace-tabs">
          <button
            type="button"
            className={"workspace-tab" + (tab === "itinerary" ? " active" : "")}
            onClick={() => setTab("itinerary")}
          >
            🗓 Itinerary
          </button>
          <button
            type="button"
            className={"workspace-tab" + (tab === "bookings" ? " active" : "")}
            onClick={() => setTab("bookings")}
          >
            🎫 Bookings {bookingState.bookings.length > 0 && `(${bookingState.bookings.length})`}
          </button>
        </div>

        {/* Both panels stay mounted and one is hidden, so switching tabs never throws away
            what you have just edited in the itinerary. */}
        <div hidden={tab !== "itinerary"}>
          <ItineraryPanel trip={trip} readOnly={completed} />
        </div>

        <div hidden={tab !== "bookings"}>
          <BookingsPanel trip={trip} bookingState={bookingState} readOnly={completed} />
        </div>
      </section>

      <ConfirmDialog
        open={askDelete}
        message={
          completed
            ? `Delete your completed trip to ${trip.destination}? Its itinerary, bookings and documents will be removed for good. This cannot be undone.`
            : `Delete your trip to ${trip.destination}? This cannot be undone.`
        }
        confirmText="Yes, delete"
        onConfirm={handleDelete}
        onCancel={() => setAskDelete(false)}
      />
    </div>
  );
}
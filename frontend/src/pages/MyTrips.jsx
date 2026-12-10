import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { listTrips } from "../api/trips";
import usePageStyles from "../hooks/usePageStyles";
import mytripsCss from "../styles/mytrips.css?inline";
import { showBudget, showDate, todayString } from "../utils/tripPlan";
import { tripStatus } from "../utils/trips";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=700&q=85";

function Card({ trip }) {
  const status = tripStatus(trip); // "Ongoing", "Upcoming" or "Completed"

  return (
    <article className="trip-card">
      <Link to={`/trips/${trip.id}`}>
        <div className="trip-image">
          <img src={trip.coverUrl || FALLBACK_COVER} alt={trip.destination} />
          {/* an ongoing trip gets a soft green badge so it stands out */}
          <span
            className="trip-status"
            style={status === "Ongoing" ? { background: "#e2f5e9", color: "#1f7a45", fontWeight: 600 } : undefined}
          >
            {status}
          </span>
        </div>
        <div className="trip-info">
          <h3>{trip.destination}</h3>
          <p className="trip-date">
            {showDate(trip.startDate)} - {showDate(trip.endDate)}
          </p>
          <div className="trip-bottom">
            <span>
              ♟ {trip.adults} Adults · {trip.children} Children
            </span>
            <strong>{showBudget(trip)}</strong>
          </div>
        </div>
      </Link>
      {status !== "Completed" && (
  <Link className="trip-edit" to={`/trips/${trip.id}/edit`}>
    Edit trip
  </Link>
)}
    </article>
  );
}

export default function MyTrips() {
  usePageStyles([mytripsCss]);

  const message = useLocation().state?.message;
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    listTrips()
      .then((data) => active && setTrips(data))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setAttempt((n) => n + 1);
  }

  const today = todayString();
  const groups = [
    { title: "Upcoming Trips", status: "Upcoming", items: (trips || []).filter((t) => t.endDate >= today) },
    { title: "Completed Trips", status: "Completed", items: (trips || []).filter((t) => t.endDate < today) },
  ];

  return (
    <div className="my-trips-page">
      <div className="trips-heading">
        <div>
          <h1>My Trips</h1>
          <p>View and manage all your planned journeys.</p>
        </div>
        <Link className="new-trip" to="/trips/new">
          + Create a Trip
        </Link>
      </div>

      {message && <p className="trips-note">{message}</p>}

      {error && (
        <div className="trips-box">
          <p>{error}</p>
          <button type="button" onClick={retry}>Try again</button>
        </div>
      )}
      {!error && !trips && <div className="trips-box">Loading your trips...</div>}
      {trips?.length === 0 && <div className="trips-box">No trips yet. Create your first one.</div>}

      {groups.map(
        (group) =>
          group.items.length > 0 && (
            <section key={group.status}>
              <h2>{group.title}</h2>
              <div className="trip-grid">
                {group.items.map((trip) => (
                  <Card key={trip.id} trip={trip} />
                ))}
              </div>
            </section>
          )
      )}
    </div>
  );
}
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getDestinations, getTrips } from "../api/client";
import TripCard from "../components/TripCard";
import { useAuth } from "../context/auth";
import usePageStyles from "../hooks/usePageStyles";
import dashboardPageCss from "../styles/dashboard-page.css?inline";
import { planTripPath } from "../utils/destination";
import { currentTrips } from "../utils/trips";

// Used only if the catalog cannot be loaded
const FALLBACK_IDEAS = ["Manali", "Goa", "Dubai", "Paris", "Bali", "Kerala"];

export default function Dashboard() {
  usePageStyles([dashboardPageCss]);

  const { user } = useAuth();
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [errorText, setErrorText] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // add 1 to load the trips again

  // The "Surprise Me" result: { name, path } or null
  const [idea, setIdea] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getTrips()
      .then((list) => {
        if (cancelled) return;
        setTrips(list);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorText(error.message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retry() {
    setStatus("loading");
    setReloadKey((key) => key + 1);
  }

  // Picks a random destination from the real catalog, so "Plan this trip" always works
  async function surpriseMe() {
    try {
      const catalog = await getDestinations();
      if (catalog.length > 0) {
        const pick = catalog[Math.floor(Math.random() * catalog.length)];
        setIdea({ name: pick.name, path: planTripPath(pick) });
        return;
      }
    } catch {
      // fall through to the built-in list
    }
    const name = FALLBACK_IDEAS[Math.floor(Math.random() * FALLBACK_IDEAS.length)];
    setIdea({ name, path: planTripPath({ name }) });
  }

  // ongoing trips first, then the upcoming ones (a trip that has started no longer disappears)
  const current = currentTrips(trips);
  const shown = current.slice(0, 3);

  return (
    <section className="dashboard-content">
      <div className="welcome-section">
        <div>
          <h1>Hello, {user?.name || "Explorer"}! 👋</h1>
          <p>Where do you want to go next?</p>
        </div>

        <button type="button" className="new-trip-btn" onClick={() => navigate("/trips/new")}>
          <span>+</span>
          New Trip
        </button>
      </div>

      <section className="trips-section">
        <h2>Your Trips</h2>

        {status === "loading" && <div className="dash-state">Loading your trips...</div>}

        {status === "error" && (
          <div className="dash-state">
            <p>{errorText}</p>
            <button type="button" className="dash-retry" onClick={retry}>Try again</button>
          </div>
        )}

        {status === "ready" && shown.length === 0 && (
          <div className="dash-state">
            <p>{trips.length === 0 ? "You have no trips yet." : "You have no ongoing or upcoming trips."}</p>
            <Link className="dash-retry" to="/trips/new">Plan a trip</Link>
          </div>
        )}

        {status === "ready" && shown.length > 0 && (
          <div className="trip-grid">
            {shown.map((trip) => <TripCard key={trip.id} trip={trip} />)}
          </div>
        )}

        {status === "ready" && trips.length > 3 && (
          <div className="view-all-container" style={{ display: "block" }}>
            <Link to="/trips" className="view-all-btn">View All Trips →</Link>
          </div>
        )}
      </section>

      <section className="surprise-card">
        <div className="surprise-text">
          <h2>Not sure where to go?</h2>
          <p>Let our AI suggest the perfect destination for you.</p>

          <button type="button" onClick={surpriseMe}>Surprise Me ✨</button>

          {idea && (
            <p className="surprise-result" role="status">
              ✨ OffWeGo suggests: <strong>{idea.name}</strong>{" "}
              <Link to={idea.path}>Plan this trip →</Link>
            </p>
          )}
        </div>

        <div className="surprise-image">🗺️</div>
      </section>
    </section>
  );
}
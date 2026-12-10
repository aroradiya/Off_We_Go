import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getWeather } from "../api/client";
import { useAuth } from "../context/auth";
import { formatDate, todayString, tripStatus, weatherLine } from "../utils/trips";
import { userTemperatureUnit } from "../utils/userPrefs";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=700&q=85";

// One trip on the dashboard. It receives a trip and fetches its own weather line.
export default function TripCard({ trip }) {
  const { user } = useAuth();
  const [weatherData, setWeatherData] = useState(null); // what the server sent (always in °C)
  const status = tripStatus(trip); // "Ongoing", "Upcoming" or "Completed"

  useEffect(() => {
    // no point showing weather for a trip that is already over
    if (trip.endDate < todayString()) return;

    let cancelled = false; // ignore a late reply if the card is already gone

    getWeather(trip.destination)
      .then((data) => {
        if (!cancelled) setWeatherData(data);
      })
      .catch(() => {}); // weather is a bonus: on failure the card just has no weather line

    return () => {
      cancelled = true;
    };
  }, [trip]);

  // shown in the unit chosen in Settings
  const weather = weatherData ? weatherLine(weatherData, trip, userTemperatureUnit(user)) : "";

  return (
    <Link className="trip-card" to={"/trips/" + trip.id}>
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
          {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
        </p>
        <p className="trip-weather">{weather}</p>

        <div className="trip-bottom">
          <span>
            ♟ {trip.adults} {trip.adults === 1 ? "Adult" : "Adults"} · {trip.children}{" "}
            {trip.children === 1 ? "Child" : "Children"}
          </span>
          <strong>{trip.budget || "Budget not set"}</strong>
        </div>
      </div>
    </Link>
  );
}
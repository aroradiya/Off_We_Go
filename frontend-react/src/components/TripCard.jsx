import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getWeather } from "../api/client";
import { formatDate, todayString, weatherLine } from "../utils/trips";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=700&q=85";

// One trip on the dashboard. It receives a trip and fetches its own weather line.
export default function TripCard({ trip }) {
  const [weather, setWeather] = useState("");

  useEffect(() => {
    // no point showing weather for a trip that is already over
    if (trip.endDate < todayString()) return;

    let cancelled = false; // ignore a late reply if the card is already gone

    getWeather(trip.destination)
      .then((data) => {
        if (!cancelled) setWeather(weatherLine(data, trip));
      })
      .catch(() => {}); // weather is a bonus: on failure the card just has no weather line

    return () => {
      cancelled = true;
    };
  }, [trip]);

  return (
    <Link className="trip-card" to={"/trips/" + trip.id}>
      <div className="trip-image">
        <img src={trip.coverUrl || FALLBACK_COVER} alt={trip.destination} />
        <span className="trip-status">Upcoming</span>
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

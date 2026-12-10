import { useCallback, useEffect, useRef, useState } from "react";
import { getDestination } from "../api/client";
import { saveItinerary } from "../api/trips";
import { buildSuggestedItinerary, catalogToPlans, dayLabel, slugify } from "../utils/itinerary";
import ConfirmDialog from "./ConfirmDialog";
import DayCard from "./DayCard";

// Asks the catalog for this destination's suggested plans. Not in the catalog (404) -> null.
async function loadPlans(destinationName) {
  try {
    return catalogToPlans(await getDestination(slugify(destinationName)));
  } catch (error) {
    if (error.status !== 404) console.error("Could not load destination plans:", error.message);
    return null;
  }
}

export default function ItineraryPanel({ trip, readOnly = false }) {
  // null = "not ready yet" (a brand new trip still has to get its suggested plan).
  // A completed (read-only) trip never gets a new plan built and saved: it just shows what it has.
  const needsPlan = !readOnly && trip.itinerary.length === 0;
  const [days, setDays] = useState(needsPlan ? null : trip.itinerary);
  const [status, setStatus] = useState({ text: "", isError: false });
  const [askReset, setAskReset] = useState(false);

  // Saves are sent one after another, each carrying the plan as it was at that moment,
  // so a quick second edit can never be overwritten by an older, slower save.
  const saveQueue = useRef(Promise.resolve());

  const persist = useCallback(
    (nextDays) => {
      saveQueue.current = saveQueue.current.then(async () => {
        setStatus({ text: "Saving…", isError: false });
        try {
          await saveItinerary(trip.id, nextDays);
          setStatus({ text: "All changes saved ✓", isError: false });
        } catch (error) {
          setStatus({ text: "Not saved: " + error.message, isError: true });
        }
      });
    },
    [trip.id]
  );

  // First visit to this trip: build a suggested plan and save it
  useEffect(() => {
    if (!needsPlan) return;
    let cancelled = false;

    loadPlans(trip.destination).then((plans) => {
      if (cancelled) return;
      const suggested = buildSuggestedItinerary(trip, plans);
      setDays(suggested);
      persist(suggested);
    });

    return () => {
      cancelled = true;
    };
  }, [needsPlan, trip, persist]);

  // Every change: show it straight away, then save it
  function change(nextDays) {
    if (readOnly) return; // completed trips cannot be changed
    setDays(nextDays);
    persist(nextDays);
  }

  function changeDay(dayIndex, nextDay) {
    change(days.map((day, i) => (i === dayIndex ? nextDay : day)));
  }

  async function handleReset() {
    setAskReset(false);
    change(buildSuggestedItinerary(trip, await loadPlans(trip.destination)));
  }

  return (
    <div>
      <div className="section-heading section-heading-row">
        <div>
          <h2>Your Itinerary</h2>
          <p>
            {readOnly
              ? "The day-by-day plan of this trip, kept as a record."
              : "A day-by-day plan for your trip. Add, edit, remove or reorder activities."}
          </p>
        </div>

        {!readOnly && (
          <div className="itinerary-tools">
            <span className={"itinerary-status" + (status.isError ? " error" : "")}>{status.text}</span>
            <button type="button" className="reset-itinerary-btn" onClick={() => setAskReset(true)}>
              ↺ Reset to suggested plan
            </button>
          </div>
        )}
      </div>

      <div className="itinerary-container">
        {days === null && <p>Building your suggested plan...</p>}
        {readOnly && days.length === 0 && <p className="empty-day">No itinerary was saved for this trip.</p>}

        {days?.map((day, index) => (
          <DayCard
            key={index}
            day={day}
            dayIndex={index}
            dateText={dayLabel(trip.startDate, index)}
            readOnly={readOnly}
            onChange={(nextDay) => changeDay(index, nextDay)}
          />
        ))}
      </div>

      <ConfirmDialog
        open={askReset}
        message="Replace your itinerary with the suggested plan? Your changes will be lost."
        onConfirm={handleReset}
        onCancel={() => setAskReset(false)}
      />
    </div>
  );
}
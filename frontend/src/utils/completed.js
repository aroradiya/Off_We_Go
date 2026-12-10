import { todayString } from "./trips";

// A trip is "completed" once its last day has passed (a trip ending today is still ongoing).
// Completed trips are a read-only travel record. The server enforces this too.
// Dates are "YYYY-MM-DD" text, so comparing them as text also compares them as dates.
export function isTripCompleted(trip) {
  return trip.endDate < todayString();
}
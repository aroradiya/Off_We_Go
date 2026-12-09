// A trip is "completed" once its last day has passed. Completed trips are kept as a travel record:
// the trip details, itinerary and individual bookings can no longer be changed
// (booking documents can, and the whole trip can still be deleted).
//
// Dates are stored as midnight (UTC) of the day, so a trip ending today is still ongoing.

const COMPLETED_MESSAGE = "This trip has been completed, so its records are read-only.";

function isCompleted(trip) {
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    return trip.endDate < startOfToday;
}

// Sends the "no" answer and returns true when the trip is completed.
// Use it like:   if (rejectIfCompleted(trip, res)) return;
function rejectIfCompleted(trip, res) {
    if (!isCompleted(trip)) return false;
    res.status(403).json({ message: COMPLETED_MESSAGE, code: "TRIP_COMPLETED" });
    return true;
}

module.exports = { isCompleted, rejectIfCompleted };
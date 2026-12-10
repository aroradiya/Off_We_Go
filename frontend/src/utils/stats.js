import { formatMoney, totalsByCurrency } from "./bookings";
import { todayString } from "./trips";

// Number of days of a trip, both the first and the last day included
function dayCount(start, end) {
  const [y1, m1, d1] = start.split("-").map(Number);
  const [y2, m2, d2] = end.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000) + 1;
}

// "₹52,000 + $300", or "—" when nothing is booked yet
function bookedText(bookings) {
  const parts = Object.entries(totalsByCurrency(bookings))
    .filter(([, total]) => total.booked > 0)
    .map(([currency, total]) => formatMoney(total.booked, currency));
  return parts.length > 0 ? parts.join(" + ") : "—";
}

// Everything on the "Travel statistics" part of the Profile page, worked out from the user's own trips and bookings.
export function travelStats(trips, bookings, wishlistCount) {
  const today = todayString();
  const completed = trips.filter((trip) => trip.endDate < today);
  const notFinished = trips.filter((trip) => trip.endDate >= today);

  return {
    totalTrips: trips.length,
    completedTrips: completed.length,
    ongoingAndUpcoming: notFinished.length,
    daysTravelled: completed.reduce((sum, trip) => sum + dayCount(trip.startDate, trip.endDate), 0),
    placesVisited: new Set(completed.map((trip) => trip.destination.trim().toLowerCase())).size,
    bookings: bookings.filter((booking) => booking.status !== "cancelled").length,
    totalBooked: bookedText(bookings),
    wishlist: wishlistCount,
  };
}
// The six category cards on the Bookings page.
// "key" is the same word the database uses for a booking's type (flight, stay, ...).
// The first one, "all", is not a real type: it means "show everything".
export const CATEGORIES = [
  { key: "all", icon: "🎫", label: "All Bookings" },
  { key: "flight", icon: "✈️", label: "Flights" },
  { key: "stay", icon: "🏨", label: "Stays" },
  { key: "transport", icon: "🚕", label: "Transport" },
  { key: "activity", icon: "🎟️", label: "Activities" },
  { key: "other", icon: "📋", label: "Other" },
];

const REAL_KEYS = CATEGORIES.slice(1).map((category) => category.key);

// The category a booking belongs to. A type we do not know goes to "other".
export function categoryOf(booking) {
  return REAL_KEYS.includes(booking.type) ? booking.type : "other";
}
// Plain helpers for bookings: types, money, dates and the budget calculation.
// No React in here.

// What each booking type looks like and what its fields are called
export const BOOKING_TYPES = {
  flight:    { icon: "✈️", label: "Flight",    titleHint: "e.g. Delhi to Kullu flight", startLabel: "Departure date", endLabel: "Arrival date (optional)" },
  stay:      { icon: "🏨", label: "Stay",      titleHint: "e.g. Snow Valley Resort",    startLabel: "Check-in date",  endLabel: "Check-out date" },
  transport: { icon: "🚆", label: "Transport", titleHint: "e.g. Train to Chandigarh",   startLabel: "Start date",     endLabel: "End date (optional)" },
  activity:  { icon: "🎟️", label: "Activity",  titleHint: "e.g. Paragliding tickets",   startLabel: "Date",           endLabel: "End date (optional)" },
  other:     { icon: "📌", label: "Other",     titleHint: "e.g. Travel insurance",      startLabel: "Start date",     endLabel: "End date (optional)" },
};

export const STATUS_LABELS = { booked: "Booked", planned: "Planned", cancelled: "Cancelled" };

export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED"];

// 50000, "INR" -> "₹50,000"
export function formatMoney(amount, currency) {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return currency + " " + amount;
  }
}

// "2026-12-20" -> "20 Dec 2026" (UTC, so the date never shifts with the time zone)
export function formatDay(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Earliest first; same day -> by title
export function sortBookings(list) {
  return [...list].sort((a, b) =>
    a.startDate !== b.startDate ? a.startDate.localeCompare(b.startDate) : a.title.localeCompare(b.title)
  );
}

// How much of the trip budget the bookings use.
// Cancelled bookings do not count, and only bookings in the budget's own currency are counted.
export function budgetSummary(bookings, budget) {
  let booked = 0;
  let planned = 0;
  let otherCurrency = false;

  bookings.forEach((booking) => {
    if (booking.status === "cancelled") return;
    if (booking.currency !== budget.currency) {
      otherCurrency = true;
      return;
    }
    if (booking.status === "booked") booked += booking.cost;
    else planned += booking.cost;
  });

  const bookedPercent = Math.min(100, (booked / budget.amount) * 100);
  const plannedPercent = Math.min(100 - bookedPercent, (planned / budget.amount) * 100);

  return {
    booked,
    planned,
    otherCurrency,
    remaining: budget.amount - booked,
    afterPlanned: budget.amount - booked - planned,
    bookedPercent,
    plannedPercent,
  };
}

// Booked and planned totals, kept separately for every currency in use
export function totalsByCurrency(bookings) {
  const totals = {};
  bookings.forEach((booking) => {
    if (booking.status === "cancelled") return;
    totals[booking.currency] ??= { booked: 0, planned: 0 };
    totals[booking.currency][booking.status] += booking.cost;
  });
  return totals;
}
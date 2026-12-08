export function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function showDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function showBudget(trip) {
  if (trip.budgetAmount > 0) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: trip.currency,
      maximumFractionDigits: 0,
    }).format(trip.budgetAmount);
  }
  return trip.budgetRange || "Budget not set";
}
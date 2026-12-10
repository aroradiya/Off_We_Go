// Reading the user's preferences and settings with safe fallbacks.
// Accounts created before these existed simply do not have the fields yet.

export const DEFAULT_CURRENCY = "INR";

// The default currency for new trips and bookings
export function userCurrency(user) {
  return user?.settings?.currency || DEFAULT_CURRENCY;
}

// "celsius" or "fahrenheit"
export function userTemperatureUnit(user) {
  return user?.settings?.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius";
}

// { interests, adults, children, homeCity } with sensible defaults
export function userPreferences(user) {
  const saved = user?.preferences || {};
  return {
    interests: Array.isArray(saved.interests) ? saved.interests : [],
    adults: saved.adults || 1,
    children: saved.children || 0,
    homeCity: saved.homeCity || "",
  };
}

// "INR" -> "₹", "USD" -> "$"  (falls back to the code itself)
export function currencySymbol(code) {
  try {
    const parts = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0);
    return parts.find((part) => part.type === "currency")?.value || code;
  } catch {
    return code;
  }
}
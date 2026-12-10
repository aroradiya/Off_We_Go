// Small helpers for showing trips: dates, "upcoming" logic and the weather line.

// Today as "2026-12-20" in the visitor's own time zone.
// ("en-CA" is just a trick: that locale writes dates as YYYY-MM-DD.)
export function todayString() {
  return new Date().toLocaleDateString("en-CA");
}

// "2026-12-20" -> "20 Dec 2026"
// The text is split by hand on purpose. new Date("2026-12-20") means midnight UTC,
// which can show the previous day in some time zones.
export function formatDate(text) {
  const [year, month, day] = String(text).split("-").map(Number);
  if (!year || !month || !day) return String(text);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Trips that have not started yet, soonest first.
// Dates are "YYYY-MM-DD" text, so comparing them as text also compares them as dates.
export function upcomingTrips(trips) {
  const today = todayString();
  return trips
    .filter((trip) => trip.startDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

// "Completed" once the end date has passed, "Ongoing" from the start date to the end date
// (both days included), otherwise "Upcoming".
export function tripStatus(trip) {
  const today = todayString();
  if (trip.endDate < today) return "Completed";
  if (trip.startDate <= today) return "Ongoing";
  return "Upcoming";
}

// Trips that are happening now or still to come, soonest first.
// A trip that is already running started earliest, so it naturally comes first.
export function currentTrips(trips) {
  const today = todayString();
  return trips
    .filter((trip) => trip.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

// The weather code from the backend (WMO style) -> an emoji and a short word
export function weatherInfo(code) {
  if (code === 0) return { icon: "☀️", label: "Clear" };
  if (code <= 3) return { icon: "⛅", label: "Partly cloudy" };
  if (code === 45 || code === 48) return { icon: "🌫️", label: "Foggy" };
  if (code === 56 || code === 57 || code === 66 || code === 67) return { icon: "🌧️", label: "Freezing rain" };
  if (code >= 51 && code <= 55) return { icon: "🌦️", label: "Drizzle" };
  if (code >= 61 && code <= 65) return { icon: "🌧️", label: "Rain" };
  if (code === 68 || code === 69) return { icon: "🌨️", label: "Sleet" };
  if (code >= 71 && code <= 77) return { icon: "❄️", label: "Snow" };
  if (code >= 80 && code <= 82) return { icon: "🌧️", label: "Rain showers" };
  if (code === 85 || code === 86) return { icon: "🌨️", label: "Snow showers" };
  if (code >= 95) return { icon: "⛈️", label: "Thunderstorm" };
  return { icon: "🌡️", label: "Weather" };
}

// The one line shown on a trip card:
//  - forecast for the first day, if the trip starts later and the forecast covers that day
//  - otherwise the weather right now
// The backend always sends °C. This shows it in the unit the user chose in Settings.
function showTemp(celsius, unit) {
  return unit === "fahrenheit" ? Math.round((celsius * 9) / 5 + 32) : celsius;
}

export function weatherLine(weather, trip, unit = "celsius") {
  const suffix = unit === "fahrenheit" ? "°F" : "°C";
  const forecastDay = (weather.daily || []).find((day) => day.date === trip.startDate);

  if (trip.startDate > todayString() && forecastDay) {
    const info = weatherInfo(forecastDay.code);
    return `${info.icon} ${info.label} · ${showTemp(forecastDay.min, unit)}° / ${showTemp(forecastDay.max, unit)}${suffix}`;
  }

  const info = weatherInfo(weather.code);
  return `${info.icon} Now ${showTemp(weather.temp, unit)}${suffix} · ${info.label}`;
}
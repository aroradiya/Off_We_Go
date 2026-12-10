// This file is the ONLY place that talks to the backend.
// Pages never call fetch() themselves; they import the functions below.

// Where the backend lives. Can be changed later with a .env file (VITE_API_URL).
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Same localStorage keys as your old HTML site, so a login on one works on the other
export const TOKEN_KEY = "offwegoToken";
export const USER_KEY = "offwegoLoggedInUser";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Sends a request to the backend.
// Returns the JSON reply, or throws an Error with a readable message.
export async function request(path, options = {}) {
  // A file upload is sent as FormData: the browser sets the right Content-Type by itself
  const isFormData = options.body instanceof FormData;
  const headers = isFormData ? {} : { "Content-Type": "application/json" };

  // JWT: if we have a token, send it with every request
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  let body;
  if (options.body) body = isFormData ? options.body : JSON.stringify(options.body);

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method: options.method || "GET",
      headers,
      body,
    });
  } catch {
    throw new Error("Unable to connect to the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));

  // 401 = token missing, expired or invalid. Tell the app to log the user out.
  // (A wrong password on the login form is also an error, but not a "logout" case.)
  const isLoginForm = path.startsWith("/auth/login") || path.startsWith("/auth/register");
  if (response.status === 401 && token && !isLoginForm) {
    window.dispatchEvent(new Event("offwego:unauthorized"));
  }

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
}

// ---------- functions the pages will use ----------

export const login = (email, password) =>
  request("/auth/login", { method: "POST", body: { email, password } });

export const register = (name, email, password) =>
  request("/auth/register", { method: "POST", body: { name, email, password } });

export async function getMe() {
  const data = await request("/auth/me");
  return data.user;
}

export const checkHealth = () => request("/health");

// ---------- destinations (Explore pages) ----------

// The catalog is fetched once and remembered, so going back and forth between
// Explore and a destination does not ask the server again.
let destinationsPromise = null;

export function getDestinations() {
  if (!destinationsPromise) {
    destinationsPromise = request("/destinations")
      .then((data) => data.destinations)
      .catch((error) => {
        destinationsPromise = null; // failed: allow trying again next time
        throw error;
      });
  }
  return destinationsPromise;
}

// One destination in full, including its suggested day plans
export async function getDestination(slug) {
  const data = await request("/destinations/" + encodeURIComponent(slug));
  return data.destination;
}

// ---------- profile picture (Profile page) ----------

// Both functions return the updated user, so the page can show it straight away.
export async function uploadAvatar(file) {
  const formData = new FormData();
  formData.append("avatar", file); // "avatar" is the field name the backend expects
  const data = await request("/auth/me/avatar", { method: "PUT", body: formData });
  return data.user;
}

export async function deleteAvatar() {
  const data = await request("/auth/me/avatar", { method: "DELETE" });
  return data.user;
}

// ---------- trips (Dashboard) ----------

// 50000 -> "₹50,000"
function formatMoney(amount, currency) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return currency + " " + amount;
  }
}

// The database stores a trip one way; the pages want it another way. Converted once, here.
function toPageTrip(trip) {
  const budgetAmount = trip.budget && trip.budget.amount > 0 ? trip.budget.amount : 0;
  const currency = (trip.budget && trip.budget.currency) || "INR";

  return {
    id: trip._id,
    destination: trip.destination,
    startDate: String(trip.startDate).slice(0, 10), // "2026-12-20"
    endDate: String(trip.endDate).slice(0, 10),
    adults: trip.adults != null ? trip.adults : 1,
    children: trip.children != null ? trip.children : 0,
    budgetAmount,
    currency,
    // the amount if there is one, otherwise the old range text
    budget: budgetAmount > 0 ? formatMoney(budgetAmount, currency) : trip.budgetRange || "",
    interests: trip.interests || [],
    notes: trip.notes || "",
    coverUrl: (trip.coverImage && trip.coverImage.url) || "",
    itinerary: trip.itinerary || [],
  };
}

export async function getTrips() {
  const data = await request("/trips");
  return data.trips.map(toPageTrip);
}

// ---------- weather (trip cards) ----------

export const getWeather = (destination) =>
  request("/weather?destination=" + encodeURIComponent(destination));

// ---------- wishlist (saved destinations, stored in the database per user) ----------

// -> ["goa", "manali"]  (the slugs of the saved destinations, oldest first)
export async function getWishlist() {
  const data = await request("/wishlist");
  return data.slugs;
}

export const addToWishlist = (slug) => request("/wishlist", { method: "POST", body: { slug } });

export const removeFromWishlist = (slug) =>
  request("/wishlist/" + encodeURIComponent(slug), { method: "DELETE" });

// ---------- profile and settings (Profile and Settings pages) ----------

// The three calls below return the updated user, so the page can show it straight away.
export async function updateProfile(changes) {
  const data = await request("/auth/me", { method: "PUT", body: changes });
  return data.user;
}

export async function updateSettings(changes) {
  const data = await request("/auth/me/settings", { method: "PUT", body: changes });
  return data.user;
}

export const changePassword = (currentPassword, newPassword) =>
  request("/auth/me/password", { method: "PUT", body: { currentPassword, newPassword } });

// A copy of all my data, as one object
export const exportMyData = () => request("/auth/me/export");

// Deletes the account for good. The password is asked again as a safety check.
export const deleteAccount = (password) => request("/auth/me", { method: "DELETE", body: { password } });

// ---------- travel assistant ----------

export async function askAssistant(messages) {
  const data = await request("/assistant", { method: "POST", body: { messages } });
  return data.reply;
}
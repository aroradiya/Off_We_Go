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
  const headers = { "Content-Type": "application/json" };

  // JWT: if we have a token, send it with every request
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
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
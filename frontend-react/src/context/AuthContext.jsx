import { useCallback, useEffect, useMemo, useState } from "react";
import * as api from "../api/client";
import { AuthContext } from "./auth";

// Keeps track of "who is logged in" for the whole app.
export function AuthProvider({ children }) {
  // Start from what localStorage remembers, so refreshing the page keeps you logged in
  const [token, setToken] = useState(api.getToken());
  const [user, setUser] = useState(api.getStoredUser());

  const logout = useCallback(() => {
    api.clearSession();
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.login(email, password); // throws if the password is wrong
    api.saveSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
  }, []);

  // Ask the server for the newest profile (name, avatar)
  const refreshUser = useCallback(async () => {
    const fresh = await api.getMe();
    api.saveUser(fresh);
    setUser(fresh);
  }, []);

  // client.js fires this event whenever the server says 401, so we log out
  useEffect(() => {
    window.addEventListener("offwego:unauthorized", logout);
    return () => window.removeEventListener("offwego:unauthorized", logout);
  }, [logout]);

  // Everything components can read through useAuth()
  const value = useMemo(
    () => ({ token, user, isLoggedIn: Boolean(token && user), login, logout, refreshUser }),
    [token, user, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
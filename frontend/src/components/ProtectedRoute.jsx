import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/auth";

// Wrap pages that need a login.
// Logged-out visitors are sent to /login, and "from" remembers where they wanted to go.
// (Real security is still your backend's protect middleware. This is only the nice redirect.)
export default function ProtectedRoute() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // <Outlet /> = "show the page that matches the URL here"
  return <Outlet />;
}
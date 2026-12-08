import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Destination from "./pages/Destination";
import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Placeholder from "./pages/Placeholder";
import Signup from "./pages/Signup";

// The "map" of the website: which URL shows which page.
export default function App() {
  return (
    <Routes>
      {/* public pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* pages that need a login. ProtectedRoute checks the login,
          Layout draws the sidebar, and the page itself appears inside the Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/explore/:slug" element={<Destination />} />
          <Route path="/trips" element={<Placeholder title="My Trips" />} />
          <Route path="/trips/new" element={<Placeholder title="Plan a trip" />} />
          <Route path="/wishlist" element={<Placeholder title="Wishlist" />} />
          <Route path="/bookings" element={<Placeholder title="Bookings" />} />
          <Route path="/assistant" element={<Placeholder title="Travel Assistant" />} />
          <Route path="/profile" element={<Placeholder title="Profile" />} />
          <Route path="/settings" element={<Placeholder title="Settings" />} />
        </Route>
      </Route>

      {/* anything else goes to the dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
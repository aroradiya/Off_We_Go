import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Bookings from "./pages/Bookings";
import Dashboard from "./pages/Dashboard";
import Destination from "./pages/Destination";
import Explore from "./pages/Explore";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Placeholder from "./pages/Placeholder";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Signup from "./pages/Signup";
import MyTrips from "./pages/MyTrips";
import TripPage from "./pages/TripPage";
import TripPlanner from "./pages/TripPlanner";
import Wishlist from "./pages/Wishlist";

// The "map" of the website: which URL shows which page.
export default function App() {
  return (
    <Routes>
      {/* public pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* pages that need a login. ProtectedRoute checks the login,
          Layout draws the sidebar, and the page itself appears inside the Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/explore/:slug" element={<Destination />} />
          <Route path="/trips" element={<MyTrips />} />
          <Route path="/trips/new" element={<TripPlanner key="new" />} />
          <Route path="/trips/:id" element={<TripPage />} />
          <Route path="/trips/:id/edit" element={<TripPlanner key="edit" />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/assistant" element={<Placeholder title="Travel Assistant" />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* anything else goes to the dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
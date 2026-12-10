import { useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";
import usePageStyles from "../hooks/usePageStyles";
import baseCss from "../styles/base.css?inline";
import dashboardCss from "../styles/dashboard.css?inline";

// The sidebar items, written ONCE here instead of being copied into every HTML page.
const NAV_ITEMS = [
  { to: "/dashboard", icon: "▦", label: "Dashboard" },
  { to: "/explore", icon: "◎", label: "Explore" },
  { to: "/trips", icon: "▣", label: "My Trips" },
  { to: "/wishlist", icon: "♡", label: "Wishlist" },
  { to: "/bookings", icon: "▤", label: "Bookings" },
  { to: "/assistant", icon: "◉", label: "Travel Assistant" },
  { to: "/profile", icon: "♙", label: "Profile" },
  { to: "/settings", icon: "⚙", label: "Settings" },
];

export default function Layout() {
  usePageStyles([baseCss, dashboardCss]);

  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  // When the layout first appears, load the newest profile (so the avatar picture is current)
  useEffect(() => {
    refreshUser().catch(() => {});
  }, [refreshUser]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const avatarUrl = user?.avatar?.url;
  const showPicture = avatarUrl && avatarUrl.startsWith("https://");

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        {/* The logo goes to the dashboard (not the landing page) */}
        <NavLink to="/dashboard" className="logo" style={{ textDecoration: "none" }}>
          <span className="logo-text">OffWeGo</span>
          <span className="logo-plane">✈</span>
        </NavLink>

        <nav className="sidebar-nav">
          {/* NavLink adds the "active" class by itself for the page you are on */}
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}>
            <span>⇥</span>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          {/* back to the public landing page */}
          <Link to="/" className="home-link">← Home</Link>
          <div className="topbar-right">
            <div className="profile-avatar">
              {showPicture ? (
                <img src={avatarUrl} alt={user.name} />
              ) : (
                String(user?.name || "U").charAt(0).toUpperCase()
              )}
            </div>
          </div>
        </header>

        {/* The current page is drawn here, next to the sidebar */}
        <Outlet />
      </main>
    </div>
  );
}
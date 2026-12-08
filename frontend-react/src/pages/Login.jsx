import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import FormMessage from "../components/FormMessage";
import { useAuth } from "../context/auth";

export default function Login() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // "State" = data the screen depends on. When one changes, React redraws the page.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // After login, go back to the page the visitor first wanted (or the dashboard)
  const goTo = location.state?.from?.pathname || "/dashboard";

  // Already logged in? No need to see the login page
  if (isLoggedIn) return <Navigate to={goTo} replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setError("");

    if (!email.trim() || !password) {
      setError("Please fill in both fields.");
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password); // talks to the backend through AuthContext
      navigate(goTo, { replace: true });
    } catch (err) {
      setError(err.message); // e.g. "Invalid email or password"
      setLoading(false);
    }
  }

  return (
    <AuthShell
      headline="Ready to"
      highlight="go places?"
      text="Your next adventure is waiting. Log in to continue planning smarter, discovering new destinations, and creating unforgettable trips."
    >
      <h2>Welcome back</h2>
      <p className="form-subtitle">Sign in to continue your journey.</p>

      {/* the green note appears after a successful sign-up */}
      <FormMessage type="success">{location.state?.message}</FormMessage>
      <FormMessage>{error}</FormMessage>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="input-group password-group">
          <div className="password-label">
            <label htmlFor="password">Password</label>
            <a href="#" className="forgot" onClick={(event) => event.preventDefault()}>
              Forgot password?
            </a>
          </div>
          <input
            type="password"
            id="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <div className="remember-row">
          <label className="remember">
            <input type="checkbox" id="remember" />
            <span>Remember me</span>
          </label>
        </div>

        <button type="submit" className="login-btn" disabled={loading}>
          <span>{loading ? "Logging in..." : "Log in"}</span>
          <span className="arrow">→</span>
        </button>

        <div className="divider">
          <span>or</span>
        </div>

        <p className="register-text">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </form>
    </AuthShell>
  );
}
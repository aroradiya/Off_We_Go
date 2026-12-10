import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import FormMessage from "../components/FormMessage";
import { register } from "../api/client";
import { useAuth } from "../context/auth";

export default function Signup() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  // All four inputs live in ONE state object
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isLoggedIn) return <Navigate to="/dashboard" replace />;

  // One handler for all four inputs: each input's id is the name of its field in "form"
  function handleChange(event) {
    setForm({ ...form, [event.target.id]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const { name, email, password, confirmPassword } = form;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      // go to the login page and show a green success note there
      navigate("/login", { state: { message: "Account created successfully! Please log in." } });
    } catch (err) {
      setError(err.message); // e.g. "Email is already registered"
      setLoading(false);
    }
  }

  return (
    <AuthShell
      headline="Start your"
      highlight="journey here."
      text="Create your OffWeGo account and start planning smarter, discovering new destinations, and creating unforgettable trips."
    >
      <h2>Create your account</h2>
      <p className="form-subtitle">Start planning your next journey with OffWeGo.</p>

      <FormMessage>{error}</FormMessage>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="name">Full name</label>
          <input type="text" id="name" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
        </div>

        <div className="input-group">
          <label htmlFor="email">Email address</label>
          <input type="email" id="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} required />
        </div>

        <div className="input-group">
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" autoComplete="new-password" value={form.password} onChange={handleChange} required />
        </div>

        <div className="input-group">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input type="password" id="confirmPassword" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} required />
        </div>

        <button type="submit" className="login-btn" disabled={loading}>
          <span>{loading ? "Creating account..." : "Create account"}</span>
          <span className="arrow">→</span>
        </button>

        <div className="divider">
          <span>or</span>
        </div>

        <p className="register-text">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
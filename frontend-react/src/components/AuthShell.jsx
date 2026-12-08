import { Link } from "react-router-dom";
import usePageStyles from "../hooks/usePageStyles";
import authCss from "../styles/auth.css?inline";

// The frame that Login and Signup share: the top bar, the blue welcome panel on the left,
// and a white area on the right where each page puts its own form (the "children").
// Login and Signup only differ in the welcome text and the form, so they pass those in.
export default function AuthShell({ headline, highlight, text, children }) {
  usePageStyles([authCss]);

  return (
    <>
      <header className="navbar">
        <Link to="/login" className="brand">
          <span className="brand-name">OffWeGo</span>
          <span className="brand-plane">✈</span>
        </Link>
      </header>

      <main className="login-page">
        <div className="login-card">
          <section className="welcome-section">
            <h1>
              {headline}
              <br />
              <span>{highlight}</span>
            </h1>
            <p>{text}</p>

            <div className="features">
              <div className="feature">
                <span className="feature-icon">✦</span>
                <div>
                  <strong>Smart</strong>
                  <small>Planning</small>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">✧</span>
                <div>
                  <strong>Personalized</strong>
                  <small>Trips</small>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">✈</span>
                <div>
                  <strong>Travel</strong>
                  <small>Better</small>
                </div>
              </div>
            </div>
          </section>

          <section className="form-section">
            <div className="form-container">{children}</div>
          </section>
        </div>
      </main>
    </>
  );
}
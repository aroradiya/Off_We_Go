import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";
import usePageStyles from "../hooks/usePageStyles";
import landingCss from "../styles/landing.css?inline";

// The content of each section is plain data. The page below turns each list into HTML
// with .map(), so changing a text or adding a card means editing one line here.
const FEATURES = [
  { icon: "✦", title: "AI-Powered Itineraries", text: "Personalized plans based on your interests and budget" },
  { icon: "☁", title: "Real-time Weather", text: "Get accurate weather updates for your destination" },
  { icon: "◫", title: "Smart Maps", text: "Optimized routes and must-visit places on interactive maps" },
  { icon: "◌", title: "Travel Assistant", text: "Your AI travel companion 24/7" },
];

const DESTINATIONS = [
  { image: "/assets/mountain.jpg", alt: "Mountain Destination", title: "Mountain Escapes", text: "Peaceful views & unforgettable adventures" },
  { image: "/assets/beachess.jpg", alt: "Beach Destination", title: "Tropical Getaways", text: "Relax, explore and enjoy the coastline" },
  { image: "/assets/pedro.jpg", alt: "City Destination", title: "City Adventures", text: "Discover culture, food and new experiences" },
];

const POSTS = [
  { image: "/assets/blog_1.jpg", alt: "Travel planning", category: "TRAVEL TIPS", title: "How to plan a stress-free trip", text: "Simple tips to organize your itinerary, budget and travel plans." },
  { image: "/assets/blog_2.jpg", alt: "Travel destination", category: "DESTINATIONS", title: "Places worth adding to your bucket list", text: "Discover beautiful destinations for your next unforgettable adventure." },
  { image: "/assets/blog_3.jpg", alt: "Travel adventure", category: "TRAVEL GUIDE", title: "Travel smarter, explore more", text: "Make every journey easier with smarter planning and better experiences." },
];

export default function Landing() {
  // The landing page's CSS is added while this page is open and removed when you leave
  usePageStyles([landingCss]);

  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  // Go to a page that needs a login. Logged in: straight there.
  // Logged out: to the login page first. "from" tells Login where to send you afterwards.
  function goTo(path) {
    if (isLoggedIn) navigate(path);
    else navigate("/login", { state: { from: { pathname: path } } });
  }

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  function handleHome(event) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleLogout(event) {
    event.preventDefault();
    logout();
  }

  return (
    <>
      {/* ================= NAVBAR ================= */}
      <header className="navbar">
        <div className="logo">
          OffWeGo <span className="home-logo-plane">✈</span>
        </div>

        <nav className="nav-links">
          <a href="#" onClick={handleHome}>Home</a>
          <a href="#features">Features</a>
          <a href="#destinations">Destinations</a>
          <a href="#about">About Us</a>
          <a href="#blog">Blog</a>
        </nav>

        {/* what the visitor sees depends on whether they are logged in */}
        <div className="nav-buttons">
          {isLoggedIn ? (
            <>
              <Link to="/dashboard" className="login-btn">Dashboard</Link>
              <a href="#" className="signup-btn" onClick={handleLogout}>Log out</a>
            </>
          ) : (
            <>
              <Link to="/login" className="login-btn">Log in</Link>
              <Link to="/signup" className="signup-btn">Sign up</Link>
            </>
          )}
        </div>
      </header>

      <main>
        {/* ================= HERO ================= */}
        <section className="hero">
          <div className="hero-content">
            <h1>
              Plan Smarter.<br />
              Travel Better.
            </h1>

            <p className="hero-description">
              AI-powered travel planning that creates the perfect itinerary just for you.
            </p>

            <div className="hero-buttons">
              <button className="primary-btn" onClick={() => goTo("/trips/new")}>
                Plan Your Trip <span>✈</span>
              </button>

              <button className="secondary-btn" onClick={() => scrollToSection("destinations")}>
                Explore Destinations
              </button>
            </div>
          </div>
        </section>

        {/* ================= FEATURES ================= */}
        <section className="features-section" id="features">
          <div className="features">
            {FEATURES.map((feature) => (
              <div className="feature-card" key={feature.title}>
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ================= DESTINATIONS ================= */}
        <section className="destinations-section" id="destinations">
          <div className="destination-heading">
            <p>EXPLORE</p>
            <h2>
              Find your next <span>adventure.</span>
            </h2>
          </div>

          <div className="destination-grid">
            {DESTINATIONS.map((destination) => (
              // clicking a card opens the full Explore page (after login if needed)
              <div
                className="destination-card"
                key={destination.title}
                onClick={() => goTo("/explore")}
                style={{ cursor: "pointer" }}
              >
                <img src={destination.image} alt={destination.alt} />

                <div className="destination-info">
                  <h3>{destination.title}</h3>
                  <p>{destination.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= ABOUT US ================= */}
        <section className="about-section" id="about">
          <div className="about-content">
            <div className="about-text">
              <p className="about-label">ABOUT OFFWEGO</p>

              <h2>
                Your journey, <span>simplified.</span>
              </h2>

              <p className="about-description">
                Travel planning should feel like part of the adventure. OffWeGo brings destinations,
                weather, maps and personalized itineraries together in one simple place.
              </p>

              <p className="about-description">
                Whether you&apos;re planning a weekend getaway or your next big adventure, OffWeGo helps
                you plan with confidence and travel without the hassle.
              </p>

              <Link to="/explore" className="about-btn">
                Discover OffWeGo →
              </Link>
            </div>

            <div className="about-visual">
              <div className="about-card-main">
                <h3>
                  <span>Travel Made Effortless.</span>
                </h3>
                <p>Everything you need for your journey, all in one place.</p>
              </div>

              <div className="about-card-small">
                <strong>01</strong>
                <span>Discover</span>
              </div>

              <div className="about-card-small second">
                <strong>02</strong>
                <span>Plan</span>
              </div>
            </div>
          </div>
        </section>

        {/* ================= BLOG ================= */}
        <section className="blog-section" id="blog">
          <div className="blog-heading">
            <p>TRAVEL INSPIRATION</p>
            <h2>
              Stories for your <span>next journey.</span>
            </h2>
          </div>

          <div className="blog-grid">
            {POSTS.map((post) => (
              <article className="blog-card" key={post.title}>
                <img src={post.image} alt={post.alt} />

                <div className="blog-content">
                  <p className="blog-category">{post.category}</p>
                  <h3>{post.title}</h3>
                  <p>{post.text}</p>
                  <a href="#" onClick={(event) => event.preventDefault()}>Read More →</a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer>
        <div className="logo">
          OffWeGo <span className="home-logo-plane">✈</span>
        </div>

        <p>Plan smarter. Travel better.</p>
      </footer>
    </>
  );
}
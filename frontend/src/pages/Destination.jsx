import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDestination, getDestinations } from "../api/client";
import usePageStyles from "../hooks/usePageStyles";
import exploreCss from "../styles/explore.css?inline";
import { destEmoji, destGradient, planTripPath } from "../utils/destination";
import WishlistButton from "../components/WishlistButton";

// "You may also like": the other destinations that share the most tags with this one
function pickSimilar(current, catalog) {
  const tags = current.tags || [];
  return catalog
    .filter((item) => item.slug !== current.slug)
    .map((item) => ({
      item,
      shared: (item.tags || []).filter((tag) => tags.includes(tag)).length,
    }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 3)
    .map((entry) => entry.item);
}

export default function Destination() {
  usePageStyles([exploreCss]);

  // The slug is the last part of the URL: /explore/goa  ->  slug = "goa"
  const { slug } = useParams();

  // The reply is stored together with the slug it belongs to. While the URL has changed
  // but the new reply has not arrived yet, the slugs differ and we show "Loading...".
  const [result, setResult] = useState({ slug: null, destination: null, similar: [], error: null });

  // Runs when the page appears, and again whenever the slug changes
  // (for example when you click a card in "You may also like")
  useEffect(() => {
    let cancelled = false; // ignore a slow reply if we already moved on

    getDestination(slug)
      .then(async (found) => {
        // "similar" is a bonus: if it fails the page still shows
        const catalog = await getDestinations().catch(() => []);
        if (cancelled) return;
        document.title = found.name + " - OffWeGo";
        setResult({ slug, destination: found, similar: pickSimilar(found, catalog), error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        const error =
          err.status === 404
            ? { title: "Destination not found", text: "It may have been removed from the catalog." }
            : { title: "Could not load this destination", text: err.message };
        setResult({ slug, destination: null, similar: [], error });
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const current = result.slug === slug ? result : null;
  const destination = current?.destination;
  const similar = current?.similar || [];
  const error = current?.error;

  if (error) {
    return (
      <section className="dashboard-content">
        <div className="state-box">
          <h3>{error.title}</h3>
          <p>{error.text}</p>
          <Link className="btn btn-primary" to="/explore">Back to Explore</Link>
        </div>
      </section>
    );
  }

  if (!destination) {
    return (
      <section className="dashboard-content">
        <div className="state-box">Loading destination...</div>
      </section>
    );
  }

  const d = destination;
  const place = [d.region, d.country].filter(Boolean).join(", ");

  return (
    <section className="dashboard-content">
      <section className="dest-hero" style={{ background: destGradient(d.slug) }}>
        <div className="dest-hero-emoji">{destEmoji(d)}</div>
        <div>
          <h1>{d.name}</h1>
          <p>{place}</p>
        </div>
      </section>

      <div className="detail-layout">
        <div>
          <section className="panel">
            <h2>About</h2>
            <p>{d.description}</p>
            <div className="tag-row">
              {(d.tags || []).map((tag) => (
                <span className="tag" key={tag}>{tag}</span>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>Quick facts</h2>
            <div className="facts">
              <div className="fact"><span>Country</span><strong>{d.country}</strong></div>
              <div className="fact"><span>Region</span><strong>{d.region || "-"}</strong></div>
              <div className="fact"><span>Currency</span><strong>{d.currency || "-"}</strong></div>
              <div className="fact"><span>Best time to visit</span><strong>{d.bestSeason || "-"}</strong></div>
            </div>
          </section>

          <section className="panel">
            <h2>Suggested plan</h2>
            {(d.dayPlans || []).length === 0 && <p>No suggested plan for this destination yet.</p>}

            {(d.dayPlans || []).map((day, index) => (
              <div className="day" key={index}>
                <div className="day-title">
                  <span>Day {index + 1}: {day.title}</span>
                  <small>{(day.activities || []).length} activities</small>
                </div>
                {(day.activities || []).map((activity, i) => (
                  <div className="activity" key={i}>
                    <div className="activity-icon">{activity.icon || "📍"}</div>
                    <div>
                      <strong>{activity.name}</strong>
                      {activity.description && <span className="desc">{activity.description}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>
        </div>

        <aside>
          <section className="panel side-card">
            <h2>Ready to go?</h2>
            <p>Pick your dates and budget, and we will build the itinerary.</p>
            <Link className="btn btn-primary" to={planTripPath(d)}>Plan a trip to {d.name}</Link>
            <WishlistButton slug={d.slug} name={d.name} variant="full" />
            <Link className="btn btn-outline" to="/explore">← All destinations</Link>
          </section>

          <section className="panel">
            <h2>Coming soon</h2>
            <div className="soon-list">
              <div className="soon">🌤 <div><b>Weather forecast</b><br />For your travel dates</div></div>
              <div className="soon">💱 <div><b>Currency converter</b><br />Budget in {d.currency || "local currency"}</div></div>
              <div className="soon">🛡 <div><b>Safety and visa info</b><br />Emergency numbers, entry rules</div></div>
            </div>
          </section>

          {similar.length > 0 && (
            <section className="panel">
              <h2>You may also like</h2>
              <div className="similar-grid">
                {similar.map((item) => (
                  <Link className="similar" to={"/explore/" + encodeURIComponent(item.slug)} key={item.slug}>
                    <div className="similar-dot" style={{ background: destGradient(item.slug) }}>
                      {destEmoji(item)}
                    </div>
                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.country}</small>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </section>
  );
}
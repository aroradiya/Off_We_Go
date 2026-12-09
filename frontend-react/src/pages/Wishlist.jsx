import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDestinations } from "../api/client";
import DestinationCard from "../components/DestinationCard";
import useWishlist from "../hooks/useWishlist";
import usePageStyles from "../hooks/usePageStyles";
import exploreCss from "../styles/explore.css?inline";

export default function Wishlist() {
  usePageStyles([exploreCss]); // the cards and boxes are styled in explore.css

  const { slugs, loaded, failed, refresh } = useWishlist();

  const [catalog, setCatalog] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [errorText, setErrorText] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // add 1 to load again

  // Opening this page asks the database for the newest wishlist (it may have changed on another device)
  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    let cancelled = false;

    getDestinations()
      .then((list) => {
        if (cancelled) return;
        setCatalog(list);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorText(error.message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retry() {
    setStatus("loading");
    setReloadKey((key) => key + 1);
    refresh();
  }

  // Newest saved first. A saved slug that is no longer in the catalog is simply skipped.
  const saved = [...slugs]
    .reverse()
    .map((slug) => catalog.find((item) => item.slug === slug))
    .filter(Boolean);

  const loading = status === "loading" || (!loaded && !failed);
  const hasError = status === "error" || (failed && slugs.length === 0);

  return (
    <section className="dashboard-content">
      <div className="page-heading">
        <h1>My Wishlist</h1>
        <p>Save the destinations you want to explore later.</p>
      </div>

      <div className="dest-grid" style={{ marginTop: 26 }}>
        {loading && !hasError && <div className="state-box">Loading your wishlist...</div>}

        {hasError && (
          <div className="state-box">
            <h3>Could not load your wishlist</h3>
            <p>{errorText || "Please check your connection and try again."}</p>
            <button type="button" className="btn btn-primary" onClick={retry}>Try again</button>
          </div>
        )}

        {!loading && !hasError && saved.length === 0 && (
          <div className="state-box">
            <h3>♡ Your wishlist is empty</h3>
            <p>Tap the heart on any destination to save it here.</p>
            <Link className="btn btn-primary" to="/explore">Explore destinations</Link>
          </div>
        )}

        {!loading && !hasError && saved.map((item) => <DestinationCard key={item.slug} destination={item} />)}
      </div>
    </section>
  );
}
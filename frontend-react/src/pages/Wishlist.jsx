import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDestinations } from "../api/client";
import DestinationCard from "../components/DestinationCard";
import useWishlist from "../hooks/useWishlist";
import usePageStyles from "../hooks/usePageStyles";
import exploreCss from "../styles/explore.css?inline";

export default function Wishlist() {
  usePageStyles([exploreCss]); // the cards and boxes are styled in explore.css

  const { slugs } = useWishlist();

  const [catalog, setCatalog] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [errorText, setErrorText] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // add 1 to load again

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
  }

  // Newest saved first. A saved slug that is no longer in the catalog is simply skipped.
  const saved = [...slugs]
    .reverse()
    .map((slug) => catalog.find((item) => item.slug === slug))
    .filter(Boolean);

  return (
    <section className="dashboard-content">
      <div className="page-heading">
        <h1>My Wishlist</h1>
        <p>Save the destinations you want to explore later.</p>
      </div>

      <div className="dest-grid" style={{ marginTop: 26 }}>
        {status === "loading" && <div className="state-box">Loading your wishlist...</div>}

        {status === "error" && (
          <div className="state-box">
            <h3>Could not load your wishlist</h3>
            <p>{errorText}</p>
            <button type="button" className="btn btn-primary" onClick={retry}>Try again</button>
          </div>
        )}

        {status === "ready" && saved.length === 0 && (
          <div className="state-box">
            <h3>♡ Your wishlist is empty</h3>
            <p>Tap the heart on any destination to save it here.</p>
            <Link className="btn btn-primary" to="/explore">Explore destinations</Link>
          </div>
        )}

        {status === "ready" && saved.map((item) => <DestinationCard key={item.slug} destination={item} />)}
      </div>
    </section>
  );
}
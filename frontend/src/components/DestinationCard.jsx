import { Link, useNavigate } from "react-router-dom";
import { destEmoji, destGradient, planTripPath } from "../utils/destination";
import WishlistButton from "./WishlistButton";

// One card in the Explore grid (and on the Wishlist page). It receives one destination and just draws it.
export default function DestinationCard({ destination }) {
  const navigate = useNavigate();
  const place = [destination.region, destination.country].filter(Boolean).join(", ");
  const detailPath = "/explore/" + encodeURIComponent(destination.slug);

  return (
    // clicking anywhere on the card opens the destination
    <article className="dest-card" onClick={() => navigate(detailPath)}>
      <div className="dest-cover" style={{ background: destGradient(destination.slug) }}>
        {destEmoji(destination)}
        <WishlistButton slug={destination.slug} name={destination.name} />
      </div>

      <div className="dest-body">
        <h3>{destination.name}</h3>
        <div className="dest-place">{place}</div>
        <div className="dest-desc">{destination.description}</div>

        <div className="tag-row">
          {(destination.tags || []).slice(0, 4).map((tag) => (
            <span className="tag" key={tag}>{tag}</span>
          ))}
        </div>

        {destination.bestSeason && <div className="dest-season">🗓 {destination.bestSeason}</div>}

        {/* stopPropagation: clicking a button must not also trigger the card click above */}
        <div className="dest-actions" onClick={(event) => event.stopPropagation()}>
          <Link className="btn btn-outline" to={detailPath}>View</Link>
          <Link className="btn btn-primary" to={planTripPath(destination)}>Plan a trip</Link>
        </div>
      </div>
    </article>
  );
}
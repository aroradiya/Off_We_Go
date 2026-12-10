import useWishlist from "../hooks/useWishlist";

// The heart. variant "icon" = small round heart on a card, "full" = a wide button with text.
export default function WishlistButton({ slug, name, variant = "icon" }) {
  const { has, toggle } = useWishlist();
  const saved = has(slug);

  function handleClick(event) {
    event.stopPropagation(); // a click on the heart must not also open the card
    toggle(slug);
  }

  const label = saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`;

  if (variant === "full") {
    return (
      <button type="button" className={"btn btn-outline wish-full" + (saved ? " saved" : "")} aria-pressed={saved} onClick={handleClick}>
        {saved ? "♥ Saved to wishlist" : "♡ Save to wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={"wish-btn" + (saved ? " saved" : "")}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      onClick={handleClick}
    >
      {saved ? "♥" : "♡"}
    </button>
  );
}
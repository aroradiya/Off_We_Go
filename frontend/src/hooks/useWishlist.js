import { useContext } from "react";
import { WishlistContext } from "../context/wishlist";

// The wishlist of the logged-in user (kept in the database):
//   slugs   -> the saved destinations, oldest first
//   has(s)  -> is this destination saved?
//   toggle(s) -> save it, or remove it if it is already saved
//   loaded / failed / refresh -> used by the Wishlist page
export default function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return context;
}
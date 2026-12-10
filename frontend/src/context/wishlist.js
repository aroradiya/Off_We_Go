import { createContext } from "react";

// The box that holds the wishlist for the whole app.
// WishlistContext.jsx fills it; components read it with the useWishlist() hook.
export const WishlistContext = createContext(null);
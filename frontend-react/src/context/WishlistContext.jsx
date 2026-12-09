import { useCallback, useEffect, useMemo, useState } from "react";
import { addToWishlist, getWishlist, removeFromWishlist } from "../api/client";
import { useAuth } from "./auth";
import { WishlistContext } from "./wishlist";

const NOTHING_SAVED = []; // one shared empty list, so the value does not change on every render

// Before the wishlist lived in the database it was saved in this browser only.
// This moves such a list into the database once, then forgets the old copy.
async function moveOldWishlist(userKey, slugs) {
  const oldKey = "offwegoWishlist:" + userKey;

  let old = [];
  try {
    const list = JSON.parse(localStorage.getItem(oldKey) || "[]");
    old = Array.isArray(list) ? list.filter((item) => typeof item === "string") : [];
  } catch {
    return slugs;
  }

  let allDone = true;
  const merged = [...slugs];
  for (const slug of old) {
    if (merged.includes(slug)) continue;
    try {
      await addToWishlist(slug);
      merged.push(slug);
    } catch (error) {
      if (error.status !== 404) allDone = false; // 404 = that destination no longer exists, just skip it
    }
  }

  // keep the old copy if something went wrong, so the next visit can try again
  if (allDone) {
    try {
      localStorage.removeItem(oldKey);
    } catch {
      // storage blocked: nothing to clean up
    }
  }
  return merged;
}

// Keeps the logged-in user's wishlist for the whole app. It lives in the database, so it is the
// same on every device. Because every heart and the Wishlist page read from this one place,
// they always agree with each other.
export function WishlistProvider({ children }) {
  const { token, user } = useAuth();
  const userKey = user?._id || user?.email || "guest";

  // Stored together with the token it belongs to, so after a logout or another login
  // the previous person's list is never shown.
  const [state, setState] = useState({ token: null, slugs: [], failed: false });

  const mine = state.token === token;
  const slugs = mine ? state.slugs : NOTHING_SAVED;
  const loaded = mine;
  const failed = mine && state.failed;

  // Ask the database again (used when you open the Wishlist page or come back to this tab)
  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const list = await getWishlist();
      setState({ token, slugs: list, failed: false });
    } catch {
      setState((previous) => ({ ...previous, token, failed: true }));
    }
  }, [token]);

  // First load after logging in (also brings an old browser-only wishlist across)
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    (async () => {
      try {
        const list = await moveOldWishlist(userKey, await getWishlist());
        if (!cancelled) setState({ token, slugs: list, failed: false });
      } catch {
        if (!cancelled) setState({ token, slugs: [], failed: true });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, userKey]);

  // Changes made on another device show up when you come back to this tab
  useEffect(() => {
    if (!token) return;
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [token, refresh]);

  // Save or remove one destination. The heart changes at once; if the server says no
  // (or cannot be reached) the heart goes back and we ask the database what is really saved.
  const toggle = useCallback(
    async (slug) => {
      const saved = slugs.includes(slug);
      const without = (list) => list.filter((item) => item !== slug);

      setState((previous) => ({
        ...previous,
        token,
        slugs: saved ? without(previous.slugs) : [...without(previous.slugs), slug],
      }));

      try {
        if (saved) await removeFromWishlist(slug);
        else await addToWishlist(slug);
      } catch {
        setState((previous) => ({
          ...previous,
          slugs: saved ? [...without(previous.slugs), slug] : without(previous.slugs),
        }));
        refresh();
      }
    },
    [slugs, token, refresh]
  );

  const value = useMemo(
    () => ({ slugs, loaded, failed, refresh, toggle, has: (slug) => slugs.includes(slug) }),
    [slugs, loaded, failed, refresh, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useAuth } from "../context/auth";

// The wishlist is a list of destination slugs, saved in this browser (localStorage),
// separately for each logged-in user. There is no backend route for it yet.

const CHANGED = "offwego:wishlist"; // our own "the wishlist changed" signal

// React calls this to be told when the saved list changes.
// "storage" = changed in another tab, CHANGED = changed by us in this tab.
function subscribe(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGED, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGED, callback);
  };
}

function readRaw(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return ""; // storage blocked (private mode): behave like an empty wishlist
  }
}

function parse(raw) {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export default function useWishlist() {
  const { user } = useAuth();
  const key = "offwegoWishlist:" + (user?._id || user?.email || "guest");

  // Every component that calls this hook sees the same saved text,
  // so the heart on a card and the Wishlist page always agree.
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => "");
  const slugs = useMemo(() => parse(raw), [raw]);

  const toggle = useCallback(
    (slug) => {
      const current = parse(readRaw(key));
      const next = current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug];

      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        return; // could not save, so do not pretend it changed
      }
      window.dispatchEvent(new Event(CHANGED));
    },
    [key]
  );

  return { slugs, has: (slug) => slugs.includes(slug), toggle };
}
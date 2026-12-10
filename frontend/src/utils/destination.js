// Small helpers for showing destinations: colours, emoji, and reading the "best season" text.

const GRADIENTS = [
  "linear-gradient(135deg, #2563eb, #60a5fa)",
  "linear-gradient(135deg, #0f766e, #5eead4)",
  "linear-gradient(135deg, #7c3aed, #c4b5fd)",
  "linear-gradient(135deg, #ea580c, #fdba74)",
  "linear-gradient(135deg, #be185d, #f9a8d4)",
  "linear-gradient(135deg, #1d4ed8, #67e8f9)",
];

export const TAG_EMOJI = {
  Adventure: "🏔️",
  Food: "🍜",
  History: "🏛️",
  Nature: "🌿",
  Nightlife: "🌙",
  Shopping: "🛍️",
};

// The same destination always gets the same colour (calculated from its slug)
export function destGradient(slug) {
  let hash = 0;
  for (const char of String(slug || "")) hash = (hash * 31 + char.charCodeAt(0)) % 1000003;
  return GRADIENTS[hash % GRADIENTS.length];
}

// The emoji of the first tag we know
export function destEmoji(destination) {
  for (const tag of destination.tags || []) {
    if (TAG_EMOJI[tag]) return TAG_EMOJI[tag];
  }
  return "📍";
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MONTH_WORDS = MONTH_NAMES.map((name) => name.toLowerCase()).join("|");
const RANGE = new RegExp(`(${MONTH_WORDS})\\s+(?:to|through|-|–)\\s+(${MONTH_WORDS})`, "gi");

// Turns text like "March to June, and December to February" into a Set of month
// numbers (0 = January). A range can wrap around the year end (December to February).
// Returns null when no "X to Y" range can be read, so such a destination is never
// hidden by the month filter by mistake.
export function seasonMonths(text) {
  const months = new Set();
  let found = false;

  for (const match of String(text || "").matchAll(RANGE)) {
    found = true;
    let month = MONTH_NAMES.findIndex((name) => name.toLowerCase() === match[1].toLowerCase());
    const last = MONTH_NAMES.findIndex((name) => name.toLowerCase() === match[2].toLowerCase());
    months.add(month);
    while (month !== last) {
      month = (month + 1) % 12;
      months.add(month);
    }
  }

  return found ? months : null;
}

// The link that opens the trip wizard with this destination already chosen
export function planTripPath(destination) {
  return "/trips/new?destination=" + encodeURIComponent(destination.name);
}
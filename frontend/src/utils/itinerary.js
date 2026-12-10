// Pure functions for itineraries: no React in here, so they are easy to read and test.

export const MAX_ACTIVITIES_PER_DAY = 20;

// "Hill Station" -> "hill-station" (same rule the backend uses to make a destination's web address)
export function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// Number of days between two "YYYY-MM-DD" dates, counting both ends
export function tripDayCount(startDate, endDate) {
  const [y1, m1, d1] = startDate.split("-").map(Number);
  const [y2, m2, d2] = endDate.split("-").map(Number);
  const start = Date.UTC(y1, m1 - 1, d1);
  const end = Date.UTC(y2, m2 - 1, d2);
  return Math.round((end - start) / 86400000) + 1;
}

// "2026-12-20" + day 0 -> "Sun, 20 Dec" (UTC, so the date never shifts with the time zone)
export function dayLabel(startDate, dayIndex) {
  const [year, month, day] = startDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + dayIndex)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

// What a destination that is not in the catalog gets
const GENERIC_PLAN = {
  title: "Explore",
  items: [
    { icon: "📍", name: "Explore the City", description: "Discover popular attractions and local experiences.", interests: ["Nature"] },
    { icon: "🍴", name: "Local Cuisine", description: "Try some of the destination's local food.", interests: ["Food"] },
    { icon: "🌅", name: "Evening Exploration", description: "Enjoy a relaxed evening around the destination.", interests: ["Nature"] },
  ],
};

// Picks the suggested plan for one day (day = 1, 2, 3 ...).
// plans = the catalog's day plans as [{ title, items }], or null when the destination is not in the catalog.
function planForDay(trip, plans, day) {
  if (!plans) return { ...GENERIC_PLAN, title: "Explore " + trip.destination };

  const wanted = trip.interests || [];
  const ordered = [];

  // keep the day plans that match what the traveller likes (all of them if they chose nothing)
  plans.forEach((plan) => {
    const matching = plan.items.filter((activity) =>
      (activity.interests || []).some((interest) => wanted.includes(interest))
    );
    if (wanted.length === 0 || matching.length > 0) {
      ordered.push({ title: plan.title, items: matching.length > 0 ? matching : plan.items });
    }
  });

  // nothing matched: use everything
  if (ordered.length === 0) plans.forEach((plan) => ordered.push(plan));

  // day 1 gets plan 1, day 2 gets plan 2 ... and it starts again when plans run out
  return ordered[(day - 1) % ordered.length];
}

// The whole suggested itinerary for a trip: one entry per day
export function buildSuggestedItinerary(trip, plans) {
  const days = [];
  const total = tripDayCount(trip.startDate, trip.endDate);

  for (let day = 1; day <= total; day++) {
    const plan = planForDay(trip, plans, day);
    days.push({
      title: plan.title,
      activities: plan.items.map((activity) => ({
        icon: activity.icon,
        name: activity.name,
        description: activity.description,
        time: "",
      })),
    });
  }

  return days;
}

// The catalog calls a day's list "activities"; the generator above calls it "items"
export function catalogToPlans(destination) {
  if (!Array.isArray(destination?.dayPlans) || destination.dayPlans.length === 0) return null;
  return destination.dayPlans.map((plan) => ({ title: plan.title, items: plan.activities }));
}
import { request } from "./client";

function toTrip(trip) {
  return {
    id: trip._id,
    destination: trip.destination,
    startDate: String(trip.startDate).slice(0, 10),
    endDate: String(trip.endDate).slice(0, 10),
    adults: trip.adults ?? 1,
    children: trip.children ?? 0,
    budgetAmount: trip.budget?.amount || 0,
    currency: trip.budget?.currency || "INR",
    budgetRange: trip.budgetRange || "",
    interests: trip.interests || [],
    notes: trip.notes || "",
    coverUrl: trip.coverImage?.url || "",
  };
}

const tripPath = (id) => "/trips/" + encodeURIComponent(id);

export async function listTrips() {
  const data = await request("/trips");
  return data.trips.map(toTrip);
}

export async function getTrip(id) {
  const data = await request(tripPath(id));
  return toTrip(data.trip);
}

export const createTrip = (body) => request("/trips", { method: "POST", body });

export const updateTrip = (id, body) => request(tripPath(id), { method: "PUT", body });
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
    itinerary: trip.itinerary || [], // NEW: the saved day-by-day plan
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

// NEW: replace the whole itinerary of a trip
export const saveItinerary = (id, days) =>
  request(tripPath(id) + "/itinerary", { method: "PUT", body: { itinerary: days } });

// NEW: delete a trip (the backend also deletes its bookings)
export const deleteTrip = (id) => request(tripPath(id), { method: "DELETE" });

// NEW: upload or replace the cover photo
export async function uploadTripCover(id, file) {
  const formData = new FormData();
  formData.append("cover", file); // the field name the backend (Multer) expects
  const data = await request(tripPath(id) + "/cover", { method: "PUT", body: formData });
  return toTrip(data.trip);
}
import { request } from "./client";

// The database stores a booking one way; the pages want it another way.
// Converting it once, here, keeps every component simple.
function toBooking(booking) {
  return {
    id: booking._id,
    type: booking.type,
    title: booking.title,
    provider: booking.provider || "",
    confirmationNumber: booking.confirmationNumber || "",
    startDate: String(booking.startDate).slice(0, 10), // "2026-12-20"
    endDate: booking.endDate ? String(booking.endDate).slice(0, 10) : "",
    cost: booking.cost || 0,
    currency: booking.currency || "INR",
    status: booking.status,
    notes: booking.notes || "",
    documentUrl: booking.document?.url || "",
    documentName: booking.document?.originalName || "",
  };
}

// ...and the other way round, when we send a booking to the server
function toApiBooking(booking) {
  return {
    type: booking.type,
    title: booking.title,
    provider: booking.provider,
    confirmationNumber: booking.confirmationNumber,
    startDate: booking.startDate,
    endDate: booking.endDate || null, // null clears the end date
    cost: booking.cost,
    currency: booking.currency,
    status: booking.status,
    notes: booking.notes,
  };
}

const base = (tripId) => "/trips/" + encodeURIComponent(tripId) + "/bookings";
const one = (tripId, bookingId) => base(tripId) + "/" + encodeURIComponent(bookingId);

export async function listBookings(tripId) {
  const data = await request(base(tripId));
  return data.bookings.map(toBooking);
}

export async function createBooking(tripId, booking) {
  const data = await request(base(tripId), { method: "POST", body: toApiBooking(booking) });
  return toBooking(data.booking);
}

export async function updateBooking(tripId, bookingId, booking) {
  const data = await request(one(tripId, bookingId), { method: "PUT", body: toApiBooking(booking) });
  return toBooking(data.booking);
}

export async function deleteBooking(tripId, bookingId) {
  await request(one(tripId, bookingId), { method: "DELETE" });
}

export async function uploadBookingDocument(tripId, bookingId, file) {
  const formData = new FormData();
  formData.append("document", file); // the field name the backend (Multer) expects
  const data = await request(one(tripId, bookingId) + "/document", { method: "PUT", body: formData });
  return toBooking(data.booking);
}

export async function deleteBookingDocument(tripId, bookingId) {
  const data = await request(one(tripId, bookingId) + "/document", { method: "DELETE" });
  return toBooking(data.booking);
}
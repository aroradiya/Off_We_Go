import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createBooking,
  deleteBooking,
  deleteBookingDocument,
  listBookings,
  updateBooking,
  uploadBookingDocument,
} from "../api/bookings";
import { listTrips } from "../api/trips";

// Every booking of every trip of the logged-in user, for the Bookings page.
// The backend only lists bookings one trip at a time, so we load the trips first
// and then each trip's bookings, all at once. Each booking gets a "tripId" so we know where it belongs.
// The actions throw on failure, so the page decides how to show the error.
export default function useAllBookings() {
  const [state, setState] = useState({ status: "loading", trips: [], bookings: [], error: "" });
  const [reloadKey, setReloadKey] = useState(0); // add 1 to load everything again

  useEffect(() => {
    let cancelled = false;

    listTrips()
      .then(async (trips) => {
        const lists = await Promise.all(trips.map((trip) => listBookings(trip.id)));
        const bookings = lists.flatMap((list, index) =>
          list.map((booking) => ({ ...booking, tripId: trips[index].id }))
        );
        if (!cancelled) setState({ status: "ready", trips, bookings, error: "" });
      })
      .catch((error) => {
        if (!cancelled) setState({ status: "error", trips: [], bookings: [], error: error.message });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setState((previous) => ({ ...previous, status: "loading" }));
    setReloadKey((key) => key + 1);
  }, []);

  const actions = useMemo(() => {
    // put a saved booking back in the list, never editing the old list in place
    function replace(saved, tripId) {
      setState((previous) => ({
        ...previous,
        bookings: previous.bookings.map((item) => (item.id === saved.id ? { ...saved, tripId } : item)),
      }));
    }

    return {
      async add(tripId, data) {
        const saved = await createBooking(tripId, data);
        setState((previous) => ({ ...previous, bookings: [...previous.bookings, { ...saved, tripId }] }));
      },
      async update(booking, data) {
        replace(await updateBooking(booking.tripId, booking.id, data), booking.tripId);
      },
      async remove(booking) {
        await deleteBooking(booking.tripId, booking.id);
        setState((previous) => ({
          ...previous,
          bookings: previous.bookings.filter((item) => item.id !== booking.id),
        }));
      },
      async attachDocument(booking, file) {
        replace(await uploadBookingDocument(booking.tripId, booking.id, file), booking.tripId);
      },
      async removeDocument(booking) {
        replace(await deleteBookingDocument(booking.tripId, booking.id), booking.tripId);
      },
    };
  }, []);

  return { ...state, reload, ...actions };
}
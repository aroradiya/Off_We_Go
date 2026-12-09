import { useCallback, useEffect, useMemo, useState } from "react";
import * as api from "../api/bookings";
import { sortBookings } from "../utils/bookings";

// Everything about a trip's bookings in one place: loading them and changing them.
// The trip page owns it, because both the tab title (the count) and the Bookings panel need it.
// The actions throw on failure, so whoever calls them decides how to show the error.
export default function useBookings(tripId) {
  // The list is stored with the trip id it belongs to (same trick as the other pages)
  const [state, setState] = useState({ tripId: null, list: [], error: "" });

  useEffect(() => {
    let cancelled = false;

    api
      .listBookings(tripId)
      .then((list) => !cancelled && setState({ tripId, list: sortBookings(list), error: "" }))
      .catch((error) => !cancelled && setState({ tripId, list: [], error: error.message }));

    return () => {
      cancelled = true;
    };
  }, [tripId]);

  // change the list without ever editing it in place
  const changeList = useCallback((change) => {
    setState((previous) => ({ ...previous, list: sortBookings(change(previous.list)) }));
  }, []);

  const replace = useCallback(
    (saved) => changeList((list) => list.map((item) => (item.id === saved.id ? saved : item))),
    [changeList]
  );

  const actions = useMemo(
    () => ({
      async add(data) {
        const saved = await api.createBooking(tripId, data);
        changeList((list) => [...list, saved]);
      },
      async update(id, data) {
        replace(await api.updateBooking(tripId, id, data));
      },
      async remove(id) {
        await api.deleteBooking(tripId, id);
        changeList((list) => list.filter((item) => item.id !== id));
      },
      async attachDocument(id, file) {
        replace(await api.uploadBookingDocument(tripId, id, file));
      },
      async removeDocument(id) {
        replace(await api.deleteBookingDocument(tripId, id));
      },
    }),
    [tripId, changeList, replace]
  );

  const current = state.tripId === tripId;

  return {
    bookings: current ? state.list : [],
    loading: !current,
    loadError: current ? state.error : "",
    ...actions,
  };
}
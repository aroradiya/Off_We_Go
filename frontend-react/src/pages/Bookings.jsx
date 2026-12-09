import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import BookingForm from "../components/BookingForm";
import BookingRow from "../components/BookingRow";
import ConfirmDialog from "../components/ConfirmDialog";
import FormMessage from "../components/FormMessage";
import useAllBookings from "../hooks/useAllBookings";
import usePageStyles from "../hooks/usePageStyles";
import bookingsCss from "../styles/bookings.css?inline";
import confirmCss from "../styles/confirm.css?inline";
import tripCss from "../styles/trip.css?inline";
import { STATUS_LABELS, formatMoney, sortBookings, totalsByCurrency } from "../utils/bookings";
import { CATEGORIES, categoryOf } from "../utils/bookingCategories";
import { formatDate, todayString } from "../utils/trips";

// { INR: { booked: 5000, planned: 0 } }  ->  "₹5,000"   (nothing to add up -> "—")
function moneyText(totals, key) {
  const parts = Object.entries(totals)
    .filter(([, total]) => total[key] > 0)
    .map(([currency, total]) => formatMoney(total[key], currency));
  return parts.length > 0 ? parts.join(" + ") : "—";
}

// 3 -> "3 bookings", 1 -> "1 booking"
function countText(number) {
  return `${number} ${number === 1 ? "booking" : "bookings"}`;
}

export default function Bookings() {
  // trip.css styles the booking form, confirm.css the "Are you sure?" box
  usePageStyles([tripCss, confirmCss, bookingsCss]);

  const { status, trips, bookings, error, reload, add, update, remove, attachDocument, removeDocument } = useAllBookings();

  // the category card that is selected, and the filters
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [tripFilter, setTripFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // what the buttons are doing right now
  const [adding, setAdding] = useState(false);
  const [addTripId, setAddTripId] = useState(""); // the trip chosen in the "Add booking" form
  const [editing, setEditing] = useState(null); // the booking being edited, or null
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(null); // { text, action } while the "Are you sure?" box is open
  const [pastOpen, setPastOpen] = useState({}); // which "Completed ..." sections are expanded, e.g. { flight: true }

  // Trips that are not over yet come first (soonest first), then the finished ones (latest first)
  const orderedTrips = useMemo(() => {
    const today = todayString();
    return [...trips].sort((a, b) => {
      const aPast = a.endDate < today;
      const bPast = b.endDate < today;
      if (aPast !== bPast) return aPast ? 1 : -1;
      return aPast ? b.startDate.localeCompare(a.startDate) : a.startDate.localeCompare(b.startDate);
    });
  }, [trips]);

  const tripNames = useMemo(() => Object.fromEntries(trips.map((trip) => [trip.id, trip.destination])), [trips]);

  // Search + trip + status first. The category cards count THIS list, so a card
  // never promises more bookings than you would see after clicking it.
  const matching = useMemo(() => {
    const text = query.trim().toLowerCase();
    return sortBookings(
      bookings.filter((booking) => {
        if (tripFilter && booking.tripId !== tripFilter) return false;
        if (statusFilter && booking.status !== statusFilter) return false;
        if (text && !`${booking.title} ${booking.provider} ${booking.confirmationNumber}`.toLowerCase().includes(text)) return false;
        return true;
      })
    );
  }, [bookings, query, tripFilter, statusFilter]);

  // Bookings of trips that have already ended are kept apart (a "Completed ..." section inside each category),
  // so they do not mix with the live ones, the card counts or the totals.
  // Exception: if you pick a completed trip in the trip filter, you clearly want to see it normally.
  const pastTripIds = useMemo(
    () => new Set(trips.filter((trip) => trip.endDate < todayString()).map((trip) => trip.id)),
    [trips]
  );
  const showPastNormally = pastTripIds.has(tripFilter);

  // Completed trips are read-only, so only the other trips can receive a new booking
  const openTrips = useMemo(() => orderedTrips.filter((trip) => !pastTripIds.has(trip.id)), [orderedTrips, pastTripIds]);

  const currentMatching = useMemo(
    () => (showPastNormally ? matching : matching.filter((booking) => !pastTripIds.has(booking.tripId))),
    [matching, pastTripIds, showPastNormally]
  );
  const pastMatching = useMemo(
    () => (showPastNormally ? [] : matching.filter((booking) => pastTripIds.has(booking.tripId))),
    [matching, pastTripIds, showPastNormally]
  );

  const counts = useMemo(() => {
    const result = { all: currentMatching.length };
    currentMatching.forEach((booking) => {
      const key = categoryOf(booking);
      result[key] = (result[key] || 0) + 1;
    });
    return result;
  }, [currentMatching]);

  // then the selected category
  const inCategory = (booking) => category === "all" || categoryOf(booking) === category;
  const shown = currentMatching.filter(inCategory);
  const pastShown = pastMatching.filter(inCategory);

  // "All" = one block per category; a single category = one block.
  // Each block has its current bookings and, separately, the completed ones of that category (latest first).
  const groups = CATEGORIES.slice(1)
    .filter((item) => category === "all" || item.key === category)
    .map((item) => ({
      category: item,
      items: shown.filter((booking) => categoryOf(booking) === item.key),
      pastItems: pastShown.filter((booking) => categoryOf(booking) === item.key).reverse(),
    }))
    .filter((group) => group.items.length > 0 || group.pastItems.length > 0);

  const totals = totalsByCurrency(shown); // cancelled bookings are not counted
  const hasFilters = query.trim() !== "" || tripFilter !== "" || statusFilter !== "" || category !== "all";

  function clearFilters() {
    setCategory("all");
    setQuery("");
    setTripFilter("");
    setStatusFilter("");
  }

  function openAdd() {
    setEditing(null);
    setMessage("");
    // start with the trip picked in the filter (if it can take bookings), otherwise the first open trip
    setAddTripId(openTrips.some((trip) => trip.id === tripFilter) ? tripFilter : openTrips[0]?.id || "");
    setAdding(true);
  }

  function openEdit(booking) {
    setAdding(false);
    setMessage("");
    setEditing(booking);
  }

  // Runs one row action with the row marked busy; failures show as a message
  async function run(id, action) {
    setBusyId(id);
    setMessage("");
    try {
      await action();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusyId(null);
    }
  }

  // the two forms: only reached when saving worked (otherwise the form shows the error)
  async function handleAdd(data) {
    await add(addTripId, data);
    setAdding(false);
  }

  async function handleSave(data) {
    await update(editing, data);
    setEditing(null);
  }

  function handleConfirmed() {
    const { action } = confirm;
    setConfirm(null);
    action();
  }

  function togglePast(key) {
    setPastOpen((previous) => ({ ...previous, [key]: !previous[key] }));
  }

  // "Completed flights", "Completed stays", ... "Completed other bookings"
  function completedLabel(item) {
    return item.key === "other" ? "Completed other bookings" : "Completed " + item.label.toLowerCase();
  }

  // One booking: either its card or, while you edit it, its form. "past" = a completed trip's booking.
  function renderBooking(booking, past) {
    if (editing?.id === booking.id) {
      // the card turns into its edit form
      return <BookingForm key={booking.id} existing={booking} onSave={handleSave} onCancel={() => setEditing(null)} />;
    }

    return (
      <BookingRow
        key={booking.id}
        booking={booking}
        past={past}
        category={CATEGORIES.find((item) => item.key === categoryOf(booking))}
        tripName={tripNames[booking.tripId] || "Trip"}
        busy={busyId === booking.id}
        readOnly={pastTripIds.has(booking.tripId)}
        onEdit={() => openEdit(booking)}
        onAttach={(file) => run(booking.id, () => attachDocument(booking, file))}
        onDelete={() =>
          setConfirm({
            text: `Delete the booking "${booking.title}"?`,
            action: () => run(booking.id, () => remove(booking)),
          })
        }
        onRemoveDocument={() =>
          setConfirm({
            text: `Remove the document from "${booking.title}"?`,
            action: () => run(booking.id, () => removeDocument(booking)),
          })
        }
      />
    );
  }

  const ready = status === "ready";

  return (
    <section className="dashboard-content">
      <div className="welcome-section">
        <div>
          <h1>My Bookings</h1>
          <p>All your travel reservations, organized in one place.</p>
        </div>

        <button
          type="button"
          className="new-trip-btn"
          disabled={!ready || openTrips.length === 0}
          title={ready && trips.length > 0 && openTrips.length === 0 ? "All your trips are completed, so no bookings can be added" : undefined}
          onClick={openAdd}
        >
          <span>+</span>
          Add Booking
        </button>
      </div>

      {status === "loading" && <p className="bk-empty">Loading your bookings...</p>}

      {status === "error" && (
        <div className="bk-empty">
          <p>{error}</p>
          <button type="button" className="bk-btn primary" onClick={reload}>Try again</button>
        </div>
      )}

      {ready && trips.length === 0 && (
        <div className="bk-empty">
          <p>You have no trips yet, and every booking belongs to a trip.</p>
          <Link className="bk-btn primary" to="/trips/new">Plan a trip</Link>
        </div>
      )}

      {ready && trips.length > 0 && (
        <>
          <div className="bk-categories">
            {CATEGORIES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={"bk-category" + (category === item.key ? " selected" : "")}
                aria-pressed={category === item.key}
                onClick={() => setCategory(item.key)}
              >
                <span className="bk-category-icon">{item.icon}</span>
                <span className="bk-category-name">{item.label}</span>
                <span className="bk-category-count">{countText(counts[item.key] || 0)}</span>
              </button>
            ))}
          </div>

          <div className="bk-filters">
            <input
              type="search"
              placeholder="Search by title, provider or reference"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />

            <select value={tripFilter} onChange={(event) => setTripFilter(event.target.value)} aria-label="Filter by trip">
              <option value="">All trips</option>
              {orderedTrips.map((trip) => (
                <option key={trip.id} value={trip.id}>{trip.destination}</option>
              ))}
            </select>

            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <div className="bk-summary">
            <span className="bk-pill blue">{countText(shown.length)}</span>
            <span className="bk-pill green">Booked: {moneyText(totals, "booked")}</span>
            <span className="bk-pill amber">Planned: {moneyText(totals, "planned")}</span>
          </div>

          <FormMessage>{message}</FormMessage>

          {adding && openTrips.length > 0 && (
            <div className="bk-add">
              <label className="bk-add-trip">
                <span>Add this booking to which trip?</span>
                <select value={addTripId} onChange={(event) => setAddTripId(event.target.value)}>
                  {openTrips.map((trip) => (
                    <option key={trip.id} value={trip.id}>
                      {trip.destination} ({formatDate(trip.startDate)} - {formatDate(trip.endDate)})
                    </option>
                  ))}
                </select>
              </label>

              {/* the form keeps what you typed if you change the trip above */}
              <BookingForm
                key="add"
                existing={null}
                initialType={category === "all" ? undefined : category}
                onSave={handleAdd}
                onCancel={() => setAdding(false)}
              />
            </div>
          )}

          {bookings.length === 0 && !adding && (
            <div className="bk-empty">
              <p>No bookings yet. Use "Add Booking" to save your flights, stays and other reservations.</p>
            </div>
          )}

          {bookings.length > 0 && shown.length === 0 && pastShown.length === 0 && (
            <div className="bk-empty">
              <p>No bookings match your filters.</p>
              {hasFilters && <button type="button" className="bk-btn" onClick={clearFilters}>Clear filters</button>}
            </div>
          )}

          {bookings.length > 0 && shown.length === 0 && pastShown.length > 0 && (
            <div className="bk-empty">
              <p>No current bookings match your filters. Matches from completed trips are in the "Completed" sections below.</p>
            </div>
          )}

          {groups.map((group) => (
            <section className="bk-group" key={group.category.key}>
              <h2>
                {group.category.icon} {group.category.label} <span>({group.items.length})</span>
              </h2>

              {group.items.map((booking) => renderBooking(booking, false))}

              {/* completed trips' bookings of THIS category: collapsed, muted, and not in the totals */}
              {group.pastItems.length > 0 && (
                <div className="bk-past">
                  <button
                    type="button"
                    className="bk-past-toggle"
                    aria-expanded={Boolean(pastOpen[group.category.key])}
                    onClick={() => togglePast(group.category.key)}
                  >
                    <span>
                      🕓 {completedLabel(group.category)} <em>({group.pastItems.length})</em>
                    </span>
                    <small>{pastOpen[group.category.key] ? "Hide ▴" : "Show ▾"}</small>
                  </button>

                  {pastOpen[group.category.key] && (
                    <div className="bk-past-list">
                      {group.pastItems.map((booking) => renderBooking(booking, true))}
                    </div>
                  )}
                </div>
              )}
            </section>
          ))}
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        message={confirm?.text || ""}
        confirmText="Yes, continue"
        onConfirm={handleConfirmed}
        onCancel={() => setConfirm(null)}
      />
    </section>
  );
}
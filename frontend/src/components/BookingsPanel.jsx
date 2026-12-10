import { useState } from "react";
import BookingCard from "./BookingCard";
import BookingForm from "./BookingForm";
import BudgetCard from "./BudgetCard";
import ConfirmDialog from "./ConfirmDialog";
import FormMessage from "./FormMessage";

// The Bookings tab. "trips" data comes in as props; the booking list and actions come from useBookings().
export default function BookingsPanel({ trip, bookingState, readOnly = false }) {
  const { bookings, loading, loadError, add, update, remove, attachDocument, removeDocument } = bookingState;

  // form: null = closed, "new" = adding, or the booking being edited
  const [form, setForm] = useState(null);
  const [busyId, setBusyId] = useState(null); // the booking a document/delete action is working on
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(null); // { text, action } while the "Are you sure?" box is open

  // Runs one card action with the card marked busy; failures show as a message
  async function run(id, action) {
    setBusyId(id);
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleSave(data) {
    if (form === "new") await add(data);
    else await update(form.id, data);
    setForm(null); // only reached when saving worked (otherwise the form shows the error)
  }

  function askConfirm(text, action) {
    setConfirm({ text, action });
  }

  function handleConfirmed() {
    const { action } = confirm;
    setConfirm(null);
    action();
  }

  return (
    <div>
      <div className="section-heading section-heading-row">
        <div>
          <h2>Your Bookings</h2>
          <p>
            {readOnly
              ? "The bookings of this trip, kept as a record. You can still add or replace documents."
              : "Keep your flights, stays and other bookings for this trip in one place."}
          </p>
        </div>

        {!readOnly && (
          <div className="itinerary-tools">
            <button type="button" className="small-btn primary" onClick={() => setForm("new")}>
              + Add booking
            </button>
          </div>
        )}
      </div>

      <FormMessage>{loadError || message}</FormMessage>

      <BudgetCard
        tripId={trip.id}
        budget={{ amount: trip.budgetAmount, currency: trip.currency }}
        bookings={bookings}
        readOnly={readOnly}
      />

      {/* "key" makes React start a fresh form whenever you switch between add / another booking */}
      {form && !readOnly && (
        <BookingForm
          key={form === "new" ? "new" : form.id}
          existing={form === "new" ? null : form}
          onSave={handleSave}
          onCancel={() => setForm(null)}
        />
      )}

      <div className="booking-list">
        {loading && <p className="empty-bookings">Loading your bookings...</p>}

        {!loading && !loadError && bookings.length === 0 && (
          <p className="empty-bookings">
            {readOnly
              ? "No bookings were saved for this trip."
              : "No bookings yet. Add your flights, stays and other bookings to keep everything for this trip in one place."}
          </p>
        )}

        {bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            busy={busyId === booking.id}
            readOnly={readOnly}
            onEdit={() => setForm(booking)}
            onAttach={(file) => run(booking.id, () => attachDocument(booking.id, file))}
            onDelete={() =>
              askConfirm(`Delete the booking "${booking.title}"?`, () => run(booking.id, () => remove(booking.id)))
            }
            onRemoveDocument={() =>
              askConfirm(`Remove the document from "${booking.title}"?`, () =>
                run(booking.id, () => removeDocument(booking.id))
              )
            }
          />
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirm)}
        message={confirm?.text || ""}
        onConfirm={handleConfirmed}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
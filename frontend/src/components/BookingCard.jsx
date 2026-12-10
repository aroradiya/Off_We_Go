import { useRef } from "react";
import { BOOKING_TYPES, STATUS_LABELS, formatDay, formatMoney } from "../utils/bookings";

// One booking. It only draws it; the panel decides what the buttons actually do.
// readOnly = the booking belongs to a completed trip: no edit or delete, but documents can still be managed.
export default function BookingCard({ booking, busy, readOnly = false, onEdit, onDelete, onAttach, onRemoveDocument }) {
  const info = BOOKING_TYPES[booking.type] || BOOKING_TYPES.other;
  const fileInput = useRef(null);

  const dates =
    booking.endDate && booking.endDate !== booking.startDate
      ? `${formatDay(booking.startDate)} → ${formatDay(booking.endDate)}`
      : formatDay(booking.startDate);

  const meta = [info.label, booking.provider, dates].filter(Boolean).join(" · ");
  const hasDocument = booking.documentUrl.startsWith("https://");

  return (
    <div className={"booking-card" + (booking.status === "cancelled" ? " cancelled" : "")}>
      <span className="booking-icon">{info.icon}</span>

      <div className="booking-main">
        <strong>{booking.title}</strong>
        <p className="booking-meta">{meta}</p>
        {booking.confirmationNumber && <p className="booking-ref">Ref: {booking.confirmationNumber}</p>}
        {booking.notes && <p className="booking-notes">{booking.notes}</p>}

        {hasDocument && (
          <p className="booking-document">
            <a href={booking.documentUrl} target="_blank" rel="noopener noreferrer">
              📎 {booking.documentName || "View document"}
            </a>
            <button type="button" className="booking-document-remove" disabled={busy} onClick={onRemoveDocument}>
              Remove
            </button>
          </p>
        )}
      </div>

      <div className="booking-side">
        <span className={"status-badge " + booking.status}>{STATUS_LABELS[booking.status] || booking.status}</span>
        {booking.cost > 0 && <span className="booking-cost">{formatMoney(booking.cost, booking.currency)}</span>}

        <div className="activity-actions">
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            hidden
            onChange={(event) => {
              const file = event.target.files[0];
              event.target.value = ""; // so choosing the same file again still works
              if (file) onAttach(file);
            }}
          />
          <button type="button" className="icon-btn" disabled={busy} title={hasDocument ? "Replace document" : "Attach document"} onClick={() => fileInput.current.click()}>
            {busy ? "…" : "📎"}
          </button>
          {!readOnly && (
            <>
              <button type="button" className="icon-btn" disabled={busy} title="Edit" onClick={onEdit}>✎</button>
              <button type="button" className="icon-btn" disabled={busy} title="Delete" onClick={onDelete}>✕</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
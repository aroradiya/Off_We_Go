import { useRef } from "react";
import { Link } from "react-router-dom";
import { STATUS_LABELS, formatDay, formatMoney } from "../utils/bookings";

// One booking on the Bookings page, as a card with two parts ("past" = it belongs to a completed trip, shown muted):
// the details on top and the labelled action buttons below.
// It only draws the booking; the page decides what the buttons actually do.
// readOnly = the booking belongs to a completed trip: no Edit / Delete, but documents can still be managed.
export default function BookingRow({ booking, category, tripName, past = false, readOnly = false, busy, onEdit, onDelete, onAttach, onRemoveDocument }) {
  const fileInput = useRef(null);

  const dates =
    booking.endDate && booking.endDate !== booking.startDate
      ? `${formatDay(booking.startDate)} → ${formatDay(booking.endDate)}`
      : formatDay(booking.startDate);

  const datesLine = [dates, booking.confirmationNumber && `Ref: ${booking.confirmationNumber}`]
    .filter(Boolean)
    .join(" · ");

  const hasDocument = booking.documentUrl.startsWith("https://");

  return (
    <div className={"bk-card" + (booking.status === "cancelled" ? " cancelled" : "") + (past ? " past" : "")}>
      <div className="bk-card-top">
        <span className="bk-card-icon" title={category.label}>{category.icon}</span>

        <div className="bk-card-main">
          <strong className="bk-card-title">{booking.title}</strong>
          {booking.provider && <p className="bk-card-provider">{booking.provider}</p>}
          <p className="bk-card-dates">{datesLine}</p>
          {booking.notes && <p className="bk-card-notes">{booking.notes}</p>}

          {hasDocument && (
            <p className="bk-card-doc">
              <a href={booking.documentUrl} target="_blank" rel="noopener noreferrer">
                📎 {booking.documentName || "View document"}
              </a>
              <button type="button" disabled={busy} onClick={onRemoveDocument}>Remove document</button>
            </p>
          )}

          <span className="bk-trip-tag">Trip: {tripName}{past ? " · Completed" : ""}</span>
        </div>

        <div className="bk-card-side">
          <span className={"bk-status " + booking.status}>{STATUS_LABELS[booking.status] || booking.status}</span>
          {booking.cost > 0 && <span className="bk-card-cost">{formatMoney(booking.cost, booking.currency)}</span>}
        </div>
      </div>

      <div className="bk-card-actions">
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

        <Link className="bk-action" to={"/trips/" + booking.tripId}>Open trip ↗</Link>
        <button type="button" className="bk-action" disabled={busy} onClick={() => fileInput.current.click()}>
          {busy ? "Working..." : "📎 Document"}
        </button>
        {!readOnly && (
          <>
            <button type="button" className="bk-action" disabled={busy} onClick={onEdit}>✎ Edit</button>
            <button type="button" className="bk-action danger" disabled={busy} onClick={onDelete}>Delete</button>
          </>
        )}
      </div>
    </div>
  );
}
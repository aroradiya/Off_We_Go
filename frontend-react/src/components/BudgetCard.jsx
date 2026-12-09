import { Link } from "react-router-dom";
import { budgetSummary, formatMoney, totalsByCurrency } from "../utils/bookings";

// The budget bar + the booked/planned totals at the top of the Bookings tab
export default function BudgetCard({ tripId, budget, bookings, readOnly = false }) {
  const totals = totalsByCurrency(bookings);

  return (
    <div className="booking-summary">
      <div className="budget-card">
        {budget.amount > 0 ? <BudgetBar budget={budget} bookings={bookings} /> : (
          <p className="budget-hint">
            {readOnly ? (
              "No budget was set for this trip."
            ) : (
              <>
                No budget set for this trip. <Link to={`/trips/${tripId}/edit`}>Edit the trip</Link> to add one and
                see how much is left.
              </>
            )}
          </p>
        )}
      </div>

      {Object.entries(totals).map(([currency, total]) => (
        <div className="summary-row" key={currency}>
          <span className="summary-chip booked">Booked: {formatMoney(total.booked, currency)}</span>
          {total.planned > 0 && (
            <span className="summary-chip planned">Planned: {formatMoney(total.planned, currency)}</span>
          )}
        </div>
      ))}
    </div>
  );
}

function BudgetBar({ budget, bookings }) {
  const s = budgetSummary(bookings, budget);
  const money = (amount) => formatMoney(amount, budget.currency);

  return (
    <>
      <div className="budget-top">
        <span className="budget-label">Trip budget</span>
        <strong className="budget-total">{money(budget.amount)}</strong>
      </div>

      <div className="budget-bar">
        <div className={"budget-fill booked" + (s.booked > budget.amount ? " over" : "")} style={{ width: s.bookedPercent + "%" }} />
        <div className="budget-fill planned" style={{ width: s.plannedPercent + "%" }} />
      </div>

      <p className={"budget-line" + (s.remaining < 0 ? " over" : "")}>
        Booked {money(s.booked)} ·{" "}
        {s.remaining >= 0 ? `Remaining ${money(s.remaining)}` : `Over budget by ${money(-s.remaining)}`}
      </p>

      {s.planned > 0 && (
        <p className={"budget-line" + (s.afterPlanned < 0 ? " over" : "")}>
          If your planned bookings go ahead:{" "}
          {s.afterPlanned >= 0 ? `${money(s.afterPlanned)} left` : `over budget by ${money(-s.afterPlanned)}`}
        </p>
      )}

      {s.otherCurrency && (
        <p className="budget-note">Bookings in other currencies are not counted against this budget.</p>
      )}
    </>
  );
}
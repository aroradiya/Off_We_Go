import { useState } from "react";
import { MAX_ACTIVITIES_PER_DAY } from "../utils/itinerary";
import ActivityForm from "./ActivityForm";

// One day of the itinerary. It never changes "day" directly. It builds a changed copy
// and hands it to onChange(), and the page above saves it (React state is never edited in place).
export default function DayCard({ day, dayIndex, dateText, onChange, readOnly = false }) {
  const [editing, setEditing] = useState(null); // index of the activity being edited
  const [adding, setAdding] = useState(false);

  const activities = day.activities;

  function setActivities(next) {
    onChange({ ...day, activities: next });
  }

  function move(index, step) {
    const next = [...activities];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setActivities(next);
  }

  function remove(index) {
    setActivities(activities.filter((_, i) => i !== index));
  }

  function saveEdit(index, values) {
    setActivities(activities.map((activity, i) => (i === index ? { ...activity, ...values } : activity)));
    setEditing(null);
  }

  function saveNew(values) {
    setActivities([...activities, { icon: "📍", ...values }]);
    setAdding(false);
  }

  return (
    <div className="itinerary-day">
      <div className="day-header">
        <span className="day-number">Day {dayIndex + 1}</span>
        <span className="day-date">{dateText}</span>
      </div>

      <div className="day-content">
        <h3>{day.title || "Free day"}</h3>

        <div className="activity-list">
          {activities.map((activity, index) =>
            editing === index ? (
              <ActivityForm
                key={index}
                initial={activity}
                onSave={(values) => saveEdit(index, values)}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="activity-item" key={index}>
                <span className="activity-icon">{activity.icon || "📍"}</span>

                <div className="activity-info">
                  <strong>
                    {activity.time && <span className="activity-time">{activity.time}</span>}
                    {activity.name}
                  </strong>
                  {activity.description && <p>{activity.description}</p>}
                </div>

                {!readOnly && (
                  <div className="activity-actions">
                    <button type="button" className="icon-btn" title="Move up" disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
                    <button type="button" className="icon-btn" title="Move down" disabled={index === activities.length - 1} onClick={() => move(index, 1)}>↓</button>
                    <button type="button" className="icon-btn" title="Edit" onClick={() => setEditing(index)}>✎</button>
                    <button type="button" className="icon-btn" title="Remove" onClick={() => remove(index)}>✕</button>
                  </div>
                )}
              </div>
            )
          )}

          {activities.length === 0 && <p className="empty-day">{readOnly ? "Nothing was planned." : "Nothing planned yet."}</p>}
        </div>

        {!readOnly && (
          <div className="add-activity-area">
            {adding ? (
              <ActivityForm onSave={saveNew} onCancel={() => setAdding(false)} />
            ) : (
              <button
                type="button"
                className="small-btn add-btn"
                disabled={activities.length >= MAX_ACTIVITIES_PER_DAY}
                title={activities.length >= MAX_ACTIVITIES_PER_DAY ? `A day can have at most ${MAX_ACTIVITIES_PER_DAY} activities` : undefined}
                onClick={() => setAdding(true)}
              >
                + Add activity
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
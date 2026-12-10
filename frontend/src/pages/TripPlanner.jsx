import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getDestinations } from "../api/client";
import { createTrip, getTrip, updateTrip } from "../api/trips";
import { useAuth } from "../context/auth";
import usePageStyles from "../hooks/usePageStyles";
import plannerCss from "../styles/planner.css?inline";
import { isTripCompleted } from "../utils/completed";
import { INTERESTS } from "../utils/interests";
import { currencySymbol, userCurrency, userPreferences } from "../utils/userPrefs";

const STEPS = ["Destination", "Dates", "Travellers", "Preferences"];

const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

const POPULAR = [
  { name: "Manali", place: "Himachal Pradesh", image: photo("photo-1548013146-72479768bada") },
  { name: "Goa", place: "India", image: photo("photo-1512343879784-a960bf40e7f2") },
  { name: "Dubai", place: "UAE", image: photo("photo-1512453979798-5ea266f8880c") },
  { name: "Paris", place: "France", image: photo("photo-1502602898657-3e91760cbb34") },
];

const FALLBACK_NAMES = ["Manali", "Goa", "Dubai", "Paris", "Bali", "Kerala", "Jaipur", "London"];

function goTo(step) {
  document.getElementById(`step-${step}`)?.scrollIntoView({ behavior: "smooth" });
}

function Counter({ label, hint, value, min, onChange }) {
  return (
    <div className="traveller-row">
      <div>
        <h3>{label}</h3>
        <p>{hint}</p>
      </div>
      <div className="counter">
        <button type="button" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </button>
        <span>{value}</span>
        <button type="button" aria-label={`More ${label}`} disabled={value >= 50} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

export default function TripPlanner() {
  usePageStyles([plannerCss]);

  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const prefs = userPreferences(user); // new trips start from the Profile preferences

  const preset = id ? "" : (params.get("destination") || "").trim().slice(0, 100);

  const [form, setForm] = useState({
    destination: preset,
    startDate: "",
    endDate: "",
    adults: prefs.adults,
    children: prefs.children,
    budget: "",
    currency: userCurrency(user), // the default currency chosen in Settings (an existing trip keeps its own)
    interests: [...prefs.interests],
    notes: "",
  });
  const [search, setSearch] = useState(preset);
  const [names, setNames] = useState(FALLBACK_NAMES);
  const [step, setStep] = useState(0);
  const [error, setError] = useState({ step: -1, text: "" });
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (changes) => setForm((old) => ({ ...old, ...changes }));

  useEffect(() => {
    getDestinations()
      .then((list) => list.length && setNames(list.map((item) => item.name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    getTrip(id)
      .then((trip) => {
        if (!active) return;

        // a completed trip is a read-only record, so it cannot be opened for editing
        if (isTripCompleted(trip)) {
          setLoadError("This trip has been completed, so its details can no longer be edited. You can still view it from My Trips.");
          return;
        }

        setForm({
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          adults: trip.adults,
          children: trip.children,
          budget: trip.budgetAmount || "",
          currency: trip.currency,
          interests: trip.interests,
          notes: trip.notes,
        });
        setSearch(trip.destination);
        setLoading(false);
      })
      .catch((err) => active && setLoadError(err.message));
    return () => {
      active = false;
    };
  }, [id]);

  function choose(name) {
    update({ destination: name });
    setSearch(name);
    setError({ step: -1, text: "" });
  }

  function problem(index) {
    if (index === 0 && !form.destination) return "Please select a destination first.";
    if (index === 1) {
      if (!form.startDate || !form.endDate) return "Please select both start and end dates.";
      if (form.endDate < form.startDate) return "End date cannot be before start date.";
    }
    if (index === 3 && !(Number(form.budget) > 0)) return "Enter a total budget greater than 0.";
    return "";
  }

  function showStep(index) {
    setStep(index);
    goTo(index);
  }

  function next(index) {
    const text = problem(index);
    setError({ step: index, text });
    if (!text) showStep(index + 1);
  }

  function toggleInterest(name) {
    update({
      interests: form.interests.includes(name)
        ? form.interests.filter((item) => item !== name)
        : [...form.interests, name],
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    for (const index of [0, 1, 3]) {
      const text = problem(index);
      if (text) {
        setError({ step: index, text });
        showStep(index);
        return;
      }
    }

    const body = {
      destination: form.destination,
      startDate: form.startDate,
      endDate: form.endDate,
      adults: form.adults,
      children: form.children,
      budget: { amount: Number(form.budget), currency: form.currency },
      interests: form.interests,
      notes: form.notes,
    };

    // a new trip starts from your home city (set on the Profile page)
    if (!id && prefs.homeCity) body.origin = prefs.homeCity;

    setSaving(true);
    setError({ step: -1, text: "" });
    try {
      if (id) await updateTrip(id, body);
      else await createTrip(body);
      navigate("/trips", { state: { message: id ? "Trip updated." : "Trip created." } });
    } catch (err) {
      setError({ step: 3, text: err.message });
      setSaving(false);
    }
  }

  const message = (index) => error.step === index && error.text && <p className="planner-error">{error.text}</p>;

  const matches =
    search.trim() && search !== form.destination
      ? names.filter((name) => name.toLowerCase().includes(search.trim().toLowerCase()))
      : [];

  if (loadError) return <div className="planner">{loadError}</div>;
  if (loading) return <div className="planner">Loading your trip...</div>;

  return (
    <form className="planner" onSubmit={handleSubmit} noValidate>
      <div className="planner-heading">
        <h1>{id ? "Edit Your Trip" : "Plan Your Trip"}</h1>
        <p>Tell us a little about your trip and we'll help you plan it.</p>
      </div>

      <div className="steps">
        {STEPS.map((label, index) => (
          <button
            type="button"
            key={label}
            className={index <= step ? "step done" : "step"}
            onClick={() => showStep(index)}
          >
            <span>{index + 1}</span>
            {label}
          </button>
        ))}
      </div>

      <section id="step-0" className="planner-section">
        <h2>Where do you want to go?</h2>
        <label htmlFor="search">Search destination</label>
        <input
          id="search"
          value={search}
          autoComplete="off"
          placeholder="Search destination..."
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        />
        {matches.map((name) => (
          <button type="button" key={name} className="suggestion" onClick={() => choose(name)}>
            {name}
          </button>
        ))}

        <h3>Popular Destinations</h3>
        <div className="popular">
          {POPULAR.map((item) => (
            <button
              type="button"
              key={item.name}
              className={form.destination === item.name ? "popular-card selected" : "popular-card"}
              onClick={() => choose(item.name)}
            >
              <img src={item.image} alt={item.name} />
              <strong>{item.name}</strong>
              <span>{item.place}</span>
            </button>
          ))}
        </div>

        <p className="summary">
          Selected destination: <strong>{form.destination || "None"}</strong>
        </p>
        {message(0)}
        <div className="buttons">
          <button type="button" className="primary" onClick={() => next(0)}>Next →</button>
        </div>
      </section>

      <section id="step-1" className="planner-section">
        <h2>When are you travelling?</h2>
        <div className="dates">
          <div>
            <label htmlFor="startDate">Start Date</label>
            <input
              id="startDate"
              type="date"
              value={form.startDate}
              onChange={(e) => {
                const startDate = e.target.value;
                update({
                  startDate,
                  endDate: form.endDate && form.endDate < startDate ? startDate : form.endDate,
                });
              }}
            />
          </div>
          <div>
            <label htmlFor="endDate">End Date</label>
            <input
              id="endDate"
              type="date"
              min={form.startDate}
              value={form.endDate}
              onChange={(e) => update({ endDate: e.target.value })}
            />
          </div>
        </div>
        {message(1)}
        <div className="buttons">
          <button type="button" onClick={() => showStep(0)}>← Back</button>
          <button type="button" className="primary" onClick={() => next(1)}>Next →</button>
        </div>
      </section>

      <section id="step-2" className="planner-section">
        <h2>Who is travelling?</h2>
        <Counter label="Adults" hint="Age 13+" value={form.adults} min={1} onChange={(adults) => update({ adults })} />
        <Counter label="Children" hint="Ages 2–12" value={form.children} min={0} onChange={(children) => update({ children })} />
        <p className="summary">
          Total travellers: <strong>{form.adults + form.children}</strong>
        </p>
        <div className="buttons">
          <button type="button" onClick={() => showStep(1)}>← Back</button>
          <button type="button" className="primary" onClick={() => next(2)}>Next →</button>
        </div>
      </section>

      <section id="step-3" className="planner-section">
        <h2>What are your preferences?</h2>
        <label htmlFor="budget">Total budget ({currencySymbol(form.currency)})</label>
        <input
          id="budget"
          type="number"
          min="1"
          placeholder="e.g. 50000"
          value={form.budget}
          onChange={(e) => update({ budget: e.target.value })}
        />

        <h3>Interests</h3>
        <div className="interests">
          {INTERESTS.map(([name, icon]) => (
            <button
              type="button"
              key={name}
              className={form.interests.includes(name) ? "interest selected" : "interest"}
              aria-pressed={form.interests.includes(name)}
              onClick={() => toggleInterest(name)}
            >
              {icon} {name}
            </button>
          ))}
        </div>

        <label htmlFor="notes">Additional preferences</label>
        <textarea
          id="notes"
          rows="4"
          maxLength={1000}
          placeholder="Tell us anything else about your trip..."
          value={form.notes}
          onChange={(e) => update({ notes: e.target.value })}
        />
        {message(3)}
        <div className="buttons">
          <button type="button" onClick={() => showStep(2)}>← Back</button>
          <button type="submit" className="primary" disabled={saving}>
            {saving ? "Saving..." : id ? "Save Changes" : "Create Trip ✈"}
          </button>
        </div>
      </section>
    </form>
  );
}
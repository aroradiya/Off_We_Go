import { useEffect, useMemo, useState } from "react";
import { getDestinations } from "../api/client";
import DestinationCard from "../components/DestinationCard";
import usePageStyles from "../hooks/usePageStyles";
import exploreCss from "../styles/explore.css?inline";
import { MONTH_NAMES, TAG_EMOJI, seasonMonths } from "../utils/destination";

export default function Explore() {
  usePageStyles([exploreCss]);

  // 1) The catalog from the server
  const [destinations, setDestinations] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [errorText, setErrorText] = useState("");
  const [reloadKey, setReloadKey] = useState(0); // add 1 to fetch the catalog again

  // 2) What the visitor typed or picked. Each filter is one piece of state.
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("");
  const [month, setMonth] = useState("");
  const [tag, setTag] = useState("");
  const [sortBy, setSortBy] = useState("name");

  // Load the catalog when the page appears (and again whenever reloadKey changes)
  useEffect(() => {
    let cancelled = false; // if we leave the page early, ignore the late reply

    getDestinations()
      .then((list) => {
        if (cancelled) return;
        setDestinations(list);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorText(error.message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retry() {
    setStatus("loading");
    setReloadKey((key) => key + 1);
  }

  // Dropdown and chip options are built from the catalog itself
  const countries = useMemo(
    () => [...new Set(destinations.map((d) => d.country))].sort(),
    [destinations]
  );
  const tags = useMemo(
    () => [...new Set(destinations.flatMap((d) => d.tags || []))].sort(),
    [destinations]
  );

  // The list that is actually shown = catalog + filters + sort.
  // useMemo recalculates it only when the catalog or a filter changes.
  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();

    const list = destinations.filter((d) => {
      if (text && !`${d.name} ${d.country} ${d.region || ""}`.toLowerCase().includes(text)) return false;
      if (country && d.country !== country) return false;
      if (tag && !(d.tags || []).includes(tag)) return false;

      if (month !== "") {
        const months = seasonMonths(d.bestSeason);
        // season text we cannot read: keep the destination rather than hide it by mistake
        if (months && !months.has(Number(month))) return false;
      }
      return true;
    });

    return list.sort((a, b) =>
      sortBy === "country"
        ? a.country.localeCompare(b.country) || a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name)
    );
  }, [destinations, query, country, month, tag, sortBy]);

  const hasFilters = query.trim() !== "" || country !== "" || month !== "" || tag !== "";

  function clearFilters() {
    setQuery("");
    setCountry("");
    setMonth("");
    setTag("");
  }

  return (
    <section className="dashboard-content">
      <div className="page-heading">
        <h1>Explore destinations</h1>
        <p>Find your next trip, then plan it in a few clicks.</p>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="Search by place, country or region"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        <select value={country} onChange={(event) => setCountry(event.target.value)}>
          <option value="">All countries</option>
          {countries.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>

        <select value={month} onChange={(event) => setMonth(event.target.value)}>
          <option value="">Any month</option>
          {MONTH_NAMES.map((name, index) => (
            <option key={name} value={index}>Best in {name}</option>
          ))}
        </select>

        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          <option value="name">Sort: A to Z</option>
          <option value="country">Sort: Country</option>
        </select>
      </div>

      <div className="chips">
        <button type="button" className={"chip" + (tag === "" ? " selected" : "")} onClick={() => setTag("")}>
          All
        </button>
        {tags.map((name) => (
          <button
            key={name}
            type="button"
            className={"chip" + (tag === name ? " selected" : "")}
            onClick={() => setTag(name)}
          >
            {TAG_EMOJI[name] ? TAG_EMOJI[name] + " " : ""}{name}
          </button>
        ))}
      </div>

      <div className="results-bar">
        <span>
          {status === "ready" && `${visible.length} ${visible.length === 1 ? "destination" : "destinations"}`}
        </span>
        {hasFilters && <button type="button" onClick={clearFilters}>Clear filters</button>}
      </div>

      <div className="dest-grid">
        {status === "loading" && <div className="state-box">Loading destinations...</div>}

        {status === "error" && (
          <div className="state-box">
            <h3>Could not load destinations</h3>
            <p>{errorText}</p>
            <button type="button" className="btn btn-primary" onClick={retry}>Try again</button>
          </div>
        )}

        {status === "ready" && destinations.length === 0 && (
          <div className="state-box"><h3>No destinations yet</h3><p>The catalog is empty.</p></div>
        )}

        {status === "ready" && destinations.length > 0 && visible.length === 0 && (
          <div className="state-box">
            <h3>No destinations match</h3>
            <p>Try a different search or clear the filters.</p>
          </div>
        )}

        {/* "key" helps React tell the cards apart when the list changes */}
        {status === "ready" && visible.map((d) => <DestinationCard key={d.slug} destination={d} />)}
      </div>
    </section>
  );
}
import React, { useState, useEffect } from "react";
import "./FloodWarn.css";

// Mendenhall Valley. Asking NWS for alerts at a point covers both zone-wide and
// county-wide flood products, and keeps working if NWS renumbers its zones
// (the old zone AKZ025 no longer exists; the valley is now AKZ325 / AKC110).
const NWS_ALERTS_URL = "https://api.weather.gov/alerts/active?point=58.38,-134.57";
const NWS_SUICIDE_BASIN = "https://www.weather.gov/ajk/suicideBasin";
const REFRESH_MS = 10 * 60 * 1000;

// Flood-related NWS products, most serious first
const FLOOD_EVENTS = [
  "Flash Flood Warning",
  "Flood Warning",
  "Flash Flood Watch",
  "Flood Watch",
  "Flood Advisory",
  "Hydrologic Outlook",
];

const severityOf = (event) => {
  if (/warning/i.test(event)) return "warning";
  if (/watch/i.test(event)) return "watch";
  return "advisory";
};

const FloodWarn = () => {
  // status: loading | clear | alert | error
  const [state, setState] = useState({ status: "loading", label: "Checking NWS…", url: NWS_SUICIDE_BASIN });

  useEffect(() => {
    let cancelled = false;

    const fetchFloodStatus = async () => {
      try {
        const response = await fetch(NWS_ALERTS_URL, { headers: { Accept: "application/geo+json" } });
        if (!response.ok) throw new Error(`NWS responded ${response.status}`);
        const data = await response.json();

        const flood = (data.features || [])
          .map((f) => f.properties)
          .filter((p) => FLOOD_EVENTS.includes(p.event))
          .sort((a, b) => FLOOD_EVENTS.indexOf(a.event) - FLOOD_EVENTS.indexOf(b.event));

        if (cancelled) return;
        if (flood.length > 0) {
          const top = flood[0];
          setState({
            status: "alert",
            severity: severityOf(top.event),
            label: `NWS: ${top.event}`,
            title: top.headline || top.event,
            url: NWS_SUICIDE_BASIN,
          });
        } else {
          setState({ status: "clear", label: "NWS: No flood alerts", url: NWS_SUICIDE_BASIN });
        }
      } catch (error) {
        console.error("Error fetching NWS flood status:", error);
        if (!cancelled) setState({ status: "error", label: "NWS: check status", url: NWS_SUICIDE_BASIN });
      }
    };

    fetchFloodStatus();
    const interval = setInterval(fetchFloodStatus, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const cls = ["flood-status-btn", `is-${state.status}`, state.severity ? `is-${state.severity}` : ""].join(" ");

  return (
    <a
      href={state.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
      title={state.title || "National Weather Service flood alerts for the Mendenhall Valley"}
      aria-live="polite"
    >
      <span className="flood-status-dot" aria-hidden="true" />
      <span className="flood-status">{state.label}</span>
    </a>
  );
};

export default FloodWarn;

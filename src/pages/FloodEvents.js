import React, { useEffect, useMemo, useState } from "react";
import CompareImage from "react-compare-image";
import { NavLink } from "react-router-dom";
import FloodGraph from "./FloodGraph";
import FloodTable from "./FloodTable";
import { loadFloodEvents, formatDate, formatFt } from "./floodEventsData";
import "./FloodEvents.css";

const BEFORE_IMAGE = "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/1893_glacier.jpg";
const AFTER_IMAGE = "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/2018_glacier.jpg";

const useIsMobile = (query = "(max-width: 860px)") => {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return isMobile;
};

const Stat = ({ value, label, detail }) => (
  <div className="stat">
    <span className="stat-label">{label}</span>
    <span className="stat-number">{value}</span>
    {detail && <span className="stat-detail">{detail}</span>}
  </div>
);

const FloodEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [highlightedId, setHighlightedId] = useState(null);
  const [focus, setFocus] = useState(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    let cancelled = false;
    loadFloodEvents()
      .then((list) => !cancelled && setEvents(list))
      .catch((err) => {
        console.error("Error loading flood events:", err);
        if (!cancelled) setError(true);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    if (!events.length) return null;
    const latest = events[0];
    const first = events[events.length - 1];
    const largest = events.reduce((best, e) => (e.peakFt > best.peakFt ? e : best), events[0]);
    const major = events.filter((e) => e.stage?.key === "major");
    return { latest, first, largest, major };
  }, [events]);

  return (
    <div className="events-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Flood events</span>
          <h1>Mendenhall Valley flood record</h1>
          <p>
            Every glacial lake outburst flood from Suicide Basin that raised Mendenhall Lake to 8 ft (action stage) or
            higher{stats ? ` since ${formatDate(stats.first.peakDate)}` : ""}, from National Weather Service records.
          </p>
        </div>
      </header>

      <section className="container events-stats-wrap" aria-label="Flood record at a glance">
        <div className="events-stats">
          <Stat
            label="Recorded floods"
            value={stats ? events.length : "—"}
            detail={stats ? `${stats.first.year} – ${stats.latest.year}` : null}
          />
          <Stat
            label="Highest peak"
            value={stats ? formatFt(stats.largest.peakFt) : "—"}
            detail={stats ? formatDate(stats.largest.peakDate) : null}
          />
          <Stat
            label="Major floods"
            value={stats ? stats.major.length : "—"}
            detail={stats && stats.major.length ? `All since ${stats.major[stats.major.length - 1].year}` : null}
          />
          <Stat
            label="Most recent flood"
            value={stats ? formatDate(stats.latest.peakDate) : "—"}
            detail={
              stats ? `${formatFt(stats.latest.peakFt)}${stats.latest.stage ? ` · ${stats.latest.stage.label}` : ""}` : null
            }
          />
        </div>
      </section>

      {!isMobile && events.length > 0 && (
        <section className="container events-section" aria-label="Flood charts">
          <FloodGraph
            events={events}
            highlightedId={highlightedId}
            onHighlight={setHighlightedId}
            onSelect={(id) => setFocus({ id, at: Date.now() })}
          />
        </section>
      )}

      <section className="container events-section">
        <FloodTable
          events={events}
          loading={loading}
          error={error}
          highlightedId={highlightedId}
          onHighlight={setHighlightedId}
          focusId={focus}
        />
        <p className="events-source">
          Source: National Weather Service Juneau flood records, with flood stages as classified by the NWS, and the
          USGS Mendenhall Lake gauge (15052500).
        </p>
      </section>

      <section className="container events-section">
        <h2 className="section-title">Suicide Basin: the source of the floods</h2>
        <p className="events-lede">Slide to compare Mendenhall Glacier and Suicide Basin in 1893 and 2018.</p>
        <div className="events-split">
          <div className="image-comparison-container">
            <CompareImage
              leftImage={BEFORE_IMAGE}
              rightImage={AFTER_IMAGE}
              leftImageLabel="1893"
              rightImageLabel="2018"
              handle={<div className="compare-handle" />}
            />
          </div>
          <article className="card events-sb-card">
            <p>
              Suicide Basin is an over-deepened bedrock basin about 3 km up the Mendenhall Glacier in Juneau, Alaska.
              It was formed by the retreat of the Suicide Glacier, which left an open space alongside the Mendenhall
              Glacier. Mendenhall Glacier acts as a dam that allows meltwater to accumulate in the basin. When water
              stored in the basin escapes beneath the ice dam, billions of gallons of water can be released into
              Mendenhall Lake, leading to flooding downstream.
            </p>
            <NavLink to="/suicide-basin" className="btn btn-outline">
              Learn more about Suicide Basin
            </NavLink>
          </article>
        </div>
      </section>
    </div>
  );
};

export default FloodEvents;

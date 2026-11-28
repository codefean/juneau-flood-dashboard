// FloodTable.js: every recorded outburst flood, sortable and filterable by flood stage.
// On phones each event shows as a card.
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FLOOD_STAGES,
  FLOOD_EVENTS_CSV_URL,
  formatDate,
  formatFt,
  formatNumber,
} from "./floodEventsData";
import "./FloodTable.css";

const COLUMNS = [
  { key: "peakDate", label: "Peak date", type: "date", format: formatDate },
  { key: "peakFt", label: "Peak lake level", type: "number", format: formatFt, numeric: true },
  { key: "stage", label: "Stage", type: "stage" },
  { key: "peakCfs", label: "Peak river flow (cfs)", type: "number", format: formatNumber, numeric: true },
  { key: "releaseDate", label: "Release began", type: "date", format: formatDate },
  { key: "releaseFt", label: "Lake level at release", type: "number", format: formatFt, numeric: true },
  { key: "releaseCfs", label: "River flow at release (cfs)", type: "number", format: formatNumber, numeric: true },
];

const PREVIEW_ROWS = 8;

const sortValue = (event, column) => {
  const v = event[column.key];
  if (column.type === "stage") return v ? v.min : null;
  if (column.type === "date") return v ? v.getTime() : null;
  return v;
};

const FloodTable = ({ events = [], loading, error, highlightedId, onHighlight = () => {}, focusId }) => {
  const [sort, setSort] = useState({ key: "peakDate", dir: "desc" });
  const [stageFilter, setStageFilter] = useState("all");
  const [expanded, setExpanded] = useState(false);
  const rowRefs = useRef({});

  const counts = useMemo(() => {
    const c = { all: events.length };
    FLOOD_STAGES.forEach((s) => {
      c[s.key] = events.filter((e) => e.stage?.key === s.key).length;
    });
    return c;
  }, [events]);

  const rows = useMemo(() => {
    const column = COLUMNS.find((c) => c.key === sort.key);
    const filtered = stageFilter === "all" ? events : events.filter((e) => e.stage?.key === stageFilter);
    return [...filtered].sort((a, b) => {
      const av = sortValue(a, column);
      const bv = sortValue(b, column);
      if (av === null && bv === null) return 0;
      if (av === null) return 1; // blanks last
      if (bv === null) return -1;
      return sort.dir === "asc" ? av - bv : bv - av;
    });
  }, [events, sort, stageFilter]);

  const visibleRows = expanded ? rows : rows.slice(0, PREVIEW_ROWS);

  // A point clicked in the chart: make sure its row is shown, then bring it into view
  useEffect(() => {
    if (!focusId?.id) return;
    const index = rows.findIndex((e) => e.id === focusId.id);
    if (index === -1) {
      setStageFilter("all");
      setExpanded(true);
    } else if (index >= PREVIEW_ROWS) {
      setExpanded(true);
    }
    requestAnimationFrame(() => {
      rowRefs.current[focusId.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    // only when a new point is clicked
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);

  const toggleSort = (key) => {
    setSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" },
    );
  };

  const renderCell = (event, column) => {
    if (column.type === "stage") {
      return event.stage ? (
        <span
          className="stage-dot event-stage-dot"
          style={{ background: event.stage.color }}
          title={event.stage.longLabel}
          role="img"
          aria-label={event.stage.longLabel}
        />
      ) : (
        <span className="cell-muted">—</span>
      );
    }
    const text = column.format(event[column.key]);
    return text === "—" ? <span className="cell-muted">—</span> : text;
  };

  return (
    <article className="card flood-table-card">
      <header className="flood-table-head">
        <div>
          <h3 className="flood-table-title">All recorded floods</h3>
          <p className="flood-table-subtitle">
            Sort by any column, or show one flood stage. Peak levels are at the Mendenhall Lake gauge (USGS 15052500); flood stages are as classified by the NWS.
          </p>
        </div>
        <a className="btn btn-ghost flood-table-download" href={FLOOD_EVENTS_CSV_URL} download>
          Download CSV
        </a>
      </header>

      <div className="stage-filters" role="group" aria-label="Show flood stage">
        <button
          type="button"
          className={`stage-filter ${stageFilter === "all" ? "is-active" : ""}`}
          aria-pressed={stageFilter === "all"}
          onClick={() => setStageFilter("all")}
        >
          All <span className="stage-filter-count">{counts.all}</span>
        </button>
        {FLOOD_STAGES.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`stage-filter ${stageFilter === s.key ? "is-active" : ""}`}
            aria-pressed={stageFilter === s.key}
            onClick={() => setStageFilter(s.key)}
            disabled={!counts[s.key]}
          >
            <span className="stage-dot" style={{ background: s.color }} aria-hidden="true" />
            {s.label} <span className="stage-filter-count">{counts[s.key]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <p className="flood-table-status">Loading flood records…</p>
      ) : error ? (
        <p className="flood-table-status">The flood records couldn’t be loaded. Please try again later.</p>
      ) : (
        <>
          <div className="flood-table-scroll">
            <table className="flood-table">
              <thead>
                <tr>
                  {COLUMNS.map((c) => {
                    const active = sort.key === c.key;
                    return (
                      <th
                        key={c.key}
                        scope="col"
                        className={c.numeric ? "is-numeric" : ""}
                        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                      >
                        <button type="button" className="sort-button" onClick={() => toggleSort(c.key)}>
                          {c.label}
                          <span className={`sort-icon ${active ? `is-${sort.dir}` : ""}`} aria-hidden="true" />
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((event) => (
                  <tr
                    key={event.id}
                    ref={(el) => {
                      rowRefs.current[event.id] = el;
                    }}
                    className={event.id === highlightedId ? "is-highlighted" : ""}
                    onMouseEnter={() => onHighlight(event.id)}
                    onMouseLeave={() => onHighlight(null)}
                    style={{ "--row-stage": event.stage?.color || "transparent" }}
                  >
                    {COLUMNS.map((c) => (
                      <td key={c.key} className={c.numeric ? "is-numeric" : ""} data-label={c.label}>
                        {renderCell(event, c)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {rows.length > PREVIEW_ROWS && (
            <button type="button" className="btn btn-ghost flood-table-more" onClick={() => setExpanded((v) => !v)}>
              {expanded ? "Show fewer" : `Show all ${rows.length} floods`}
            </button>
          )}
        </>
      )}
    </article>
  );
};

export default FloodTable;

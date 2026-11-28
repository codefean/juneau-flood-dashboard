// FloodGraph.js: flood event charts for the Flood Events page.
//  - Timeline: every event's peak lake level, over the NWS flood stage bands
//  - Floods per year: number of events each year, split by flood stage
import React, { useMemo } from "react";
import {
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FLOOD_STAGES, formatDate, formatFt, formatNumber } from "./floodEventsData";
import "./FloodGraph.css";

const AXIS_TICK = { fontSize: 12, fill: "#9fb4c7" };
const GRID = "rgba(255,255,255,0.07)";

const EventTooltip = ({ active, payload }) => {
  const e = active && payload && payload[0] && payload[0].payload;
  if (!e) return null;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-date">{formatDate(e.peakDate)}</span>
      <span className="chart-tooltip-value">{formatFt(e.peakFt)}</span>
      {e.stage && (
        <span className="chart-tooltip-stage">
          <span className="stage-dot" style={{ background: e.stage.color }} aria-hidden="true" />
          {e.stage.longLabel}
        </span>
      )}
      {e.peakCfs !== null && <span className="chart-tooltip-meta">Peak river flow {formatNumber(e.peakCfs)} cfs</span>}
      {e.releaseDate && <span className="chart-tooltip-meta">Release began {formatDate(e.releaseDate)}</span>}
    </div>
  );
};

const YearTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const total = payload.reduce((sum, p) => sum + (p.value || 0), 0);
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-date">{label}</span>
      <span className="chart-tooltip-value">
        {total} {total === 1 ? "flood" : "floods"}
      </span>
      {payload
        .filter((p) => p.value)
        .reverse()
        .map((p) => (
          <span key={p.dataKey} className="chart-tooltip-stage">
            <span className="stage-dot" style={{ background: p.color }} aria-hidden="true" />
            {p.value} {p.name}
          </span>
        ))}
    </div>
  );
};

const FloodGraph = ({ events = [], highlightedId, onHighlight = () => {}, onSelect = () => {} }) => {
  const points = useMemo(
    () => events.map((e) => ({ ...e, t: e.peakDate.getTime() })).sort((a, b) => a.t - b.t),
    [events],
  );

  const largestId = useMemo(
    () => events.reduce((best, e) => (!best || e.peakFt > best.peakFt ? e : best), null)?.id,
    [events],
  );
  const latestId = events[0]?.id;

  // One tick per year, Jan 1st
  const { xDomain, yearTicks, years } = useMemo(() => {
    if (!points.length) return { xDomain: [0, 1], yearTicks: [], years: [] };
    const first = points[0].peakDate.getFullYear();
    const last = points[points.length - 1].peakDate.getFullYear();
    const ys = [];
    for (let y = first; y <= last; y += 1) ys.push(y);
    return {
      xDomain: [new Date(first, 0, 1).getTime(), new Date(last + 1, 0, 1).getTime()],
      yearTicks: [...ys, last + 1].map((y) => new Date(y, 0, 1).getTime()),
      years: ys,
    };
  }, [points]);

  const yMax = Math.max(18, Math.ceil(Math.max(0, ...points.map((p) => p.peakFt))) + 1);
  const yMin = Math.min(7, Math.floor(Math.min(...points.map((p) => p.peakFt))) - 1);

  const perYear = useMemo(
    () =>
      years.map((year) => {
        const row = { year };
        FLOOD_STAGES.forEach((s) => {
          row[s.key] = events.filter((e) => e.year === year && e.stage?.key === s.key).length;
        });
        return row;
      }),
    [years, events],
  );

  const maxPerYear = Math.max(
    2,
    ...perYear.map((row) => FLOOD_STAGES.reduce((sum, s) => sum + row[s.key], 0)),
  );

  const renderDot = ({ cx, cy, payload }) => {
    if (cx === undefined || cy === undefined) return null;
    const isHighlighted = payload.id === highlightedId;
    const ring = payload.id === largestId ? "#ffffff" : payload.id === latestId ? "#6fd3e8" : null;
    return (
      <g
        className="event-dot"
        onMouseEnter={() => onHighlight(payload.id)}
        onMouseLeave={() => onHighlight(null)}
        onClick={() => onSelect(payload.id)}
      >
        {ring && <circle cx={cx} cy={cy} r={isHighlighted ? 13 : 10} fill="none" stroke={ring} strokeWidth={2} />}
        <circle
          cx={cx}
          cy={cy}
          r={isHighlighted ? 9 : 6.5}
          fill={payload.stage?.color || "#9fb4c7"}
          stroke="#071523"
          strokeWidth={1.5}
        />
      </g>
    );
  };

  if (!events.length) return null;

  return (
    <div className="flood-charts">
      <article className="card chart-card chart-card-timeline">
        <header className="chart-card-head">
          <div>
            <h3 className="chart-title">Peak lake level of every flood</h3>
            <p className="chart-subtitle">
              Mendenhall Lake at its highest during each outburst flood. Hover a point for details, click to find
              it in the table.
            </p>
          </div>
          <ul className="chart-legend" aria-label="Chart key">
            {FLOOD_STAGES.map((s) => (
              <li key={s.key}>
                <span className="stage-dot" style={{ background: s.color }} aria-hidden="true" />
                {s.label}
              </li>
            ))}
            <li>
              <span className="legend-ring" style={{ borderColor: "#ffffff" }} aria-hidden="true" />
              Largest
            </li>
            <li>
              <span className="legend-ring" style={{ borderColor: "#6fd3e8" }} aria-hidden="true" />
              Most recent
            </li>
          </ul>
        </header>

        <div className="chart-body">
          <ResponsiveContainer width="100%" height={380} debounce={100}>
            <ScatterChart margin={{ top: 12, right: 64, bottom: 8, left: 0 }}>
              {FLOOD_STAGES.map((s) => (
                <ReferenceArea
                  key={s.key}
                  y1={s.min}
                  y2={Number.isFinite(s.max) ? s.max : yMax}
                  fill={s.color}
                  fillOpacity={0.07}
                  stroke="none"
                  ifOverflow="hidden"
                  label={{ value: s.label, position: "right", fill: s.color, fontSize: 12, fontWeight: 600 }}
                />
              ))}
              <CartesianGrid stroke={GRID} vertical={false} />
              {FLOOD_STAGES.map((s) => (
                <ReferenceLine key={s.key} y={s.min} stroke={s.color} strokeOpacity={0.45} strokeDasharray="4 4" />
              ))}
              <XAxis
                type="number"
                dataKey="t"
                domain={xDomain}
                ticks={yearTicks}
                tickFormatter={(t) => new Date(t).getFullYear()}
                tick={AXIS_TICK}
                axisLine={{ stroke: GRID }}
                tickLine={false}
              />
              <YAxis
                type="number"
                dataKey="peakFt"
                domain={[yMin, yMax]}
                ticks={[yMin < 7 ? yMin : null, 8, 9, 10, 14, yMax].filter((v, i, a) => v !== null && a.indexOf(v) === i)}
                tickFormatter={(v) => `${v} ft`}
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip content={<EventTooltip />} cursor={{ stroke: "rgba(255,255,255,0.25)", strokeDasharray: "3 3" }} />
              <Scatter data={points} shape={renderDot} isAnimationActive={false} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="card chart-card">
        <header className="chart-card-head">
          <div>
            <h3 className="chart-title">Floods per year</h3>
            <p className="chart-subtitle">Number of recorded outburst floods each year, by NWS flood stage.</p>
          </div>
        </header>
        <div className="chart-body">
          <ResponsiveContainer width="100%" height={220} debounce={100}>
            <BarChart data={perYear} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="22%">
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="year" tick={AXIS_TICK} axisLine={{ stroke: GRID }} tickLine={false} interval={0} />
              <YAxis
                allowDecimals={false}
                domain={[0, maxPerYear]}
                ticks={Array.from({ length: maxPerYear + 1 }, (_, i) => i)}
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip content={<YearTooltip />} cursor={{ fill: "rgba(255,255,255,0.05)" }} />
              {FLOOD_STAGES.map((s) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  stackId="stage"
                  fill={s.color}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </div>
  );
};

export default FloodGraph;

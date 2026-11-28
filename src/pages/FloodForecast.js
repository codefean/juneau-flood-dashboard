import React, { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
} from "recharts";
import "./FloodForecast.css";
import Tooltip from "./Tooltip";
import { stages as FLOOD_STAGES, getFloodStage } from "../utils/floodStages";
import { useUsgsSeries, formatAlaskaTime } from "./useUsgsSeries";

const LAKE_GAUGE = "15052500";
const BASIN_GAUGE = "1505248590";
const HOUR_MS = 60 * 60 * 1000;

// NWS impacts at each Mendenhall Lake level, grouped by flood stage
const STAGE_IMPACTS = [
  {
    key: "action",
    title: "Action stage",
    range: "8–9 ft",
    color: "#e9f502",
    intro:
      "Water levels have reached bankfull conditions and minor flooding will occur above this level. Residents should begin to take mitigation actions for flooding events based on their location.",
    items: [[8, "Bankfull risk starts."]],
  },
  {
    key: "minor",
    title: "Minor flooding",
    range: "9–10 ft",
    color: "#f4a100",
    items: [
      [9, "Water starts covering Skaters Cabin Rd and flows into Mendenhall Campground."],
      [9.5, "0.5 ft of water covers Skaters Cabin Rd. Campsite 7 flooded; water over the road between campsites 8 and 9."],
    ],
  },
  {
    key: "moderate",
    title: "Moderate flooding",
    range: "10–14 ft",
    color: "#e2371d",
    items: [
      [10, "Mendenhall Campground inundated with up to 3 ft of water. Skaters Cabin Rd has up to 1.5 ft of water. Portions of West Glacier Trail impassable. Minor yard flooding on View Dr begins."],
      [10.5, "Over 3 ft of water near Mt. McGinnis trailhead. Mendenhall Campground evacuation starts."],
      [11, "Yards flood on View Dr (up to 1.5 ft of water). Bank erosion begins below Back Loop Bridge. Backyard flooding on Meander Way. Dredge Lake Trail impassable; floodwaters reach Dredge Lake."],
      [11.5, "Road past 9374 View Dr begins to flood. Water nears some homes at end of View Dr."],
      [12, "Bank erosion worsens. 0.5 ft water on road past 9374 View Dr. Flooding begins in some homes on View Dr."],
      [12.5, "2–4 ft of water in Meander Way backyards."],
      [13, "2 ft of water on road past 9374 View Dr. 1–2 ft of water in some homes on View Dr."],
      [13.5, "Water backs up behind homes between Riverside Dr and Mendenhall River School. Yard flooding begins on River Rd. Severe bank erosion along the river."],
    ],
  },
  {
    key: "major",
    title: "Major flooding",
    range: "14 ft+",
    color: "#9419a3",
    items: [
      [14, "Road past 9374 View Dr impassable. More homes on View Dr see moderate to major flooding. Water approaches driveways on River Rd."],
      [15, "Major home flooding on View Dr. Water in backyards and driveways along River Rd. Up to 1 ft of water on Riverside Dr near Tournure St and Mendenhall River School."],
      [16, "Water overtops banks near Wildmeadow Ln. 0.5 ft water at Skaters Cabin Rd & Arctic Cir intersection. Backyard flooding begins between Tamarack Ct and Whitewater Ct. Flooding near River Rd and Meadow Ln."],
      [17, "Homes flooded near Wildmeadow Ln and Meadow Ln to Eagle St. Businesses in Vintage Park Blvd threatened. Tournure St covered in water. All of View Dr flooded."],
      [18, "Water over both sides of Back Loop Rd near Mint Way to Chelsea Ct. Mendenhall Loop Rd and Egan Dr begin flooding. Businesses between Sherwood Ln and Bentwood Pl impacted. Water in low areas of neighborhoods east of Radcliffe Rd."],
      [19, "Roads like Slim Williams Way, Black Wolf Way, and Pond Vista Dr flooded. Homes on Tournure St inundated. Egan Dr and Mendenhall Mall Rd flooded and impassable. Widespread home and business flooding near Mendenhall River."],
      [20, "Backyards along Gladstone St flooded. Homes south of Mendenhall Loop Rd inundated. Widespread flooding on both sides of Mendenhall River. Egan Dr impassable in multiple locations. Mendenhall wastewater treatment plant affected."],
    ],
  },
];

const CAMERA_MARKERS = [
  { top: "55%", left: "19.5%", text: "Current glacial lake water levels" },
  { top: "70%", left: "48.5%", text: "Movement of floating ice can impact water level measurements on the hydrograph." },
];

const cacheBust = () => Math.floor(Date.now() / HOUR_MS); // new images once an hour

const formatChange = (change, unit = "ft") => {
  if (change === null || change === undefined) return null;
  const rounded = Math.round(change * 100) / 100;
  if (rounded === 0) return `No change in 24 h`;
  return `${rounded > 0 ? "▲" : "▼"} ${Math.abs(rounded).toFixed(2)} ${unit} in 24 h`;
};

// Horizontal lake level scale, 0–20 ft, with the current reading marked
const SCALE_MAX = 20;
const LevelScale = ({ value }) => {
  const pct = (v) => `${(Math.min(Math.max(v, 0), SCALE_MAX) / SCALE_MAX) * 100}%`;
  return (
    <div className="level-scale" aria-hidden="true">
      <div className="level-scale-track">
        {FLOOD_STAGES.map((s) => (
          <span
            key={s.label}
            className="level-scale-seg"
            style={{
              left: pct(s.range[0]),
              width: `calc(${pct(Math.min(s.range[1], SCALE_MAX))} - ${pct(s.range[0])})`,
              background: s.color,
            }}
          />
        ))}
        {Number.isFinite(value) && <span className="level-scale-pointer" style={{ left: pct(value) }} />}
      </div>
      <div className="level-scale-ticks">
        {[0, 8, 9, 10, 14, 20].map((t) => (
          <span key={t} style={{ left: pct(t) }}>
            {t}
            {t === 20 ? " ft" : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

const LakeTooltip = ({ active, payload }) => {
  const p = active && payload && payload[0] && payload[0].payload;
  if (!p) return null;
  const stage = getFloodStage(p.v);
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-date">{formatAlaskaTime(p.t)}</span>
      <span className="chart-tooltip-value">{p.v.toFixed(2)} ft</span>
      {stage && (
        <span className="chart-tooltip-stage">
          <span className="stage-dot" style={{ background: stage.color }} aria-hidden="true" />
          {stage.range[1] <= 8 ? "Normal lake level" : stage.label}
        </span>
      )}
    </div>
  );
};

// Last 7 days of Mendenhall Lake readings with the flood stage lines
const LakeChart = ({ points }) => {
  const data = useMemo(() => {
    // one point per hour is plenty for a week-long chart
    const byHour = new Map();
    points.forEach((p) => byHour.set(Math.floor(p.t / HOUR_MS), p));
    return [...byHour.values()];
  }, [points]);

  if (!data.length) return null;
  const values = data.map((p) => p.v);
  const yMin = Math.max(0, Math.floor(Math.min(...values)) - 1);
  const yMax = Math.max(9, Math.ceil(Math.max(...values)) + 1);
  const days = [];
  const start = new Date(data[0].t);
  start.setHours(0, 0, 0, 0);
  for (let t = start.getTime() + 24 * HOUR_MS; t <= data[data.length - 1].t; t += 24 * HOUR_MS) days.push(t);

  return (
    <ResponsiveContainer width="100%" height="100%" debounce={100}>
      <AreaChart data={data} margin={{ top: 10, right: 56, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="lakeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6fd3e8" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#6fd3e8" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.07)" vertical={false} />
        {FLOOD_STAGES.slice(1)
          .filter((s) => s.range[0] <= yMax)
          .map((s) => (
            <ReferenceLine
              key={s.label}
              y={s.range[0]}
              stroke={s.color}
              strokeOpacity={0.7}
              strokeDasharray="4 4"
              label={{ value: s.label.replace(" Flood Stage", "").replace(" Stage", ""), position: "right", fill: s.color, fontSize: 11, fontWeight: 600 }}
            />
          ))}
        <XAxis
          dataKey="t"
          type="number"
          domain={["dataMin", "dataMax"]}
          ticks={days}
          tickFormatter={(t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          tick={{ fontSize: 12, fill: "#9fb4c7" }}
          axisLine={{ stroke: "rgba(255,255,255,0.07)" }}
          tickLine={false}
        />
        <YAxis
          domain={[yMin, yMax]}
          tickFormatter={(v) => `${v} ft`}
          tick={{ fontSize: 12, fill: "#9fb4c7" }}
          axisLine={false}
          tickLine={false}
          width={48}
          allowDecimals={false}
        />
        <ChartTooltip content={<LakeTooltip />} cursor={{ stroke: "rgba(255,255,255,0.25)", strokeDasharray: "3 3" }} />
        <Area type="monotone" dataKey="v" stroke="#6fd3e8" strokeWidth={2} fill="url(#lakeFill)" isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

const NowCard = ({ label, value, unit = "ft", detail, change, updated, children, empty }) => (
  <article className="card now-card">
    <span className="now-label">{label}</span>
    {empty ? (
      <p className="now-empty">{empty}</p>
    ) : (
      <>
        <span className="now-value">
          {Number.isFinite(value) ? value.toFixed(2) : "—"}
          <span className="now-unit"> {unit}</span>
        </span>
        {detail}
        <span className="now-meta">
          {change && <span className="now-change">{change}</span>}
          <span>Updated {formatAlaskaTime(updated)}</span>
        </span>
      </>
    )}
    {children}
  </article>
);

const FloodForecast = () => {
  const lake = useUsgsSeries(LAKE_GAUGE);
  const basin = useUsgsSeries(BASIN_GAUGE);
  const [activeInfo, setActiveInfo] = useState(null);
  const [imageVersion] = useState(cacheBust);

  const lakeLevel = lake.latest?.v;
  const lakeStage = getFloodStage(lakeLevel);
  const lakeIsNormal = lakeStage && lakeStage.range[1] <= 8;
  const basinIsStale = !basin.latest || Date.now() - basin.latest.t > 3 * 24 * HOUR_MS;

  const handleMarkerClick = (marker, event, imageId) => {
    const wrapperRect = event.target.closest(".image-wrapper").getBoundingClientRect();
    const markerRect = event.target.getBoundingClientRect();
    if (activeInfo && activeInfo.imageId === imageId && activeInfo.text === marker.text) {
      setActiveInfo(null);
    } else {
      setActiveInfo({
        imageId,
        text: marker.text,
        top: markerRect.top - wrapperRect.top + markerRect.height + 5,
        left: markerRect.left - wrapperRect.left + markerRect.width / 2,
      });
    }
  };

  const closeInfoBox = (e) => {
    if (!e.target.closest(".info-box") && !e.target.closest(".info-marker")) setActiveInfo(null);
  };

  return (
    <div className="forecast-page" onClick={closeInfoBox}>
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Flood forecasting</span>
          <h1>Water levels in Suicide Basin and Mendenhall Lake</h1>
          <p>
            Live readings from the USGS gauges and the latest National Weather Service forecast. When Suicide Basin
            drains, floodwater usually reaches Mendenhall Lake within 1–2 days.
          </p>
        </div>
      </header>

      {/* ---------- Right now ---------- */}
      <section className="container forecast-section forecast-now-wrap" aria-label="Current water levels">
        <div className="now-grid">
          <NowCard
            label="Mendenhall Lake"
            value={lakeLevel}
            updated={lake.latest?.t}
            change={formatChange(lake.change24h)}
            empty={lake.loading ? "Loading…" : lake.error && !lake.latest ? "Reading unavailable. Check the USGS gauge." : null}
            detail={
              lakeStage && (
                <span className="now-stage">
                  <span className="stage-dot" style={{ background: lakeStage.color }} aria-hidden="true" />
                  {lakeIsNormal ? "Normal lake level, below the 8 ft action stage" : lakeStage.label}
                </span>
              )
            }
          >
            <LevelScale value={lakeLevel} />
          </NowCard>

          <NowCard
            label="Suicide Basin"
            value={basin.latest?.v}
            unit={basin.unit}
            updated={basin.latest?.t}
            change={formatChange(basin.change24h, basin.unit)}
            empty={
              basin.loading
                ? "Loading…"
                : basinIsStale
                  ? "No readings in the last few days. The USGS monitors the basin from spring through fall."
                  : null
            }
            detail={<span className="now-stage now-stage-muted">Laser water level in the basin (floating ice can cause jumps)</span>}
          />
        </div>
        <p className="forecast-now-links">
          <a href={`https://waterdata.usgs.gov/monitoring-location/${LAKE_GAUGE}/`} target="_blank" rel="noopener noreferrer">
            USGS Mendenhall Lake gauge ↗
          </a>
          <a href={`https://waterdata.usgs.gov/monitoring-location/${BASIN_GAUGE}/`} target="_blank" rel="noopener noreferrer">
            USGS Suicide Basin gauge ↗
          </a>
          <a href="https://www.weather.gov/ajk/suicideBasin" target="_blank" rel="noopener noreferrer">
            NWS Suicide Basin page ↗
          </a>
        </p>
      </section>

      {/* ---------- Suicide Basin ---------- */}
      <section className="container forecast-section">
        <h2 className="section-title">Suicide Basin</h2>
        <p className="forecast-lede">
          The USGS watches the basin with time-lapse cameras and a laser range finder from spring through fall.{" "}
          <strong>Icebergs floating in front of the laser can make basin levels jump around.</strong>
        </p>
        <div className="forecast-figures">
          <figure className="card forecast-figure">
            <figcaption>
              <strong>Latest camera image</strong>
              <span>Tap the ? markers for what to look for</span>
            </figcaption>
            <div className="image-wrapper">
              <img
                src={`https://www.weather.gov/images/ajk/suicideBasin/current.jpg?v=${imageVersion}`}
                alt="Latest USGS camera view of Suicide Basin"
                className="forecast-photo"
                loading="lazy"
              />
              <Tooltip
                markers={CAMERA_MARKERS}
                handleMarkerClick={handleMarkerClick}
                activeInfo={activeInfo}
                imageId="suicideBasin"
              />
            </div>
          </figure>

          <figure className="card forecast-figure">
            <figcaption>
              <strong>Basin water elevation</strong>
              <span>NWS hydrograph of the pool height (JSBA2)</span>
            </figcaption>
            <a
              className="forecast-graph"
              href="https://water.noaa.gov/gauges/JSBA2"
              target="_blank"
              rel="noopener noreferrer"
              title="Open the NWS Suicide Basin gauge page"
            >
              <img
                src={`https://water.noaa.gov/resources/hydrographs/jsba2_hg.png?v=${imageVersion}`}
                alt="NWS hydrograph of the Suicide Basin pool elevation"
                loading="lazy"
              />
            </a>
          </figure>
        </div>
      </section>

      {/* ---------- Mendenhall Lake ---------- */}
      <section className="container forecast-section">
        <h2 className="section-title">Mendenhall Lake</h2>
        <p className="forecast-lede">
          The USGS measures the lake every 15 minutes from its west shore. The NWS forecasts the lake level from
          rainfall, glacier melt and water released from Suicide Basin.
        </p>
        <div className="forecast-figures forecast-figures-even">
          <figure className="card forecast-figure">
            <figcaption>
              <strong>Last 7 days</strong>
              <span>USGS gauge {LAKE_GAUGE}. Hover for readings.</span>
            </figcaption>
            {lake.points.length ? (
              <div className="forecast-chart">
                <LakeChart points={lake.points} />
              </div>
            ) : (
              <p className="forecast-loading">{lake.loading ? "Loading readings…" : "Readings unavailable right now."}</p>
            )}
          </figure>

          <figure className="card forecast-figure">
            <figcaption>
              <strong>NWS forecast</strong>
              <span>Observed and forecast lake level (MNDA2)</span>
            </figcaption>
            <a
              className="forecast-graph"
              href="https://water.noaa.gov/gauges/MNDA2"
              target="_blank"
              rel="noopener noreferrer"
              title="Open the NWS forecast page"
            >
              <img
                src={`https://water.noaa.gov/resources/hydrographs/mnda2_hg.png?v=${imageVersion}`}
                alt="NWS hydrograph of observed and forecast Mendenhall Lake level"
                loading="lazy"
              />
            </a>
          </figure>
        </div>
      </section>

      {/* ---------- Flood stages ---------- */}
      <section className="container forecast-section">
        <h2 className="section-title">Flood stages and what happens at each level</h2>
        <p className="forecast-lede">
          Impacts documented by the NWS as Mendenhall Lake rises.
          {Number.isFinite(lakeLevel) && (
            <>
              {" "}
              The lake is at <strong>{lakeLevel.toFixed(2)} ft</strong> now
              {lakeIsNormal ? ", below the first flood stage." : "; levels already reached are marked."}
            </>
          )}
        </p>
        <div className="stage-impacts">
          {STAGE_IMPACTS.map((st) => {
            const isCurrent = lakeStage && lakeStage.label.toLowerCase().startsWith(st.key);
            return (
              <details key={st.key} className="stage-impact" style={{ "--stage": st.color }} open={isCurrent || undefined}>
                <summary>
                  <span className="stage-dot" style={{ background: st.color }} aria-hidden="true" />
                  <span className="stage-impact-title">
                    {st.title} <span className="stage-impact-range">{st.range}</span>
                  </span>
                  {isCurrent && <span className="stage-impact-now">Lake is here now</span>}
                  <svg className="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                {st.intro && <p>{st.intro}</p>}
                <dl>
                  {st.items.map(([lvl, txt]) => (
                    <div
                      key={lvl}
                      className={`stage-impact-row ${Number.isFinite(lakeLevel) && lakeLevel >= lvl ? "is-reached" : ""}`}
                    >
                      <dt>{lvl} ft</dt>
                      <dd>{txt}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            );
          })}
        </div>
        <a className="btn btn-outline forecast-more" href="https://water.noaa.gov/gauges/MNDA2" target="_blank" rel="noopener noreferrer">
          NWS flood impacts for Mendenhall Lake
        </a>
      </section>

      {/* ---------- How forecasting works ---------- */}
      <section className="container forecast-section">
        <h2 className="section-title">How outburst floods are forecast</h2>
        <div className="forecast-explain">
          <article className="card forecast-text">
            <h3>Watching Suicide Basin</h3>
            <p>
              Suicide Basin is a glacier-dammed lake that can suddenly release large volumes of water. Forecasting
              these floods means constantly monitoring its water level and how the basin changes over time.
            </p>
            <ul>
              <li>
                <strong>Flood potential:</strong> the volume of water and how fast it drains decide how severe the
                flood is. Drone surveys build 3D models of the basin to estimate the volume.
              </li>
              <li>
                <strong>Changing capacity:</strong> glacier thinning, iceberg calving and melting ice change how much
                water the basin can hold before it drains.
              </li>
              <li>
                <strong>Flood season:</strong> outburst floods usually happen between June and October, most often in
                July and August.
              </li>
            </ul>
          </article>
          <article className="card forecast-text">
            <h3>From basin to lake</h3>
            <p>
              Once the basin starts draining, floodwater typically reaches Mendenhall Lake within 1–2 days, a short
              window to prepare. In the August 2024 flood the lake{" "}
              <a href="https://flood-events.s3.us-east-2.amazonaws.com/mlake_hydrograph.png" target="_blank" rel="noreferrer">
                rose more than 10 ft in two days
              </a>{" "}
              (
              <a href="https://flood-events.s3.us-east-2.amazonaws.com/NOAA_Hydrograph.png" target="_blank" rel="noreferrer">
                NWS hydrograph
              </a>
              ).
            </p>
            <p>
              When the lake is forecast to pass flood stage, the NWS issues a flood watch or warning. Flooding can
              start in the Mendenhall Valley above 9 ft.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
};

export default FloodForecast;

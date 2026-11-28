// useUsgsSeries.js: recent readings from a USGS gauge (instantaneous values service).
// Returns the readings, the latest one and the change over the last 24 hours. Refreshes every 15 minutes.
import { useEffect, useState } from "react";

const REFRESH_MS = 15 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const useUsgsSeries = (site, { parameter = "00065", period = "P7D" } = {}) => {
  const [state, setState] = useState({ points: [], latest: null, change24h: null, unit: "ft", loading: true, error: null });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const url = `https://waterservices.usgs.gov/nwis/iv/?format=json&sites=${site}&parameterCd=${parameter}&period=${period}&siteStatus=all`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const series = json?.value?.timeSeries?.[0];
        const noData = series?.variable?.noDataValue;
        const points = (series?.values?.[0]?.value || [])
          .map((r) => ({ t: Date.parse(r.dateTime), v: parseFloat(r.value) }))
          .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v) && p.v !== noData);

        const latest = points[points.length - 1] || null;
        let change24h = null;
        if (latest) {
          const target = latest.t - DAY_MS;
          const dayAgo = points.reduce(
            (best, p) => (Math.abs(p.t - target) < Math.abs(best.t - target) ? p : best),
            points[0],
          );
          // only if there really is a reading from about a day ago
          if (Math.abs(dayAgo.t - target) < 3 * 60 * 60 * 1000) change24h = latest.v - dayAgo.v;
        }

        if (!cancelled) {
          setState({
            points,
            latest,
            change24h,
            unit: series?.variable?.unit?.unitCode || "ft",
            loading: false,
            error: points.length ? null : "No recent readings",
          });
        }
      } catch (err) {
        if (!cancelled) setState((s) => ({ ...s, loading: false, error: err.message || "Unavailable" }));
      }
    };

    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [site, parameter, period]);

  return state;
};

const ALASKA_TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Anchorage",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export const formatAlaskaTime = (t) => (t ? `${ALASKA_TIME.format(new Date(t))} AKT` : "—");

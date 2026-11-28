// floodEventsData.js: loads the NWS flood event record (FloodEvents.csv on S3) once and
// turns each row into a clean event object used by the Flood Events page.
import Papa from "papaparse";

export const FLOOD_EVENTS_CSV_URL =
  "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/FloodEvents.csv";

// NWS flood stages for Mendenhall Lake (gauge 15052500)
export const FLOOD_STAGES = [
  { key: "action", label: "Action", longLabel: "Action Stage", min: 8, max: 9, color: "#e9f502" },
  { key: "minor", label: "Minor", longLabel: "Minor Flood Stage", min: 9, max: 10, color: "#f4a100" },
  { key: "moderate", label: "Moderate", longLabel: "Moderate Flood Stage", min: 10, max: 14, color: "#e2371d" },
  { key: "major", label: "Major", longLabel: "Major Flood Stage", min: 14, max: Infinity, color: "#9419a3" },
];

// Flood stage as classified by the NWS in the "Flood Stage Classification" column.
// Rows the NWS left blank reached action stage only (8–9 ft).
const stageFromClassification = (value) => {
  const text = String(value || "").toLowerCase();
  if (text.includes("major")) return FLOOD_STAGES[3];
  if (text.includes("moderate")) return FLOOD_STAGES[2];
  if (text.includes("minor")) return FLOOD_STAGES[1];
  return FLOOD_STAGES[0];
};

// "8/3/24" or "9/14/2025" -> Date (local)
const parseDate = (value) => {
  const m = String(value || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return null;
  let year = Number(m[3]);
  if (year < 100) year += 2000;
  const date = new Date(year, Number(m[1]) - 1, Number(m[2]));
  return Number.isNaN(date.getTime()) ? null : date;
};

// "-" and blanks mean no value
const parseNumber = (value) => {
  const n = parseFloat(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
};

const toEvent = (row) => {
  const peakDate = parseDate(row["Crest Date"]);
  const peakFt = parseNumber(row["Crest Stage D.S. Gage (ft)"]);
  return {
    id: `${row["Crest Date"]}-${row["Crest Stage D.S. Gage (ft)"]}`,
    releaseDate: parseDate(row["Release Start Date"]),
    releaseFt: parseNumber(row["Release Stage D.S. Gage (ft)"]),
    releaseCfs: parseNumber(row["D.S. Gage Release Flow (cfs)"]),
    peakDate,
    peakFt,
    peakCfs: parseNumber(row["D.S. Gage Crest Flow (cfs)"]),
    volumeAcFt: parseNumber(row["Release Volume (ac-ft)"]),
    stage: stageFromClassification(row["Flood Stage Classification"]),
    year: peakDate ? peakDate.getFullYear() : null,
  };
};

// Newest first
export const loadFloodEvents = async () => {
  const res = await fetch(FLOOD_EVENTS_CSV_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  const { data } = Papa.parse(text, { header: true, skipEmptyLines: true });
  return data
    .map(toEvent)
    .filter((e) => e.peakDate && e.peakFt !== null)
    .sort((a, b) => b.peakDate - a.peakDate);
};

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

export const formatDate = (date) => (date ? DATE_FORMAT.format(date) : "—");
export const formatNumber = (n) => (n === null || n === undefined ? "—" : NUMBER_FORMAT.format(n));
export const formatFt = (n) => (n === null || n === undefined ? "—" : `${n.toFixed(2)} ft`);

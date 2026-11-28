// floodLayers.js: one place for the flood map's lake levels, colours and Mapbox tilesets.
// Used by the map (FloodLevels), the level selector (FloodStepper) and the colour key (FloodKey).

export const MIN_LEVEL = 8;
export const MAX_LEVEL = 20;

// 8, 9, ... 20 ft
export const FLOOD_LEVELS = Array.from({ length: MAX_LEVEL - MIN_LEVEL + 1 }, (_, i) => MIN_LEVEL + i);

// One colour per level (8 ft first). Same hues as before, brightened so every level
// stands out against the satellite imagery.
const LEVEL_COLORS = [
  "#87c210", // 8
  "#d6cc2a", // 9
  "#e68a1e", // 10
  "#3cc46a", // 11
  "#3ea0e8", // 12
  "#3a6cf4", // 13
  "#ef4b4b", // 14
  "#b552dc", // 15
  "#e9529f", // 16
  "#e23a76", // 17
  "#9488e4", // 18
  "#f59380", // 19
  "#d35a8c", // 20
];

export const colorFor = (level) => LEVEL_COLORS[level - MIN_LEVEL] || "#6fd3e8";

// Dark or white text, whichever reads better on a level's colour
export const textColorFor = (hex) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.3 ? "#0b1a28" : "#ffffff";
};

// Mapbox tileset for each level (the tilesets are numbered 64 = 8 ft ... 76 = 20 ft)
const TILESETS = {
  8: "ccav82q0",
  9: "3z7whbfp",
  10: "8kk8etzn",
  11: "akq41oym",
  12: "5vsqqhd8",
  13: "awu2n97c",
  14: "a2ttaa7t",
  15: "0rlea0ym",
  16: "44bl8opr",
  17: "65em8or7",
  18: "9qrkn8pk",
  19: "3ktp8nyu",
  20: "avpruavl",
};

const tilesetNumber = (level) => 64 + (level - MIN_LEVEL);

export const sourceIdFor = (level) => `flood${tilesetNumber(level)}`;
export const fillIdFor = (level) => `${sourceIdFor(level)}-fill`;
export const tilesetUrlFor = (level) => `mapbox://mapfean.${TILESETS[level]}`;
export const sourceLayerFor = (level) => String(tilesetNumber(level));

export const isFloodLevel = (value) => Number.isInteger(value) && value >= MIN_LEVEL && value <= MAX_LEVEL;

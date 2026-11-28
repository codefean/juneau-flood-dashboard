// FloodStepper.js: − / + lake level selector. Clicking the level hides or shows the flood layer.
// The map itself (FloodLevels) shows the chosen level.
import React, { useState, useEffect } from "react";
import "./FloodStepper.css";
import { FLOOD_LEVELS, colorFor, textColorFor } from "./floodLayers";

// "All" sits before 8 ft
const LEVELS = ["All", ...FLOOD_LEVELS];
const ALL_COLOR = "#316fff";

const FloodStepper = ({
  selectedFloodLevel,
  onChangeLevel,
  isLayerVisible = true,
  onToggleVisible = () => {},
  isMenuHidden,
  hideOnDesktop = false,
}) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 860);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 860);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (hideOnDesktop && !isMobile) return null;

  const index = LEVELS.indexOf(selectedFloodLevel);
  const isAll = selectedFloodLevel === "All";
  const background = isAll ? ALL_COLOR : colorFor(selectedFloodLevel);

  const step = (direction) => {
    const next = LEVELS[index + direction];
    if (next !== undefined) onChangeLevel(next);
  };

  return (
    <div className="flood-stepper-wrapper">
      <div className={`stepper-container ${isMenuHidden ? "menu-hidden" : ""}`}>
        <button
          type="button"
          className="stepper-button"
          onClick={() => step(-1)}
          disabled={index <= 0}
          aria-label="Lower lake level"
        >
          −
        </button>

        <button
          type="button"
          className={`flood-level-card ${isLayerVisible ? "" : "dimmed"}`}
          style={{ backgroundColor: background, color: textColorFor(background) }}
          onClick={() => !isAll && onToggleVisible()}
          aria-pressed={isLayerVisible}
          title={isAll ? "All lake levels" : isLayerVisible ? "Hide this flood layer" : "Show this flood layer"}
        >
          <span className="water-text">Mendenhall Lake</span>
          {isAll ? "All Levels" : `${selectedFloodLevel} ft`}
        </button>

        <button
          type="button"
          className="stepper-button"
          onClick={() => step(1)}
          disabled={index >= LEVELS.length - 1}
          aria-label="Raise lake level"
        >
          +
        </button>
      </div>
    </div>
  );
};

export default FloodStepper;

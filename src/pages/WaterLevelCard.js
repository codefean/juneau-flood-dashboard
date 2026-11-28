// WaterLevelCard.js: live Mendenhall Lake level in the flood map's side panel
import React from "react";
import { getFloodStage } from "./utils/floodStages";
import "./WaterLevelCard.css";

const USGS_URL =
  "https://waterdata.usgs.gov/monitoring-location/USGS-15052500/#dataTypeId=continuous-00065--1654777834&period=P7D&showFieldMeasurements=true";

const WaterLevelCard = ({ level, onHover, onLeave }) => {
  const currentStage = getFloodStage(level.value);
  const online = level.value !== "N/A";
  // Below 8 ft the lake is at its normal level: say so, as the map's flood levels start at 8 ft
  const isNormal = online && currentStage && currentStage.range[1] <= 8;

  return (
    <a
      href={USGS_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="level-card"
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      <span className="level-card-label">Mendenhall Lake now</span>
      <span className="level-card-value">{online ? `${level.value} ft` : "Offline"}</span>
      <span className="level-card-stage">
        <span
          className="level-card-chip"
          style={{ background: currentStage?.color || "var(--c-muted)" }}
          aria-hidden="true"
        />
        {isNormal ? "Normal lake level" : currentStage?.label || "Gauge offline"}
      </span>
      {isNormal && <span className="level-card-note">Below the 8 ft action stage, where flooding starts</span>}
      <span className="level-card-time">USGS · {level.dateTime || "N/A"}</span>
    </a>
  );
};

export default WaterLevelCard;

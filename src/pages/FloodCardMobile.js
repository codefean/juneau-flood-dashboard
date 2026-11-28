// FloodCardMobile.js: live lake level strip shown on phones
import React from "react";
import "./FloodCardMobile.css";
import { getFloodStage } from "../utils/floodStages";

const FloodCardMobile = ({ waterLevels = [] }) => (
  <div className="level-card-mobile">
    {waterLevels.map((level) => {
      const currentStage = getFloodStage(level.value);
      const online = level.value !== "N/A";
      const isNormal = online && currentStage && currentStage.range[1] <= 8;
      return (
        <p key={level.id} className="level-card-mobile-text">
          <span
            className="level-card-chip"
            style={{ background: currentStage?.color || "var(--c-muted)" }}
            aria-hidden="true"
          />
          <span>
            Lake <strong>{online ? `${level.value} ft` : "offline"}</strong>
          </span>
          <span className="stage">{isNormal ? "Normal level" : currentStage?.label || "Gauge offline"}</span>
          <span className="date">{level.dateTime || ""}</span>
        </p>
      );
    })}
  </div>
);

export default FloodCardMobile;

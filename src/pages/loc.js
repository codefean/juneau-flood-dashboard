// loc.js: latitude, longitude and ground elevation under the cursor, shown in a corner of the map
// (same readout as the Alaska Glacial Lakes dashboard). Desktop only.
import React, { useEffect, useState } from "react";
import "./loc.css";

const M_TO_FT = 3.28084;

const Loc = ({ mapRef, mapReady, className = "" }) => {
  const [info, setInfo] = useState({ lng: null, lat: null, elevM: null });

  useEffect(() => {
    const map = mapRef?.current;
    if (!map || !mapReady) return undefined;

    // Elevation comes from Mapbox terrain. At exaggeration 1 the flat map looks the same.
    if (!map.getSource("mapbox-dem")) {
      map.addSource("mapbox-dem", {
        type: "raster-dem",
        url: "mapbox://mapbox.mapbox-terrain-dem-v1",
        tileSize: 512,
        maxzoom: 14,
      });
    }
    map.setTerrain({ source: "mapbox-dem", exaggeration: 1 });

    let rafId = null;
    const onMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const { lng, lat } = e.lngLat;
        let elevM = null;
        try {
          elevM = map.queryTerrainElevation(e.lngLat, { exaggerated: false });
        } catch {
          // terrain not ready yet
        }
        if (typeof elevM !== "number" || Number.isNaN(elevM)) elevM = null;
        setInfo({ lng, lat, elevM });
      });
    };

    map.on("mousemove", onMove);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      map.off("mousemove", onMove);
    };
  }, [mapRef, mapReady]);

  return (
    <div className={`cursor-readout ${className}`} aria-live="off">
      {info.lat !== null && info.lng !== null ? (
        <>
          <div>
            <strong>Lat</strong> {info.lat.toFixed(5)} &nbsp;
            <strong>Lng</strong> {info.lng.toFixed(5)}
          </div>
          <div>
            <strong>Elev</strong>{" "}
            {info.elevM === null ? "—" : `${Math.round(info.elevM)} m (${Math.round(info.elevM * M_TO_FT)} ft)`}
          </div>
        </>
      ) : (
        <div>Move over the map for coordinates</div>
      )}
    </div>
  );
};

export default Loc;

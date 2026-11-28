import React, { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";

const MAPBOX_TOKEN = process.env.REACT_APP_MAPBOX_ACCESS_TOKEN;
mapboxgl.accessToken = MAPBOX_TOKEN;

/**
 * Still 3D satellite view of a place (Suicide Basin by default), used as the home page hero background.
 * The map isn't interactive; the lake sits off to the side so the headline stays readable.
 * Until the map has loaded the hero shows the plain dark background.
 */
const HeroLakeMap = ({ lake }) => {
  const containerRef = useRef(null);
  const [ready, setReady] = useState(false);

  // A different viewing direction each time too
  const bearing = useMemo(() => Math.round(Math.random() * 360), []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !lake || !MAPBOX_TOKEN) return undefined;

    const isNarrow = window.innerWidth <= 760;
    // Push the lake right of the headline on desktop, above it on phones
    const padding = isNarrow
      ? { top: 0, bottom: Math.round(el.clientHeight * 0.45), left: 0, right: 0 }
      : { top: 0, bottom: 0, left: Math.round(el.clientWidth * 0.45), right: 0 };

    let map;
    try {
      map = new mapboxgl.Map({
        container: el,
        style: "mapbox://styles/mapbox/satellite-v9",
        center: lake.orbitCenter,
        zoom: isNarrow ? 11.8 : 12.4,
        pitch: 62,
        bearing,
        interactive: false,
        attributionControl: false,
        antialias: true,
        fadeDuration: 0,
      });
    } catch (e) {
      return undefined; // no WebGL: keep the plain background
    }

    map.addControl(new mapboxgl.AttributionControl({ compact: true }), "bottom-right");

    // Keep the canvas matched to the hero's size
    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(el);
    map.setPadding(padding);

    map.on("load", () => {
      if (!map.getSource("mapbox-dem")) {
        map.addSource("mapbox-dem", {
          type: "raster-dem",
          url: "mapbox://mapbox.mapbox-terrain-dem-v1",
          tileSize: 512,
          maxzoom: 14,
        });
      }
      map.setTerrain({ source: "mapbox-dem", exaggeration: 1.1 });
      map.setFog({
        color: "rgb(186, 210, 235)",
        "high-color": "rgb(16, 40, 63)",
        "horizon-blend": 0.25,
        "space-color": "rgb(7, 21, 35)",
        "star-intensity": 0,
      });
      map.once("idle", () => setReady(true));
    });

    return () => {
      resizeObserver.disconnect();
      map.remove();
    };
  }, [lake, bearing]);

  return (
    <div className="home-hero-map" aria-hidden="true">
      <div className={`home-hero-mapbox ${ready ? "is-ready" : ""}`}>
        <div ref={containerRef} className="home-hero-mapbox-inner" />
      </div>
    </div>
  );
};

export default HeroLakeMap;

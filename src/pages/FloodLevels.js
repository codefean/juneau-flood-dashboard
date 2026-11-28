import React, { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import mapboxgl from "mapbox-gl";
import "./FloodLevels.css";
import FloodStageMenu from "./FloodStageMenu";
import FloodStepper from "./FloodStepper";
import Search from "./Search.js";
import FloodKey from "./FloodKey.js";
import FloodCardMobile from "./FloodCardMobile";
import AboutMap from "./AboutMap";
import WaterLevelCard from "./WaterLevelCard";
import LakeGages from "./LakeGages";
import Loc from "./loc";
import {
  FLOOD_LEVELS,
  MIN_LEVEL,
  MAX_LEVEL,
  colorFor,
  sourceIdFor,
  fillIdFor,
  tilesetUrlFor,
  sourceLayerFor,
  isFloodLevel,
} from "./floodLayers";

export const parcelTileset = {
  url: "mapbox://mapfean.74ijmvrj",
  sourceLayer: "juneau_props",
  sourceId: "juneau_parcels",
};

// Mendenhall Valley floodplain, from the lake down to the river mouth
const FLOOD_ZONE_BOUNDS = [
  [-134.64, 58.35],
  [-134.54, 58.435],
];

// How see-through the flood areas are (0 = invisible, 1 = solid); "All" stacks every level, so it is lighter
const FILL_OPACITY = 0.35;
const FILL_OPACITY_ALL = 0.18;

const MOBILE_MAX_WIDTH = 860;
const isMobileWidth = () => window.innerWidth <= MOBILE_MAX_WIDTH;

// Space taken by the panels around the map, so the flood zone opens in the clear area
const viewPadding = () =>
  isMobileWidth()
    ? { top: 170, bottom: 120, left: 16, right: 16 }
    : { top: 84, bottom: 24, left: 160, right: 116 };

// ?level=14 or ?level=all in the link
const parseLevelParam = (value) => {
  if (!value) return null;
  if (value.toLowerCase() === "all") return "All";
  const n = Number(value);
  return isFloodLevel(n) ? n : null;
};

const FloodLevels = () => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Start at the level in the link if there is one; otherwise 8 ft (action stage),
  // or the current lake level once the gauge reports one in flood range
  const linkedLevel = useRef(parseLevelParam(searchParams.get("level")));
  const userChoseLevel = useRef(linkedLevel.current !== null);
  const [selectedFloodLevel, setSelectedFloodLevel] = useState(linkedLevel.current ?? MIN_LEVEL);
  const [isLayerVisible, setIsLayerVisible] = useState(true);

  // Desktop shows the side panel; at 860px and below the bottom stepper takes over
  const [menuOpen, setMenuOpen] = useState(() => !isMobileWidth());
  useEffect(() => {
    const onResize = () => setMenuOpen(!isMobileWidth());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [waterLevels, setWaterLevels] = useState([]);
  const [loadingLayers, setLoadingLayers] = useState(false);
  const popupRef = useRef(null);
  const hoverHandlersRef = useRef({ move: null, out: null });
  const [mapReady, setMapReady] = useState(false);
  const lakeGagesRef = useRef();

  // Any level picked by the person (stepper, colour key, stage menu)
  const chooseLevel = useCallback((level) => {
    userChoseLevel.current = true;
    setIsLayerVisible(true);
    setSelectedFloodLevel(level);
  }, []);

  // Keep the chosen level in the link so it can be shared
  useEffect(() => {
    if (!userChoseLevel.current) return;
    const value = selectedFloodLevel === "All" ? "all" : String(selectedFloodLevel);
    if (searchParams.get("level") === value) return;
    const next = new URLSearchParams(searchParams);
    next.set("level", value);
    setSearchParams(next, { replace: true });
  }, [selectedFloodLevel, searchParams, setSearchParams]);

  const setupHoverPopup = useCallback((activeLayerId) => {
    const map = mapRef.current;
    if (!map || !activeLayerId) return;

    if (!map.getLayer(activeLayerId)) {
      setTimeout(() => setupHoverPopup(activeLayerId), 250);
      return;
    }

    if (hoverHandlersRef.current.move) {
      map.off("mousemove", hoverHandlersRef.current.move);
      hoverHandlersRef.current.move = null;
    }
    if (hoverHandlersRef.current.out) {
      map.off("mouseout", hoverHandlersRef.current.out);
      hoverHandlersRef.current.out = null;
    }

    if (!popupRef.current) {
      popupRef.current = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 10,
        className: "hover-popup",
      });
    }

    let hoveredParcelId = null;

    const moveHandler = (e) => {
      const floodFeatures = map.queryRenderedFeatures(e.point, {
        layers: [activeLayerId],
      });
      const floodFeature = floodFeatures && floodFeatures[0];

      const parcelFeatures = map.queryRenderedFeatures(e.point, {
        layers: ["parcels-fill"],
      });
      const parcelFeature = parcelFeatures && parcelFeatures[0];

      let address = "Unknown";
      if (parcelFeature) {
        const parcelProps = parcelFeature.properties || {};
        address = parcelProps.site_addrs ?? "Unknown";

        const taxId = parcelProps.tax_id ?? "";
        if (hoveredParcelId !== taxId) {
          hoveredParcelId = taxId;
          map.setFilter("parcels-highlight", ["==", "tax_id", taxId]);
        }
      } else {
        hoveredParcelId = null;
        map.setFilter("parcels-highlight", ["==", "tax_id", ""]);
      }

      if (floodFeature) {
        const floodProps = floodFeature.properties || {};
        const depth = floodProps.DN ?? floodProps.depth ?? "Unknown";

        const addressLine =
          address && address !== "Unknown"
            ? `<br/><b>Address:</b> ${address}`
            : "";

        popupRef.current
          .setLngLat(e.lngLat)
          .setHTML(
            `
    <div>
      <p><b>Water Depth: </b>${depth} ft</p>
      ${addressLine ? `<p><b>Address:</b> ${address}</p>` : ""}
    </div>
  `,
          )
          .addTo(map);
        map.getCanvas().style.cursor = "crosshair";
      } else if (parcelFeature) {
        if (address && address !== "Unknown") {
          popupRef.current
            .setLngLat(e.lngLat)
            .setHTML(
              `
    <div>
      <p><b>Address:</b> ${address}</p>
    </div>
  `,
            )
            .addTo(map);
        } else {
          popupRef.current.remove();
        }
        map.getCanvas().style.cursor = "crosshair";
      } else {
        popupRef.current.remove();
        map.getCanvas().style.cursor = "";
      }
    };

    const outHandler = () => {
      popupRef.current.remove();
      map.getCanvas().style.cursor = "";
      hoveredParcelId = null;
      map.setFilter("parcels-highlight", ["==", "tax_id", ""]);
    };

    map.on("mousemove", moveHandler);
    map.on("mouseout", outHandler);

    hoverHandlersRef.current.move = moveHandler;
    hoverHandlersRef.current.out = outHandler;
  }, []);

  // Create the map once
  useEffect(() => {
    if (mapRef.current) return;
    mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_ACCESS_TOKEN;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/satellite-streets-v12",
      bounds: FLOOD_ZONE_BOUNDS,
      fitBoundsOptions: { padding: viewPadding() },
    });
    mapRef.current = map;

    map.on("load", () => {
      map.getCanvas().style.cursor = "crosshair";

      map.addSource(parcelTileset.sourceId, {
        type: "vector",
        url: parcelTileset.url,
      });

      map.addLayer({
        id: "parcels-fill",
        type: "fill",
        source: parcelTileset.sourceId,
        "source-layer": parcelTileset.sourceLayer,
        paint: { "fill-color": "#000000", "fill-opacity": 0 },
      });

      map.addLayer({
        id: "parcels-outline",
        type: "line",
        source: parcelTileset.sourceId,
        "source-layer": parcelTileset.sourceLayer,
        paint: { "line-color": "#000000", "line-opacity": 0 },
      });

      map.addLayer({
        id: "parcels-highlight",
        type: "line",
        source: parcelTileset.sourceId,
        "source-layer": parcelTileset.sourceLayer,
        paint: { "line-color": "blue", "line-width": 2, "line-opacity": 0.8 },
        filter: ["==", "tax_id", ""],
      });

      setMapReady(true);
    });
  }, []);

  // Show the chosen level. Each level's tiles are only loaded the first time it is shown.
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) return;

    const showAll = selectedFloodLevel === "All";
    const shown = showAll ? FLOOD_LEVELS : [selectedFloodLevel];
    let addedNew = false;

    shown.forEach((level) => {
      if (map.getSource(sourceIdFor(level))) return;
      addedNew = true;
      map.addSource(sourceIdFor(level), { type: "vector", url: tilesetUrlFor(level) });
      map.addLayer(
        {
          id: fillIdFor(level),
          type: "fill",
          source: sourceIdFor(level),
          "source-layer": sourceLayerFor(level),
          layout: { visibility: "none" },
          paint: { "fill-color": colorFor(level), "fill-opacity": FILL_OPACITY },
        },
        "parcels-fill",
      );
    });

    // Lower levels draw on top, so every band is visible in "All"
    [...FLOOD_LEVELS].reverse().forEach((level) => {
      if (map.getLayer(fillIdFor(level))) {
        map.moveLayer(fillIdFor(level), "parcels-fill");
      }
    });

    FLOOD_LEVELS.forEach((level) => {
      if (!map.getLayer(fillIdFor(level))) return;
      const visible = isLayerVisible && shown.includes(level);
      map.setLayoutProperty(fillIdFor(level), "visibility", visible ? "visible" : "none");
      map.setPaintProperty(fillIdFor(level), "fill-opacity", showAll ? FILL_OPACITY_ALL : FILL_OPACITY);
    });

    if (addedNew) {
      setLoadingLayers(true);
      map.once("idle", () => setLoadingLayers(false));
    }

    if (!showAll) setupHoverPopup(fillIdFor(selectedFloodLevel));
  }, [mapReady, selectedFloodLevel, isLayerVisible, setupHoverPopup]);

  useEffect(() => {
    const fetchWaterLevels = async () => {
      const gages = [{ id: "15052500", name: "Mendenhall Lake Stage Level" }];
      try {
        const fetchedLevels = await Promise.all(
          gages.map(async (gage) => {
            try {
              const response = await fetch(
                `https://waterservices.usgs.gov/nwis/iv/?format=json&sites=${gage.id}&parameterCd=00065&siteStatus=active`,
              );
              if (!response.ok)
                throw new Error(`HTTP status ${response.status}`);
              const data = await response.json();
              const values = data?.value?.timeSeries?.[0]?.values?.[0]?.value;
              if (values?.length > 0) {
                const latest = values[values.length - 1];
                const alaskaTime = new Intl.DateTimeFormat("en-US", {
                  timeZone: "America/Anchorage",
                  timeStyle: "short",
                  dateStyle: "medium",
                }).format(new Date(latest.dateTime));
                return {
                  id: gage.id,
                  name: gage.name,
                  value: parseFloat(latest.value) > 0 ? latest.value : "N/A",
                  dateTime: alaskaTime,
                  status: "Online",
                };
              }
              return {
                id: gage.id,
                name: gage.name,
                value: "N/A",
                dateTime: "N/A",
                status: "Offline",
              };
            } catch {
              return {
                id: gage.id,
                name: gage.name,
                value: "N/A",
                dateTime: "N/A",
                status: "Offline",
              };
            }
          }),
        );
        setWaterLevels(fetchedLevels);
      } catch (error) {
        console.error("Error fetching water levels:", error);
      }
    };
    fetchWaterLevels();
    const interval = setInterval(fetchWaterLevels, 60000);
    return () => clearInterval(interval);
  }, []);

  // No level in the link and nothing picked yet: follow the lake if it is in flood range
  useEffect(() => {
    if (userChoseLevel.current) return;
    const reading = parseFloat(waterLevels[0]?.value);
    if (!Number.isFinite(reading) || reading < MIN_LEVEL) return;
    setSelectedFloodLevel(Math.min(MAX_LEVEL, Math.floor(reading)));
  }, [waterLevels]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const stepperProps = {
    selectedFloodLevel,
    onChangeLevel: chooseLevel,
    isLayerVisible,
    onToggleVisible: () => setIsLayerVisible((v) => !v),
    isMenuHidden: !menuOpen,
  };

  return (
    <div className="floodlevels-page">
      <div id="map" ref={mapContainerRef} className="floodmap-canvas" />

      <LakeGages ref={lakeGagesRef} mapRef={mapRef} setWaterLevels={setWaterLevels} />

      <div className="flood-stepper-container">
        <FloodStepper {...stepperProps} hideOnDesktop />
      </div>

      {menuOpen && (
        <div id="controls" className="flood-panel">
          <FloodStepper {...stepperProps} />
          <FloodStageMenu setFloodLevelFromMenu={chooseLevel} />
          <div className="flood-panel-gage">
            {waterLevels.map((level) => (
              <WaterLevelCard
                key={level.id}
                level={level}
                onHover={() => lakeGagesRef.current?.showPopupForGage("15052500")}
                onLeave={() => lakeGagesRef.current?.hidePopupForGage("15052500")}
              />
            ))}
          </div>

          <AboutMap />
        </div>
      )}

      <FloodKey selectedLevel={selectedFloodLevel} onSelectLevel={chooseLevel} />
      <Search mapRef={mapRef} waterLevels={waterLevels} />
      <FloodCardMobile waterLevels={waterLevels} />
      <Loc mapRef={mapRef} mapReady={mapReady} />

      {loadingLayers && (
        <div className="map-loading-overlay">
          <div className="spinner" />
        </div>
      )}
    </div>
  );
};

export default FloodLevels;

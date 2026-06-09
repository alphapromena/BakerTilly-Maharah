"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import Map, { Marker, Source, Layer, type MapRef } from "react-map-gl/maplibre";
import type { StyleSpecification } from "maplibre-gl";
import Supercluster from "supercluster";
import type { TrackingStatus } from "@/lib/types";
import { STATUS_COLOR } from "../_lib/tracking-meta";
import { WorkerPin } from "./worker-pin";
import { ClusterMarker } from "./cluster-marker";

export interface MapPoint {
  id: string;
  lng: number;
  lat: number;
  status: TrackingStatus;
  initials: string;
  hasTask: boolean;
  trail: [number, number][];
}

export interface MapFocus {
  nonce: number;
  lng?: number;
  lat?: number;
  zoom?: number;
  /** [[west, south], [east, north]] — fit the map to these bounds */
  bounds?: [[number, number], [number, number]];
}

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

// Free CARTO Positron raster basemap — desaturated, professional, no key.
const RASTER_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    carto: {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      attribution: "© OpenStreetMap, © CARTO",
    },
  },
  layers: [{ id: "carto", type: "raster", source: "carto" }],
};

// With a Mapbox token → Mapbox's professional light style. Without one → the
// free CARTO raster above, so the demo always renders.
const MAP_STYLE: string | StyleSpecification = TOKEN
  ? `https://api.mapbox.com/styles/v1/mapbox/light-v11?access_token=${TOKEN}`
  : RASTER_STYLE;

const KSA_VIEW = { longitude: 45.0, latitude: 24.2, zoom: 5.1 };

export default function TrackingMap({
  points,
  heatmap,
  selectedId,
  focus,
  onSelect,
}: {
  points: MapPoint[];
  heatmap: boolean;
  selectedId: string | null;
  focus: MapFocus | null;
  onSelect: (id: string | null) => void;
}) {
  const mapRef = useRef<MapRef>(null);
  const [bbox, setBbox] = useState<[number, number, number, number]>([34, 16, 56, 33]);
  const [zoom, setZoom] = useState(KSA_VIEW.zoom);

  const syncViewport = (m: {
    getBounds: () => { getWest: () => number; getSouth: () => number; getEast: () => number; getNorth: () => number };
    getZoom: () => number;
  }) => {
    const b = m.getBounds();
    setBbox([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
    setZoom(m.getZoom());
  };

  // fly/fit to a focus target (region · city · SOS · gathering)
  useEffect(() => {
    const m = mapRef.current;
    if (!focus || !m) return;
    if (focus.bounds) {
      m.fitBounds(focus.bounds, { padding: 60, duration: 1400, maxZoom: 13 });
    } else if (focus.lng != null && focus.lat != null) {
      m.flyTo({ center: [focus.lng, focus.lat], zoom: focus.zoom ?? 12, duration: 1500 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.nonce]);

  const index = useMemo(() => {
    const sc = new Supercluster<Record<string, unknown>, Record<string, unknown>>({
      radius: 58,
      maxZoom: 16,
    });
    sc.load(
      points.map((p) => ({
        type: "Feature" as const,
        properties: { ...p },
        geometry: { type: "Point" as const, coordinates: [p.lng, p.lat] },
      })),
    );
    return sc;
  }, [points]);

  const clusters = useMemo(
    () => index.getClusters(bbox, Math.floor(zoom)),
    [index, bbox, zoom],
  );

  const heatGeo = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: points.map((p) => ({
        type: "Feature" as const,
        properties: {},
        geometry: { type: "Point" as const, coordinates: [p.lng, p.lat] },
      })),
    }),
    [points],
  );

  const trailGeo = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: points
        .filter((p) => p.trail.length > 1)
        .map((p) => ({
          type: "Feature" as const,
          properties: {},
          geometry: { type: "LineString" as const, coordinates: p.trail },
        })),
    }),
    [points],
  );

  return (
    <Map
      ref={mapRef}
      initialViewState={KSA_VIEW}
      mapStyle={MAP_STYLE}
      style={{ width: "100%", height: "100%" }}
      minZoom={4}
      maxZoom={19}
      attributionControl={{ compact: true }}
      onLoad={(e) => syncViewport(e.target)}
      onMoveEnd={(e) => syncViewport(e.target)}
      onClick={() => onSelect(null)}
    >
      {heatmap ? (
        <Source key="heat" id="heat" type="geojson" data={heatGeo}>
          <Layer
            id="heat-layer"
            type="heatmap"
            paint={{
              "heatmap-weight": 1,
              "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 5, 1, 14, 2.4],
              "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 5, 14, 14, 34],
              "heatmap-opacity": 0.8,
              "heatmap-color": [
                "interpolate",
                ["linear"],
                ["heatmap-density"],
                0, "rgba(14,124,102,0)",
                0.2, "#9be7d6",
                0.45, "#34d3b0",
                0.65, "#f5c451",
                0.85, "#f59e0b",
                1, "#ef4444",
              ],
            }}
          />
        </Source>
      ) : (
        <>
          <Source key="trails" id="trails" type="geojson" data={trailGeo}>
            <Layer
              id="trail-line"
              type="line"
              paint={{
                "line-color": "#0e7c66",
                "line-width": 1.5,
                "line-opacity": 0.35,
                "line-dasharray": [1, 2],
              }}
            />
          </Source>

          {clusters.map((c) => {
            const [lng, lat] = c.geometry.coordinates;
            const props = c.properties as Record<string, unknown>;
            if (props.cluster) {
              const count = props.point_count as number;
              return (
                <Marker
                  key={`cl-${props.cluster_id}`}
                  longitude={lng}
                  latitude={lat}
                  anchor="center"
                  onClick={(e) => {
                    e.originalEvent.stopPropagation();
                    const z = Math.min(index.getClusterExpansionZoom(props.cluster_id as number), 18);
                    mapRef.current?.flyTo({ center: [lng, lat], zoom: z, duration: 700 });
                  }}
                >
                  <ClusterMarker count={count} />
                </Marker>
              );
            }
            const p = props as unknown as MapPoint;
            return (
              <Marker
                key={p.id}
                longitude={lng}
                latitude={lat}
                anchor="bottom"
                onClick={(e) => {
                  e.originalEvent.stopPropagation();
                  onSelect(p.id);
                }}
              >
                <WorkerPin
                  initials={p.initials}
                  color={STATUS_COLOR[p.status]}
                  sos={p.status === "sos"}
                  hasTask={p.hasTask}
                  selected={p.id === selectedId}
                />
              </Marker>
            );
          })}
        </>
      )}
    </Map>
  );
}

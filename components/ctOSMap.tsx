"use client";

import { useState, useCallback, useEffect, useRef } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CtosPointCategory =
  | "camera"
  | "hackable"
  | "objective"
  | "enemy"
  | "intel"
  | "custom";

export type CtosZoneShape = "circle" | "rectangle" | "polygon";

export interface CtosPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  category: CtosPointCategory;
  description?: string;
  status?: "active" | "offline" | "compromised";
  metadata?: Record<string, string>;
}

export interface CtosZone {
  id: string;
  shape: CtosZoneShape;
  label: string;
  category: CtosPointCategory;
  description?: string;
  status?: "active" | "offline" | "compromised";
  center?: [number, number]; // circle
  radius?: number; // circle (metres)
  bounds?: [[number, number], [number, number]]; // rectangle [[lat1,lng1],[lat2,lng2]]
  vertices?: [number, number][]; // polygon
  metadata?: Record<string, string>;
}

type DrawingMode = "point" | "circle" | "rectangle" | "polygon";

type PendingZoneGeo =
  | { shape: "circle"; center: [number, number] }
  | { shape: "rectangle"; bounds: [[number, number], [number, number]] }
  | { shape: "polygon"; vertices: [number, number][] };

interface ZoneDraft {
  shape: CtosZoneShape;
  pts: [number, number][];
  mouse: [number, number] | null;
}

interface CtosMapProps {
  initialPoints?: CtosPoint[];
  initialZones?: CtosZone[];
  defaultCenter?: [number, number];
  defaultZoom?: number;
  editMode?: boolean;
  onPointAdd?: (p: CtosPoint) => void;
  onPointDelete?: (id: string) => void;
  onZoneAdd?: (z: CtosZone) => void;
  onZoneDelete?: (id: string) => void;
}

// ─── Catégories ───────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<
  CtosPointCategory,
  { label: string; color: string; icon: string; glowColor: string }
> = {
  camera: {
    label: "Caméra",
    color: "#00d4ff",
    icon: "◈",
    glowColor: "rgba(0,212,255,0.7)",
  },
  hackable: {
    label: "Hackable",
    color: "#39ff14",
    icon: "⬡",
    glowColor: "rgba(57,255,20,0.7)",
  },
  objective: {
    label: "Objectif",
    color: "#ff6b00",
    icon: "◎",
    glowColor: "rgba(255,107,0,0.7)",
  },
  enemy: {
    label: "Ennemi",
    color: "#ff1744",
    icon: "◆",
    glowColor: "rgba(255,23,68,0.7)",
  },
  intel: {
    label: "Intel",
    color: "#e040fb",
    icon: "◇",
    glowColor: "rgba(224,64,251,0.7)",
  },
  custom: {
    label: "Custom",
    color: "#ffd600",
    icon: "★",
    glowColor: "rgba(255,214,0,0.7)",
  },
};

const SHAPE_CONFIG: Record<CtosZoneShape, { label: string; icon: string }> = {
  circle: { label: "Circulaire", icon: "◎" },
  rectangle: { label: "Rectangulaire", icon: "▭" },
  polygon: { label: "Polygonale", icon: "⬡" },
};

// ─── Données démo ─────────────────────────────────────────────────────────────

const INITIAL_DEMO_POINTS: CtosPoint[] = [
  {
    id: "1",
    lat: 41.8827,
    lng: -87.6233,
    label: "Caméra Nord-12",
    category: "camera",
    status: "active",
    description: "Caméra de surveillance couvrant le secteur nord du district.",
    metadata: { Résolution: "4K", Rotation: "360°", Accès: "ctOS v2.1" },
  },
  {
    id: "2",
    lat: 41.8781,
    lng: -87.6298,
    label: "Serveur Blume",
    category: "hackable",
    status: "compromised",
    description:
      "Nœud central du réseau Blume Corp. Contient des données classifiées.",
    metadata: { Firewall: "Niveau 3", Données: "Classifiées", Ping: "12ms" },
  },
  {
    id: "3",
    lat: 41.8755,
    lng: -87.6189,
    label: "Cible principale",
    category: "objective",
    status: "active",
    description: "Extraction de données prioritaire. Zone sécurisée.",
    metadata: { Priorité: "Critique", Gardes: "4 actifs", Temps: "Limité" },
  },
  {
    id: "4",
    lat: 41.885,
    lng: -87.635,
    label: "Agent ennemi",
    category: "enemy",
    status: "active",
    description:
      "Opérateur Blume. Armé, dangereux. Patrouille toutes les 3 minutes.",
    metadata: { Niveau: "Elite", Armement: "MP5", Cycle: "3 min" },
  },
  {
    id: "5",
    lat: 41.88,
    lng: -87.615,
    label: "Dossier Intel",
    category: "intel",
    status: "offline",
    description: "Données volées sur l'infrastructure ctOS de Chicago.",
    metadata: { Taille: "2.4 GB", Chiffrement: "AES-256", Source: "Inconnue" },
  },
];

const INITIAL_DEMO_ZONES: CtosZone[] = [
  {
    id: "z1",
    shape: "circle",
    label: "Périmètre surveillance",
    category: "camera",
    status: "active",
    center: [41.881, -87.627],
    radius: 300,
    description: "Zone couverte par les caméras CTOS du district.",
    metadata: { Caméras: "12", Rayon: "300m", Couverture: "100%" },
  },
  {
    id: "z2",
    shape: "rectangle",
    label: "Secteur Blume",
    category: "enemy",
    status: "active",
    bounds: [
      [41.876, -87.633],
      [41.885, -87.618],
    ],
    description: "Zone de patrouille des agents Blume Corp.",
    metadata: { Agents: "8", Niveau: "Haute sécurité" },
  },
];

// ─── CSS global ───────────────────────────────────────────────────────────────

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap');
@import url('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');

@keyframes ctosFadeIn    { from { opacity:0 } to { opacity:1 } }
@keyframes ctosSlideUp   { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:translateY(0) } }
@keyframes ctosScan      { 0% { top:-8% } 100% { top:108% } }
@keyframes ctosBlink     { 0%,100% { opacity:1 } 50% { opacity:0.2 } }
@keyframes ctosHaloPulse { 0%,100% { opacity:0.45; transform:translate(-50%,-50%) scale(1) } 50% { opacity:0.85; transform:translate(-50%,-50%) scale(1.3) } }

.ctos-map-container .leaflet-tile {
  filter: brightness(0.18) saturate(0.4) hue-rotate(180deg) !important;
}
.ctos-map-container .leaflet-container {
  background: #020d18 !important;
  cursor: crosshair !important;
}
.ctos-map-container .leaflet-control-attribution {
  background: rgba(2,13,24,0.7) !important;
  color: #1a3a4a !important;
  font-size: 8px !important;
}
.ctos-map-container .leaflet-control-attribution a { color: #1a5a6a !important; }
.ctos-map-container .leaflet-control-zoom a {
  background: #050d14 !important;
  color: #00d4ff !important;
  border-color: #0a2d3a !important;
  font-family: 'Share Tech Mono', monospace !important;
}
.ctos-map-container .leaflet-control-zoom a:hover { background: #0a1e2a !important; }
.leaflet-tooltip.ctos-zone-tip {
  background: #050d14ee !important;
  border: 1px solid #00d4ff !important;
  color: #00d4ff !important;
  font-family: 'Share Tech Mono', monospace !important;
  font-size: 9px !important;
  letter-spacing: 2px !important;
  text-transform: uppercase !important;
  border-radius: 0 !important;
  padding: 3px 10px !important;
  box-shadow: 0 0 10px rgba(0,212,255,0.25) !important;
}
.leaflet-tooltip-top.ctos-zone-tip::before { border-top-color: #00d4ff44 !important; }
`;

// ─── Modal Point ──────────────────────────────────────────────────────────────

function CtosModal({
  point,
  onClose,
  onDelete,
}: {
  point: CtosPoint;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const cfg = CATEGORY_CONFIG[point.category];
  const statusColors = {
    active: "#39ff14",
    offline: "#445566",
    compromised: "#ff6b00",
  };
  const statusColor = statusColors[point.status ?? "active"];

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.82)",
        backdropFilter: "blur(6px)",
        animation: "ctosFadeIn 0.15s ease",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(480px, 92vw)",
          background: "#050d14",
          border: `1px solid ${cfg.color}`,
          boxShadow: `0 0 50px ${cfg.glowColor}, 0 0 120px rgba(0,0,0,0.9)`,
          fontFamily: "'Share Tech Mono', 'Courier New', monospace",
          position: "relative",
          animation: "ctosSlideUp 0.2s ease",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.012) 2px, rgba(0,212,255,0.012) 4px)",
            pointerEvents: "none",
          }}
        />
        {(["tl", "tr", "bl", "br"] as const).map((c) => (
          <div
            key={c}
            style={{
              position: "absolute",
              width: 14,
              height: 14,
              borderTop: c[0] === "t" ? `2px solid ${cfg.color}` : "none",
              borderBottom: c[0] === "b" ? `2px solid ${cfg.color}` : "none",
              borderLeft: c[1] === "l" ? `2px solid ${cfg.color}` : "none",
              borderRight: c[1] === "r" ? `2px solid ${cfg.color}` : "none",
              top: c[0] === "t" ? 8 : "auto",
              bottom: c[0] === "b" ? 8 : "auto",
              left: c[1] === "l" ? 8 : "auto",
              right: c[1] === "r" ? 8 : "auto",
            }}
          />
        ))}
        <div
          style={{
            padding: "20px 24px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            gap: 14,
            alignItems: "flex-start",
          }}
        >
          <span
            style={{
              fontSize: 30,
              color: cfg.color,
              lineHeight: 1,
              filter: `drop-shadow(0 0 10px ${cfg.color})`,
            }}
          >
            {cfg.icon}
          </span>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 9,
                color: cfg.color,
                letterSpacing: 3,
                marginBottom: 4,
                textTransform: "uppercase",
              }}
            >
              ctOS // {cfg.label}
            </div>
            <div style={{ fontSize: 18, color: "#e8f4ff", letterSpacing: 1 }}>
              {point.label}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: 9,
                letterSpacing: 2,
                padding: "2px 8px",
                border: `1px solid ${statusColor}`,
                color: statusColor,
                textTransform: "uppercase",
              }}
            >
              {point.status ?? "active"}
            </div>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "1px solid #1a3a4a",
                color: "#445",
                cursor: "pointer",
                width: 28,
                height: 28,
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ✕
            </button>
          </div>
        </div>
        <div
          style={{
            padding: "10px 24px",
            background: "rgba(0,212,255,0.04)",
            borderBottom: "1px solid rgba(255,255,255,0.04)",
            display: "flex",
            gap: 24,
          }}
        >
          <span style={{ fontSize: 10, color: "#00d4ff88", letterSpacing: 1 }}>
            LAT <span style={{ color: "#00d4ff" }}>{point.lat.toFixed(6)}</span>
          </span>
          <span style={{ fontSize: 10, color: "#00d4ff88", letterSpacing: 1 }}>
            LNG <span style={{ color: "#00d4ff" }}>{point.lng.toFixed(6)}</span>
          </span>
        </div>
        {point.description && (
          <div
            style={{
              padding: "16px 24px",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                fontSize: 9,
                color: "#00d4ff55",
                letterSpacing: 2,
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              // Description
            </div>
            <p
              style={{
                fontSize: 13,
                color: "#7a9ab0",
                lineHeight: 1.7,
                margin: 0,
              }}
            >
              {point.description}
            </p>
          </div>
        )}
        {point.metadata && Object.keys(point.metadata).length > 0 && (
          <div
            style={{
              padding: "16px 24px",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                fontSize: 9,
                color: "#00d4ff55",
                letterSpacing: 2,
                marginBottom: 10,
                textTransform: "uppercase",
              }}
            >
              // Données système
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px 20px",
              }}
            >
              {Object.entries(point.metadata).map(([k, v]) => (
                <div key={k}>
                  <div
                    style={{
                      fontSize: 9,
                      color: "#334455",
                      letterSpacing: 1,
                      textTransform: "uppercase",
                    }}
                  >
                    {k}
                  </div>
                  <div style={{ fontSize: 12, color: cfg.color, marginTop: 3 }}>
                    {v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div
          style={{
            padding: "14px 24px",
            display: "flex",
            gap: 10,
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={() => {
              onDelete(point.id);
              onClose();
            }}
            style={{
              background: "none",
              border: "1px solid #ff174455",
              color: "#ff174488",
              padding: "7px 16px",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              const b = e.currentTarget;
              b.style.borderColor = "#ff1744";
              b.style.color = "#ff1744";
              b.style.background = "rgba(255,23,68,0.1)";
            }}
            onMouseLeave={(e) => {
              const b = e.currentTarget;
              b.style.borderColor = "#ff174455";
              b.style.color = "#ff174488";
              b.style.background = "none";
            }}
          >
            ◈ Supprimer
          </button>
          <button
            onClick={onClose}
            style={{
              background: `${cfg.color}15`,
              border: `1px solid ${cfg.color}`,
              color: cfg.color,
              padding: "7px 20px",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            ⬡ Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal Zone ───────────────────────────────────────────────────────────────

function CtosZoneModal({
  zone,
  onClose,
  onDelete,
}: {
  zone: CtosZone;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const cfg = CATEGORY_CONFIG[zone.category];
  const shapeCfg = SHAPE_CONFIG[zone.shape];
  const statusColors = {
    active: "#39ff14",
    offline: "#445566",
    compromised: "#ff6b00",
  };
  const statusColor = statusColors[zone.status ?? "active"];

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const geoLines: [string, string][] = [];
  if (zone.shape === "circle" && zone.center && zone.radius) {
    geoLines.push([
      "Centre",
      `${zone.center[0].toFixed(5)}, ${zone.center[1].toFixed(5)}`,
    ]);
    geoLines.push(["Rayon", `${zone.radius} m`]);
  } else if (zone.shape === "rectangle" && zone.bounds) {
    geoLines.push([
      "SW",
      `${zone.bounds[0][0].toFixed(5)}, ${zone.bounds[0][1].toFixed(5)}`,
    ]);
    geoLines.push([
      "NE",
      `${zone.bounds[1][0].toFixed(5)}, ${zone.bounds[1][1].toFixed(5)}`,
    ]);
  } else if (zone.shape === "polygon" && zone.vertices) {
    geoLines.push(["Sommets", `${zone.vertices.length} points`]);
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.82)",
        backdropFilter: "blur(6px)",
        animation: "ctosFadeIn 0.15s ease",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(480px, 92vw)",
          background: "#050d14",
          border: `1px solid ${cfg.color}`,
          boxShadow: `0 0 50px ${cfg.glowColor}, 0 0 120px rgba(0,0,0,0.9)`,
          fontFamily: "'Share Tech Mono', 'Courier New', monospace",
          position: "relative",
          animation: "ctosSlideUp 0.2s ease",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.012) 2px, rgba(0,212,255,0.012) 4px)",
            pointerEvents: "none",
          }}
        />
        {(["tl", "tr", "bl", "br"] as const).map((c) => (
          <div
            key={c}
            style={{
              position: "absolute",
              width: 14,
              height: 14,
              borderTop: c[0] === "t" ? `2px solid ${cfg.color}` : "none",
              borderBottom: c[0] === "b" ? `2px solid ${cfg.color}` : "none",
              borderLeft: c[1] === "l" ? `2px solid ${cfg.color}` : "none",
              borderRight: c[1] === "r" ? `2px solid ${cfg.color}` : "none",
              top: c[0] === "t" ? 8 : "auto",
              bottom: c[0] === "b" ? 8 : "auto",
              left: c[1] === "l" ? 8 : "auto",
              right: c[1] === "r" ? 8 : "auto",
            }}
          />
        ))}
        <div
          style={{
            padding: "20px 24px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            gap: 14,
            alignItems: "flex-start",
          }}
        >
          <span
            style={{
              fontSize: 30,
              color: cfg.color,
              lineHeight: 1,
              filter: `drop-shadow(0 0 10px ${cfg.color})`,
            }}
          >
            {shapeCfg.icon}
          </span>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 9,
                color: cfg.color,
                letterSpacing: 3,
                marginBottom: 4,
                textTransform: "uppercase",
              }}
            >
              ctOS // Zone {shapeCfg.label}
            </div>
            <div style={{ fontSize: 18, color: "#e8f4ff", letterSpacing: 1 }}>
              {zone.label}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: 9,
                letterSpacing: 2,
                padding: "2px 8px",
                border: `1px solid ${statusColor}`,
                color: statusColor,
                textTransform: "uppercase",
              }}
            >
              {zone.status ?? "active"}
            </div>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "1px solid #1a3a4a",
                color: "#445",
                cursor: "pointer",
                width: 28,
                height: 28,
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ✕
            </button>
          </div>
        </div>
        <div
          style={{
            padding: "10px 24px",
            background: "rgba(0,212,255,0.04)",
            borderBottom: "1px solid rgba(255,255,255,0.04)",
            display: "flex",
            gap: 24,
            flexWrap: "wrap",
          }}
        >
          {geoLines.map(([k, v]) => (
            <span
              key={k}
              style={{ fontSize: 10, color: "#00d4ff88", letterSpacing: 1 }}
            >
              {k} <span style={{ color: "#00d4ff" }}>{v}</span>
            </span>
          ))}
        </div>
        {zone.description && (
          <div
            style={{
              padding: "16px 24px",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                fontSize: 9,
                color: "#00d4ff55",
                letterSpacing: 2,
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              // Description
            </div>
            <p
              style={{
                fontSize: 13,
                color: "#7a9ab0",
                lineHeight: 1.7,
                margin: 0,
              }}
            >
              {zone.description}
            </p>
          </div>
        )}
        {zone.metadata && Object.keys(zone.metadata).length > 0 && (
          <div
            style={{
              padding: "16px 24px",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                fontSize: 9,
                color: "#00d4ff55",
                letterSpacing: 2,
                marginBottom: 10,
                textTransform: "uppercase",
              }}
            >
              // Données système
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px 20px",
              }}
            >
              {Object.entries(zone.metadata).map(([k, v]) => (
                <div key={k}>
                  <div
                    style={{
                      fontSize: 9,
                      color: "#334455",
                      letterSpacing: 1,
                      textTransform: "uppercase",
                    }}
                  >
                    {k}
                  </div>
                  <div style={{ fontSize: 12, color: cfg.color, marginTop: 3 }}>
                    {v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div
          style={{
            padding: "14px 24px",
            display: "flex",
            gap: 10,
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={() => {
              onDelete(zone.id);
              onClose();
            }}
            style={{
              background: "none",
              border: "1px solid #ff174455",
              color: "#ff174488",
              padding: "7px 16px",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              const b = e.currentTarget;
              b.style.borderColor = "#ff1744";
              b.style.color = "#ff1744";
              b.style.background = "rgba(255,23,68,0.1)";
            }}
            onMouseLeave={(e) => {
              const b = e.currentTarget;
              b.style.borderColor = "#ff174455";
              b.style.color = "#ff174488";
              b.style.background = "none";
            }}
          >
            ◈ Supprimer
          </button>
          <button
            onClick={onClose}
            style={{
              background: `${cfg.color}15`,
              border: `1px solid ${cfg.color}`,
              color: cfg.color,
              padding: "7px 20px",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            ⬡ Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Formulaire point ─────────────────────────────────────────────────────────

type MetaRow = { key: string; value: string };

function AddPointForm({
  lat,
  lng,
  onConfirm,
  onCancel,
}: {
  lat: number;
  lng: number;
  onConfirm: (data: Omit<CtosPoint, "id">) => void;
  onCancel: () => void;
}) {
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<CtosPointCategory>("custom");
  const [description, setDescription] = useState("");
  const [metaRows, setMetaRows] = useState<MetaRow[]>([{ key: "", value: "" }]);
  const cfg = CATEGORY_CONFIG[category];

  const updateMeta = (i: number, field: "key" | "value", val: string) =>
    setMetaRows((prev) => {
      const n = [...prev];
      n[i] = { ...n[i], [field]: val };
      return n;
    });
  const addMetaRow = () =>
    setMetaRows((prev) => [...prev, { key: "", value: "" }]);
  const removeMetaRow = (i: number) =>
    setMetaRows((prev) => prev.filter((_, idx) => idx !== i));

  const confirm = () => {
    if (!label.trim()) return;
    const metadata = metaRows
      .filter((r) => r.key.trim())
      .reduce<Record<string, string>>((a, r) => {
        a[r.key.trim()] = r.value.trim();
        return a;
      }, {});
    onConfirm({
      lat,
      lng,
      label,
      category,
      description,
      status: "active",
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    });
  };

  const inp: React.CSSProperties = {
    background: "rgba(0,212,255,0.05)",
    border: "1px solid #0d2d42",
    color: "#e8f4ff",
    padding: "7px 10px",
    fontSize: 11,
    fontFamily: "inherit",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.82)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(460px, 92vw)",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#050d14",
          border: `1px solid ${cfg.color}`,
          boxShadow: `0 0 40px ${cfg.glowColor}`,
          fontFamily: "'Share Tech Mono', 'Courier New', monospace",
          padding: 24,
          animation: "ctosSlideUp 0.2s ease",
        }}
      >
        <div
          style={{
            fontSize: 9,
            color: cfg.color,
            letterSpacing: 3,
            marginBottom: 6,
            textTransform: "uppercase",
          }}
        >
          ctOS // Nouveau Point
        </div>
        <div
          style={{
            fontSize: 9,
            color: "#1a4a6a",
            letterSpacing: 1,
            marginBottom: 16,
          }}
        >
          {lat.toFixed(6)}, {lng.toFixed(6)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            autoFocus
            placeholder="Nom du point..."
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && confirm()}
            style={{ ...inp, fontSize: 13, padding: "9px 12px", width: "100%" }}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 6,
            }}
          >
            {(Object.keys(CATEGORY_CONFIG) as CtosPointCategory[]).map(
              (cat) => {
                const c = CATEGORY_CONFIG[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    style={{
                      background: active ? `${c.color}18` : "transparent",
                      border: `1px solid ${active ? c.color : "#0d2d42"}`,
                      color: active ? c.color : "#334455",
                      padding: "6px 4px",
                      fontSize: 9,
                      letterSpacing: 1,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textTransform: "uppercase",
                      transition: "all 0.15s",
                    }}
                  >
                    {c.icon} {c.label}
                  </button>
                );
              },
            )}
          </div>
          <textarea
            placeholder="Description (optionnel)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            style={{
              ...inp,
              color: "#7a9ab0",
              resize: "none",
              width: "100%",
              padding: "9px 12px",
            }}
          />
          <div>
            <div
              style={{
                fontSize: 9,
                color: "#00d4ff55",
                letterSpacing: 2,
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              // Métadonnées
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {metaRows.map((row, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 28px",
                    gap: 6,
                    alignItems: "center",
                  }}
                >
                  <input
                    placeholder="Clé..."
                    value={row.key}
                    onChange={(e) => updateMeta(i, "key", e.target.value)}
                    style={{ ...inp, width: "100%", color: cfg.color }}
                  />
                  <input
                    placeholder="Valeur..."
                    value={row.value}
                    onChange={(e) => updateMeta(i, "value", e.target.value)}
                    style={{ ...inp, width: "100%", color: "#7a9ab0" }}
                  />
                  <button
                    onClick={() => removeMetaRow(i)}
                    disabled={metaRows.length === 1}
                    style={{
                      background: "none",
                      border: "1px solid #ff174433",
                      color: metaRows.length === 1 ? "#222" : "#ff174466",
                      cursor: metaRows.length === 1 ? "default" : "pointer",
                      fontSize: 12,
                      height: 28,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addMetaRow}
              style={{
                marginTop: 8,
                background: "none",
                border: "1px dashed #0d2d42",
                color: "#1a4a6a",
                padding: "5px 12px",
                fontSize: 9,
                letterSpacing: 2,
                textTransform: "uppercase",
                cursor: "pointer",
                fontFamily: "inherit",
                width: "100%",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = cfg.color;
                e.currentTarget.style.color = cfg.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#0d2d42";
                e.currentTarget.style.color = "#1a4a6a";
              }}
            >
              + Ajouter une ligne
            </button>
          </div>
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "flex-end",
              marginTop: 4,
            }}
          >
            <button
              onClick={onCancel}
              style={{
                background: "none",
                border: "1px solid #0d2d42",
                color: "#334455",
                padding: "7px 16px",
                fontSize: 10,
                letterSpacing: 2,
                textTransform: "uppercase",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Annuler
            </button>
            <button
              onClick={confirm}
              disabled={!label.trim()}
              style={{
                background: label.trim() ? `${cfg.color}18` : "transparent",
                border: `1px solid ${label.trim() ? cfg.color : "#0d2d42"}`,
                color: label.trim() ? cfg.color : "#334455",
                padding: "7px 20px",
                fontSize: 10,
                letterSpacing: 2,
                textTransform: "uppercase",
                cursor: label.trim() ? "pointer" : "default",
                fontFamily: "inherit",
              }}
            >
              ⬡ Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Formulaire zone ──────────────────────────────────────────────────────────

function AddZoneForm({
  geo,
  onConfirm,
  onCancel,
}: {
  geo: PendingZoneGeo;
  onConfirm: (data: Omit<CtosZone, "id">) => void;
  onCancel: () => void;
}) {
  const shapeCfg = SHAPE_CONFIG[geo.shape];
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<CtosPointCategory>("custom");
  const [description, setDescription] = useState("");
  const [radius, setRadius] = useState(200); // only used for circle
  const [metaRows, setMetaRows] = useState<MetaRow[]>([{ key: "", value: "" }]);
  const cfg = CATEGORY_CONFIG[category];

  const updateMeta = (i: number, field: "key" | "value", val: string) =>
    setMetaRows((prev) => {
      const n = [...prev];
      n[i] = { ...n[i], [field]: val };
      return n;
    });
  const addMetaRow = () =>
    setMetaRows((prev) => [...prev, { key: "", value: "" }]);
  const removeMetaRow = (i: number) =>
    setMetaRows((prev) => prev.filter((_, idx) => idx !== i));

  const confirm = () => {
    if (!label.trim()) return;
    const metadata = metaRows
      .filter((r) => r.key.trim())
      .reduce<Record<string, string>>((a, r) => {
        a[r.key.trim()] = r.value.trim();
        return a;
      }, {});
    const base = {
      label,
      category,
      description,
      status: "active" as const,
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    };
    if (geo.shape === "circle")
      onConfirm({ ...base, shape: "circle", center: geo.center, radius });
    if (geo.shape === "rectangle")
      onConfirm({ ...base, shape: "rectangle", bounds: geo.bounds });
    if (geo.shape === "polygon")
      onConfirm({ ...base, shape: "polygon", vertices: geo.vertices });
  };

  const inp: React.CSSProperties = {
    background: "rgba(0,212,255,0.05)",
    border: "1px solid #0d2d42",
    color: "#e8f4ff",
    padding: "7px 10px",
    fontSize: 11,
    fontFamily: "inherit",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.82)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(460px, 92vw)",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#050d14",
          border: `1px solid ${cfg.color}`,
          boxShadow: `0 0 40px ${cfg.glowColor}`,
          fontFamily: "'Share Tech Mono', 'Courier New', monospace",
          padding: 24,
          animation: "ctosSlideUp 0.2s ease",
        }}
      >
        <div
          style={{
            fontSize: 9,
            color: cfg.color,
            letterSpacing: 3,
            marginBottom: 6,
            textTransform: "uppercase",
          }}
        >
          ctOS // Nouvelle Zone · {shapeCfg.icon} {shapeCfg.label}
        </div>
        {/* Geo summary */}
        <div
          style={{
            fontSize: 9,
            color: "#1a4a6a",
            letterSpacing: 1,
            marginBottom: 16,
          }}
        >
          {geo.shape === "circle" && `Centre défini`}
          {geo.shape === "rectangle" && `Coins: SW→NE définis`}
          {geo.shape === "polygon" && `${geo.vertices.length} sommets définis`}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            autoFocus
            placeholder="Nom de la zone..."
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && confirm()}
            style={{ ...inp, fontSize: 13, padding: "9px 12px", width: "100%" }}
          />

          {/* Rayon uniquement pour cercle */}
          {geo.shape === "circle" && (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <label
                style={{
                  fontSize: 9,
                  color: "#00d4ff88",
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                Rayon (m)
              </label>
              <input
                type="number"
                min={10}
                max={50000}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                style={{ ...inp, width: "100px" }}
              />
              <input
                type="range"
                min={10}
                max={5000}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                style={{ flex: 1, accentColor: cfg.color }}
              />
              <span
                style={{
                  fontSize: 10,
                  color: cfg.color,
                  whiteSpace: "nowrap",
                  minWidth: 50,
                }}
              >
                {radius} m
              </span>
            </div>
          )}

          {/* Catégories */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 6,
            }}
          >
            {(Object.keys(CATEGORY_CONFIG) as CtosPointCategory[]).map(
              (cat) => {
                const c = CATEGORY_CONFIG[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    style={{
                      background: active ? `${c.color}18` : "transparent",
                      border: `1px solid ${active ? c.color : "#0d2d42"}`,
                      color: active ? c.color : "#334455",
                      padding: "6px 4px",
                      fontSize: 9,
                      letterSpacing: 1,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textTransform: "uppercase",
                      transition: "all 0.15s",
                    }}
                  >
                    {c.icon} {c.label}
                  </button>
                );
              },
            )}
          </div>

          <textarea
            placeholder="Description (optionnel)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            style={{
              ...inp,
              color: "#7a9ab0",
              resize: "none",
              width: "100%",
              padding: "9px 12px",
            }}
          />

          {/* Métadonnées */}
          <div>
            <div
              style={{
                fontSize: 9,
                color: "#00d4ff55",
                letterSpacing: 2,
                marginBottom: 8,
                textTransform: "uppercase",
              }}
            >
              // Métadonnées
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {metaRows.map((row, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 28px",
                    gap: 6,
                    alignItems: "center",
                  }}
                >
                  <input
                    placeholder="Clé..."
                    value={row.key}
                    onChange={(e) => updateMeta(i, "key", e.target.value)}
                    style={{ ...inp, width: "100%", color: cfg.color }}
                  />
                  <input
                    placeholder="Valeur..."
                    value={row.value}
                    onChange={(e) => updateMeta(i, "value", e.target.value)}
                    style={{ ...inp, width: "100%", color: "#7a9ab0" }}
                  />
                  <button
                    onClick={() => removeMetaRow(i)}
                    disabled={metaRows.length === 1}
                    style={{
                      background: "none",
                      border: "1px solid #ff174433",
                      color: metaRows.length === 1 ? "#222" : "#ff174466",
                      cursor: metaRows.length === 1 ? "default" : "pointer",
                      fontSize: 12,
                      height: 28,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addMetaRow}
              style={{
                marginTop: 8,
                background: "none",
                border: "1px dashed #0d2d42",
                color: "#1a4a6a",
                padding: "5px 12px",
                fontSize: 9,
                letterSpacing: 2,
                textTransform: "uppercase",
                cursor: "pointer",
                fontFamily: "inherit",
                width: "100%",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = cfg.color;
                e.currentTarget.style.color = cfg.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#0d2d42";
                e.currentTarget.style.color = "#1a4a6a";
              }}
            >
              + Ajouter une ligne
            </button>
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "flex-end",
              marginTop: 4,
            }}
          >
            <button
              onClick={onCancel}
              style={{
                background: "none",
                border: "1px solid #0d2d42",
                color: "#334455",
                padding: "7px 16px",
                fontSize: 10,
                letterSpacing: 2,
                textTransform: "uppercase",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Annuler
            </button>
            <button
              onClick={confirm}
              disabled={!label.trim()}
              style={{
                background: label.trim() ? `${cfg.color}18` : "transparent",
                border: `1px solid ${label.trim() ? cfg.color : "#0d2d42"}`,
                color: label.trim() ? cfg.color : "#334455",
                padding: "7px 20px",
                fontSize: 10,
                letterSpacing: 2,
                textTransform: "uppercase",
                cursor: label.trim() ? "pointer" : "default",
                fontFamily: "inherit",
              }}
            >
              ⬡ Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Composant carte ──────────────────────────────────────────────────────────
//
// Stratégie StrictMode :
// On stocke { map, L } dans une Map de module indexée par data-ctos-id.
// Pas de remove() dans le cleanup → réutilisation de la map en StrictMode dev.

const _maps = new Map<string, { map: any; L: any }>();
let _idCounter = 0;

function MapComponent({
  points,
  zones,
  zoneDraft,
  editMode,
  defaultCenter,
  defaultZoom,
  onPointClick,
  onZoneClick,
  onMapClick,
  onMouseMove,
}: {
  points: CtosPoint[];
  zones: CtosZone[];
  zoneDraft: ZoneDraft | null;
  editMode: boolean;
  defaultCenter: [number, number];
  defaultZoom: number;
  onPointClick: (p: CtosPoint) => void;
  onZoneClick: (z: CtosZone) => void;
  onMapClick: (lat: number, lng: number) => void;
  onMouseMove: (lat: number, lng: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceId = useRef<string>(`ctos-${++_idCounter}`);
  const markersRef = useRef<Map<string, any>>(new Map());
  const zonesRef = useRef<Map<string, any>>(new Map());
  const previewRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  const onPointClickRef = useRef(onPointClick);
  const onZoneClickRef = useRef(onZoneClick);
  const onMapClickRef = useRef(onMapClick);
  const onMouseMoveRef = useRef(onMouseMove);
  useEffect(() => {
    onPointClickRef.current = onPointClick;
  }, [onPointClick]);
  useEffect(() => {
    onZoneClickRef.current = onZoneClick;
  }, [onZoneClick]);
  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);
  useEffect(() => {
    onMouseMoveRef.current = onMouseMove;
  }, [onMouseMove]);

  // ── Initialisation carte ───────────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const id = instanceId.current;
    if (_maps.has(id)) {
      setReady(true);
      return;
    }

    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: defaultCenter,
        zoom: defaultZoom,
        zoomControl: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      map.on("click", (e: any) => {
        if (editMode) onMapClickRef.current(e.latlng.lat, e.latlng.lng);
      });
      map.on("mousemove", (e: any) => {
        if (editMode) onMouseMoveRef.current(e.latlng.lat, e.latlng.lng);
      });

      _maps.set(id, { map, L });
      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
      const mapId = id;
      const savedContainer = container;
      setTimeout(() => {
        if (!savedContainer.isConnected) {
          _maps.get(mapId)?.map.remove();
          _maps.delete(mapId);
          markersRef.current.clear();
          zonesRef.current.clear();
        }
      }, 300);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Sync markers ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!ready) return;
    const entry = _maps.get(instanceId.current);
    if (!entry) return;
    const { map, L } = entry;
    const existing = markersRef.current;
    const currentIds = new Set(points.map((p) => p.id));

    existing.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        map.removeLayer(marker);
        existing.delete(id);
      }
    });

    points.forEach((point) => {
      if (existing.has(point.id)) return;
      const cfg = CATEGORY_CONFIG[point.category];
      const isActive = point.status !== "offline";
      const iconHtml = `
        <div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
          ${isActive ? `<div style="position:absolute;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,${cfg.glowColor} 0%,transparent 70%);animation:ctosHaloPulse 2s ease-in-out infinite;top:50%;left:50%;transform:translate(-50%,-50%);"></div>` : ""}
          <span style="font-size:18px;color:${isActive ? cfg.color : "#334455"};filter:${isActive ? `drop-shadow(0 0 5px ${cfg.color})` : "none"};position:relative;z-index:1;line-height:1;">${cfg.icon}</span>
        </div>`;
      const icon = L.divIcon({
        html: iconHtml,
        className: "",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      const marker = L.marker([point.lat, point.lng], { icon })
        .addTo(map)
        .on("click", (e: any) => {
          e.originalEvent?.stopPropagation();
          onPointClickRef.current(point);
        })
        .on("mouseover", function (this: any) {
          const el = this.getElement();
          if (!el) return;
          const tip = document.createElement("div");
          tip.id = `ctos-tip-${point.id}`;
          tip.style.cssText = `position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:#050d14ee;border:1px solid ${cfg.color};padding:3px 10px;font-size:9px;color:${cfg.color};white-space:nowrap;letter-spacing:1px;font-family:'Share Tech Mono',monospace;box-shadow:0 0 12px ${cfg.glowColor};z-index:1000;pointer-events:none;`;
          tip.textContent = point.label;
          el.style.overflow = "visible";
          el.appendChild(tip);
        })
        .on("mouseout", function () {
          document.getElementById(`ctos-tip-${point.id}`)?.remove();
        });
      existing.set(point.id, marker);
    });
  }, [points, ready]);

  // ── Sync zones ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!ready) return;
    const entry = _maps.get(instanceId.current);
    if (!entry) return;
    const { map, L } = entry;
    const existing = zonesRef.current;
    const currentIds = new Set(zones.map((z) => z.id));

    existing.forEach((layer, id) => {
      if (!currentIds.has(id)) {
        map.removeLayer(layer);
        existing.delete(id);
      }
    });

    zones.forEach((zone) => {
      if (existing.has(zone.id)) return;
      const cfg = CATEGORY_CONFIG[zone.category];
      const isActive = zone.status !== "offline";
      const style = {
        color: cfg.color,
        fillColor: cfg.color,
        fillOpacity: isActive ? 0.07 : 0.02,
        weight: isActive ? 1.5 : 0.5,
        opacity: isActive ? 0.7 : 0.3,
      };

      let layer: any = null;
      if (zone.shape === "circle" && zone.center && zone.radius)
        layer = L.circle(zone.center, { ...style, radius: zone.radius });
      else if (zone.shape === "rectangle" && zone.bounds)
        layer = L.rectangle(zone.bounds, style);
      else if (
        zone.shape === "polygon" &&
        zone.vertices &&
        zone.vertices.length >= 3
      )
        layer = L.polygon(zone.vertices, style);
      if (!layer) return;

      layer
        .addTo(map)
        .bindTooltip(zone.label, {
          sticky: true,
          className: "ctos-zone-tip",
          direction: "top",
        })
        .on("click", (e: any) => {
          e.originalEvent?.stopPropagation();
          onZoneClickRef.current(zone);
        })
        .on("mouseover", function (this: any) {
          this.setStyle({
            fillOpacity: (isActive ? 0.07 : 0.02) + 0.1,
            weight: style.weight + 1,
          });
        })
        .on("mouseout", function (this: any) {
          this.setStyle({
            fillOpacity: isActive ? 0.07 : 0.02,
            weight: style.weight,
          });
        });

      existing.set(zone.id, layer);
    });
  }, [zones, ready]);

  // ── Preview layer (dessin en cours) ───────────────────────────────────────
  useEffect(() => {
    if (!ready) return;
    const entry = _maps.get(instanceId.current);
    if (!entry) return;
    const { map, L } = entry;

    if (previewRef.current) {
      map.removeLayer(previewRef.current);
      previewRef.current = null;
    }
    if (!zoneDraft || zoneDraft.pts.length === 0) return;

    const color = "#00d4ff";
    const style = {
      color,
      fillColor: color,
      fillOpacity: 0.05,
      weight: 1.5,
      opacity: 0.6,
      dashArray: "6,4",
    };

    if (zoneDraft.shape === "circle") {
      // Juste un dot au centre, le rayon sera choisi dans le formulaire
      previewRef.current = L.circleMarker(zoneDraft.pts[0], {
        radius: 8,
        color,
        fillColor: color,
        fillOpacity: 0.8,
        weight: 1.5,
      }).addTo(map);
    } else if (
      zoneDraft.shape === "rectangle" &&
      zoneDraft.pts.length >= 1 &&
      zoneDraft.mouse
    ) {
      previewRef.current = L.rectangle(
        [zoneDraft.pts[0], zoneDraft.mouse],
        style,
      ).addTo(map);
    } else if (zoneDraft.shape === "polygon") {
      const allPts = zoneDraft.mouse
        ? [...zoneDraft.pts, zoneDraft.mouse]
        : zoneDraft.pts;
      if (allPts.length === 1) {
        previewRef.current = L.circleMarker(allPts[0], {
          radius: 5,
          color,
          fillColor: color,
          fillOpacity: 0.8,
          weight: 1,
        }).addTo(map);
      } else if (allPts.length >= 2) {
        previewRef.current = L.polygon(allPts, style).addTo(map);
      }
    }
  }, [zoneDraft, ready]);

  return (
    <div
      ref={containerRef}
      data-ctos-id={instanceId.current}
      className="ctos-map-container"
      style={{ width: "100%", height: "100%" }}
    />
  );
}

// ─── Composant principal ──────────────────────────────────────────────────────

export default function CtosMap({
  initialPoints = INITIAL_DEMO_POINTS,
  initialZones = INITIAL_DEMO_ZONES,
  defaultCenter = [41.8781, -87.6298],
  defaultZoom = 14,
  editMode = true,
  onPointAdd,
  onPointDelete,
  onZoneAdd,
  onZoneDelete,
}: CtosMapProps) {
  const [points, setPoints] = useState<CtosPoint[]>(initialPoints);
  const [zones, setZones] = useState<CtosZone[]>(initialZones);
  const [selectedPoint, setSelectedPoint] = useState<CtosPoint | null>(null);
  const [selectedZone, setSelectedZone] = useState<CtosZone | null>(null);
  const [pendingPos, setPendingPos] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [pendingZoneGeo, setPendingZoneGeo] = useState<PendingZoneGeo | null>(
    null,
  );
  const [drawingMode, setDrawingMode] = useState<DrawingMode>("point");
  const [zoneDraft, setZoneDraft] = useState<ZoneDraft | null>(null);

  useEffect(() => {
    setPoints(initialPoints);
  }, [initialPoints]);
  useEffect(() => {
    setZones(initialZones);
  }, [initialZones]);

  useEffect(() => {
    const id = "ctos-global-styles";
    if (document.getElementById(id)) return;
    const s = document.createElement("style");
    s.id = id;
    s.textContent = GLOBAL_CSS;
    document.head.appendChild(s);
  }, []);

  // ── Clic sur la carte ─────────────────────────────────────────────────────
  const handleMapClick = useCallback(
    (lat: number, lng: number) => {
      if (selectedPoint || selectedZone) return;

      if (drawingMode === "point") {
        setPendingPos({ lat, lng });
      } else if (drawingMode === "circle") {
        // Un seul clic = centre ; le rayon est choisi dans le formulaire
        setPendingZoneGeo({ shape: "circle", center: [lat, lng] });
        setZoneDraft(null);
      } else if (drawingMode === "rectangle") {
        if (!zoneDraft) {
          // 1er clic → coin SW
          setZoneDraft({ shape: "rectangle", pts: [[lat, lng]], mouse: null });
        } else {
          // 2ème clic → coin NE → ouvrir formulaire
          setPendingZoneGeo({
            shape: "rectangle",
            bounds: [zoneDraft.pts[0] as [number, number], [lat, lng]],
          });
          setZoneDraft(null);
        }
      } else if (drawingMode === "polygon") {
        setZoneDraft((prev) =>
          prev
            ? { ...prev, pts: [...prev.pts, [lat, lng]] }
            : { shape: "polygon", pts: [[lat, lng]], mouse: null },
        );
      }
    },
    [drawingMode, zoneDraft, selectedPoint, selectedZone],
  );

  // ── Mouvement de souris (preview) ─────────────────────────────────────────
  const handleMouseMove = useCallback(
    (lat: number, lng: number) => {
      if (drawingMode === "rectangle" || drawingMode === "polygon") {
        setZoneDraft((prev) => (prev ? { ...prev, mouse: [lat, lng] } : null));
      }
    },
    [drawingMode],
  );

  // ── Fermeture du polygone ─────────────────────────────────────────────────
  const handleFinalizePolygon = useCallback(() => {
    if (!zoneDraft || zoneDraft.shape !== "polygon" || zoneDraft.pts.length < 3)
      return;
    setPendingZoneGeo({
      shape: "polygon",
      vertices: zoneDraft.pts as [number, number][],
    });
    setZoneDraft(null);
  }, [zoneDraft]);

  const handleCancelDraft = useCallback(() => {
    setZoneDraft(null);
    setDrawingMode("point");
  }, []);

  // ── Changement de mode ────────────────────────────────────────────────────
  const switchMode = useCallback((mode: DrawingMode) => {
    setDrawingMode(mode);
    setZoneDraft(null);
  }, []);

  // ── CRUD ──────────────────────────────────────────────────────────────────
  const handleAddPoint = useCallback(
    (data: Omit<CtosPoint, "id">) => {
      const p: CtosPoint = { ...data, id: crypto.randomUUID() };
      setPoints((prev) => [...prev, p]);
      onPointAdd?.(p);
      setPendingPos(null);
    },
    [onPointAdd],
  );

  const handleDeletePoint = useCallback(
    (id: string) => {
      setPoints((prev) => prev.filter((p) => p.id !== id));
      onPointDelete?.(id);
    },
    [onPointDelete],
  );

  const handleAddZone = useCallback(
    (data: Omit<CtosZone, "id">) => {
      const z: CtosZone = { ...data, id: crypto.randomUUID() };
      setZones((prev) => [...prev, z]);
      onZoneAdd?.(z);
      setPendingZoneGeo(null);
      setDrawingMode("point");
    },
    [onZoneAdd],
  );

  const handleDeleteZone = useCallback(
    (id: string) => {
      setZones((prev) => prev.filter((z) => z.id !== id));
      onZoneDelete?.(id);
    },
    [onZoneDelete],
  );

  // ── Instructions contextuelles ────────────────────────────────────────────
  const modeHints: Record<DrawingMode, string> = {
    point: "CLIC → AJOUTER UN POINT",
    circle: "CLIC → PLACER LE CENTRE",
    rectangle: zoneDraft ? "CLIC → 2ÈME COIN (NE)" : "CLIC → 1ER COIN (SW)",
    polygon:
      zoneDraft && zoneDraft.pts.length >= 3
        ? `${zoneDraft.pts.length} SOMMETS · FERMER OU CONTINUER`
        : "CLIC → AJOUTER UN SOMMET",
  };

  const DRAW_TOOLS: { mode: DrawingMode; icon: string; tip: string }[] = [
    { mode: "point", icon: "◈", tip: "Point" },
    { mode: "circle", icon: "◎", tip: "Cercle" },
    { mode: "rectangle", icon: "▭", tip: "Rectangle" },
    { mode: "polygon", icon: "⬡", tip: "Polygone" },
  ];

  return (
    <>
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          fontFamily: "'Share Tech Mono', monospace",
        }}
      >
        <MapComponent
          points={points}
          zones={zones}
          zoneDraft={zoneDraft}
          editMode={editMode}
          defaultCenter={defaultCenter}
          defaultZoom={defaultZoom}
          onPointClick={setSelectedPoint}
          onZoneClick={setSelectedZone}
          onMapClick={handleMapClick}
          onMouseMove={handleMouseMove}
        />

        {/* ─── HUD overlay ─────────────────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            overflow: "hidden",
            zIndex: 500,
          }}
        >
          {/* Scan line */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              height: "4%",
              background:
                "linear-gradient(to bottom, transparent, rgba(0,212,255,0.04), transparent)",
              animation: "ctosScan 7s linear infinite",
            }}
          />
          {/* CRT lines */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,212,255,0.01) 3px, rgba(0,212,255,0.01) 4px)",
            }}
          />

          {/* Top-left: status */}
          <div style={{ position: "absolute", top: 16, left: 16 }}>
            <div
              style={{
                fontSize: 10,
                color: "#00d4ffaa",
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              ctOS v2.0 // CTOS-NETWORK
            </div>
            <div
              style={{
                fontSize: 8,
                color: "#00d4ff55",
                letterSpacing: 2,
                marginTop: 2,
              }}
            >
              SECURE UPLINK ESTABLISHED
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              {(["active", "compromised", "offline"] as const).map((s) => {
                const clr = {
                  active: "#39ff14",
                  compromised: "#ff6b00",
                  offline: "#445566",
                }[s];
                return (
                  <span
                    key={s}
                    style={{ fontSize: 8, color: clr, letterSpacing: 1 }}
                  >
                    {s.toUpperCase()} [
                    {points.filter((p) => (p.status ?? "active") === s).length}]
                  </span>
                );
              })}
            </div>
          </div>

          {/* Top-right: toolbar + hint */}
          {editMode && (
            <div
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 8,
                pointerEvents: "all",
              }}
            >
              <div
                style={{ fontSize: 10, color: "#00d4ffaa", letterSpacing: 2 }}
              >
                POINTS [{points.length}] · ZONES [{zones.length}]
              </div>

              {/* Mode buttons */}
              <div style={{ display: "flex", gap: 4 }}>
                {DRAW_TOOLS.map(({ mode, icon, tip }) => (
                  <button
                    key={mode}
                    title={tip}
                    onClick={() => switchMode(mode)}
                    style={{
                      background:
                        drawingMode === mode
                          ? "rgba(0,212,255,0.15)"
                          : "rgba(2,13,24,0.85)",
                      border: `1px solid ${drawingMode === mode ? "#00d4ff" : "#0a2d3a"}`,
                      color: drawingMode === mode ? "#00d4ff" : "#334455",
                      width: 30,
                      height: 30,
                      fontSize: 14,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.15s",
                      boxShadow:
                        drawingMode === mode
                          ? "0 0 8px rgba(0,212,255,0.4)"
                          : "none",
                    }}
                  >
                    {icon}
                  </button>
                ))}
              </div>

              {/* Instruction */}
              <div
                style={{
                  fontSize: 8,
                  color: "#39ff1466",
                  letterSpacing: 1,
                  animation: "ctosBlink 2s ease infinite",
                }}
              >
                {modeHints[drawingMode]}
              </div>

              {/* Polygon: bouton "Fermer" */}
              {drawingMode === "polygon" &&
                zoneDraft &&
                zoneDraft.pts.length >= 3 && (
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      onClick={handleFinalizePolygon}
                      style={{
                        background: "rgba(57,255,20,0.1)",
                        border: "1px solid #39ff14",
                        color: "#39ff14",
                        padding: "4px 12px",
                        fontSize: 9,
                        letterSpacing: 2,
                        textTransform: "uppercase",
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      ⬡ Fermer
                    </button>
                    <button
                      onClick={handleCancelDraft}
                      style={{
                        background: "none",
                        border: "1px solid #ff174444",
                        color: "#ff174488",
                        padding: "4px 8px",
                        fontSize: 9,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}

              {/* Rectangle: annuler après 1er coin */}
              {drawingMode === "rectangle" && zoneDraft && (
                <button
                  onClick={handleCancelDraft}
                  style={{
                    background: "none",
                    border: "1px solid #ff174444",
                    color: "#ff174488",
                    padding: "4px 10px",
                    fontSize: 9,
                    letterSpacing: 1,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  ✕ Annuler
                </button>
              )}
            </div>
          )}

          {/* Bottom-left: légende */}
          <div
            style={{
              position: "absolute",
              bottom: 28,
              left: 16,
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            {(Object.keys(CATEGORY_CONFIG) as CtosPointCategory[]).map(
              (cat) => {
                const c = CATEGORY_CONFIG[cat];
                const pCount = points.filter((p) => p.category === cat).length;
                const zCount = zones.filter((z) => z.category === cat).length;
                if (!pCount && !zCount) return null;
                return (
                  <div
                    key={cat}
                    style={{ display: "flex", alignItems: "center", gap: 5 }}
                  >
                    <span style={{ fontSize: 11, color: c.color }}>
                      {c.icon}
                    </span>
                    <span
                      style={{
                        fontSize: 8,
                        color: `${c.color}99`,
                        letterSpacing: 1,
                        textTransform: "uppercase",
                      }}
                    >
                      {c.label} [{pCount}
                      {zCount > 0 ? `+${zCount}z` : ""}]
                    </span>
                  </div>
                );
              },
            )}
          </div>

          {/* Bottom-right: boussole */}
          <div style={{ position: "absolute", bottom: 28, right: 16 }}>
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
              <circle
                cx="22"
                cy="22"
                r="18"
                stroke="#00d4ff22"
                strokeWidth="1"
              />
              <circle
                cx="22"
                cy="22"
                r="9"
                stroke="#00d4ff44"
                strokeWidth="0.5"
              />
              <line
                x1="22"
                y1="4"
                x2="22"
                y2="13"
                stroke="#00d4ff44"
                strokeWidth="1"
              />
              <line
                x1="22"
                y1="31"
                x2="22"
                y2="40"
                stroke="#00d4ff44"
                strokeWidth="1"
              />
              <line
                x1="4"
                y1="22"
                x2="13"
                y2="22"
                stroke="#00d4ff44"
                strokeWidth="1"
              />
              <line
                x1="31"
                y1="22"
                x2="40"
                y2="22"
                stroke="#00d4ff44"
                strokeWidth="1"
              />
              <circle cx="22" cy="22" r="1.5" fill="#00d4ff66" />
            </svg>
          </div>
        </div>
      </div>

      {selectedPoint && (
        <CtosModal
          point={selectedPoint}
          onClose={() => setSelectedPoint(null)}
          onDelete={handleDeletePoint}
        />
      )}
      {selectedZone && (
        <CtosZoneModal
          zone={selectedZone}
          onClose={() => setSelectedZone(null)}
          onDelete={handleDeleteZone}
        />
      )}
      {pendingPos && (
        <AddPointForm
          lat={pendingPos.lat}
          lng={pendingPos.lng}
          onConfirm={handleAddPoint}
          onCancel={() => setPendingPos(null)}
        />
      )}
      {pendingZoneGeo && (
        <AddZoneForm
          geo={pendingZoneGeo}
          onConfirm={handleAddZone}
          onCancel={() => {
            setPendingZoneGeo(null);
            setDrawingMode("point");
          }}
        />
      )}
    </>
  );
}

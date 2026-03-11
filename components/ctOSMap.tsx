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

interface CtosMapProps {
  initialPoints?: CtosPoint[];
  defaultCenter?: [number, number];
  defaultZoom?: number;
  editMode?: boolean;
  onPointAdd?: (point: CtosPoint) => void;
  onPointDelete?: (id: string) => void;
}

// ─── Catégories ───────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<
  CtosPointCategory,
  { label: string; color: string; icon: string; glowColor: string }
> = {
  camera:    { label: "Caméra",   color: "#00d4ff", icon: "◈", glowColor: "rgba(0,212,255,0.7)"  },
  hackable:  { label: "Hackable", color: "#39ff14", icon: "⬡", glowColor: "rgba(57,255,20,0.7)"  },
  objective: { label: "Objectif", color: "#ff6b00", icon: "◎", glowColor: "rgba(255,107,0,0.7)"  },
  enemy:     { label: "Ennemi",   color: "#ff1744", icon: "◆", glowColor: "rgba(255,23,68,0.7)"   },
  intel:     { label: "Intel",    color: "#e040fb", icon: "◇", glowColor: "rgba(224,64,251,0.7)"  },
  custom:    { label: "Custom",   color: "#ffd600", icon: "★", glowColor: "rgba(255,214,0,0.7)"   },
};

const INITIAL_DEMO_POINTS: CtosPoint[] = [
  {
    id: "1", lat: 41.8827, lng: -87.6233,
    label: "Caméra Nord-12", category: "camera", status: "active",
    description: "Caméra de surveillance couvrant le secteur nord du district.",
    metadata: { Résolution: "4K", Rotation: "360°", Accès: "ctOS v2.1" },
  },
  {
    id: "2", lat: 41.8781, lng: -87.6298,
    label: "Serveur Blume", category: "hackable", status: "compromised",
    description: "Nœud central du réseau Blume Corp. Contient des données classifiées.",
    metadata: { Firewall: "Niveau 3", Données: "Classifiées", Ping: "12ms" },
  },
  {
    id: "3", lat: 41.8755, lng: -87.6189,
    label: "Cible principale", category: "objective", status: "active",
    description: "Extraction de données prioritaire. Zone sécurisée.",
    metadata: { Priorité: "Critique", Gardes: "4 actifs", Temps: "Limité" },
  },
  {
    id: "4", lat: 41.8850, lng: -87.6350,
    label: "Agent ennemi", category: "enemy", status: "active",
    description: "Opérateur Blume. Armé, dangereux. Patrouille toutes les 3 minutes.",
    metadata: { Niveau: "Elite", Armement: "MP5", Cycle: "3 min" },
  },
  {
    id: "5", lat: 41.8800, lng: -87.6150,
    label: "Dossier Intel", category: "intel", status: "offline",
    description: "Données volées sur l'infrastructure ctOS de Chicago.",
    metadata: { Taille: "2.4 GB", Chiffrement: "AES-256", Source: "Inconnue" },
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
`;

// ─── Modal détail ─────────────────────────────────────────────────────────────

function CtosModal({ point, onClose, onDelete }: {
  point: CtosPoint;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const cfg = CATEGORY_CONFIG[point.category];
  const statusColors = { active: "#39ff14", offline: "#445566", compromised: "#ff6b00" };
  const statusColor = statusColors[point.status ?? "active"];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", animation: "ctosFadeIn 0.15s ease" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: "min(480px, 92vw)", background: "#050d14", border: `1px solid ${cfg.color}`, boxShadow: `0 0 50px ${cfg.glowColor}, 0 0 120px rgba(0,0,0,0.9)`, fontFamily: "'Share Tech Mono', 'Courier New', monospace", position: "relative", animation: "ctosSlideUp 0.2s ease", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.012) 2px, rgba(0,212,255,0.012) 4px)", pointerEvents: "none" }} />
        {(["tl","tr","bl","br"] as const).map((c) => (
          <div key={c} style={{ position: "absolute", width: 14, height: 14, borderTop: c[0]==="t" ? `2px solid ${cfg.color}` : "none", borderBottom: c[0]==="b" ? `2px solid ${cfg.color}` : "none", borderLeft: c[1]==="l" ? `2px solid ${cfg.color}` : "none", borderRight: c[1]==="r" ? `2px solid ${cfg.color}` : "none", top: c[0]==="t" ? 8 : "auto", bottom: c[0]==="b" ? 8 : "auto", left: c[1]==="l" ? 8 : "auto", right: c[1]==="r" ? 8 : "auto" }} />
        ))}
        <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 14, alignItems: "flex-start" }}>
          <span style={{ fontSize: 30, color: cfg.color, lineHeight: 1, filter: `drop-shadow(0 0 10px ${cfg.color})` }}>{cfg.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 9, color: cfg.color, letterSpacing: 3, marginBottom: 4, textTransform: "uppercase" }}>ctOS // {cfg.label}</div>
            <div style={{ fontSize: 18, color: "#e8f4ff", letterSpacing: 1 }}>{point.label}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
            <div style={{ fontSize: 9, letterSpacing: 2, padding: "2px 8px", border: `1px solid ${statusColor}`, color: statusColor, textTransform: "uppercase" }}>{point.status ?? "active"}</div>
            <button onClick={onClose} style={{ background: "none", border: "1px solid #1a3a4a", color: "#445", cursor: "pointer", width: 28, height: 28, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
          </div>
        </div>
        <div style={{ padding: "10px 24px", background: "rgba(0,212,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)", display: "flex", gap: 24 }}>
          <span style={{ fontSize: 10, color: "#00d4ff88", letterSpacing: 1 }}>LAT <span style={{ color: "#00d4ff" }}>{point.lat.toFixed(6)}</span></span>
          <span style={{ fontSize: 10, color: "#00d4ff88", letterSpacing: 1 }}>LNG <span style={{ color: "#00d4ff" }}>{point.lng.toFixed(6)}</span></span>
        </div>
        {point.description && (
          <div style={{ padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ fontSize: 9, color: "#00d4ff55", letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>// Description</div>
            <p style={{ fontSize: 13, color: "#7a9ab0", lineHeight: 1.7, margin: 0 }}>{point.description}</p>
          </div>
        )}
        {point.metadata && Object.keys(point.metadata).length > 0 && (
          <div style={{ padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ fontSize: 9, color: "#00d4ff55", letterSpacing: 2, marginBottom: 10, textTransform: "uppercase" }}>// Données système</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 20px" }}>
              {Object.entries(point.metadata).map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 9, color: "#334455", letterSpacing: 1, textTransform: "uppercase" }}>{k}</div>
                  <div style={{ fontSize: 12, color: cfg.color, marginTop: 3 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div style={{ padding: "14px 24px", display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button
            onClick={() => { onDelete(point.id); onClose(); }}
            style={{ background: "none", border: "1px solid #ff174455", color: "#ff174488", padding: "7px 16px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
            onMouseEnter={(e) => { const b = e.currentTarget; b.style.borderColor="#ff1744"; b.style.color="#ff1744"; b.style.background="rgba(255,23,68,0.1)"; }}
            onMouseLeave={(e) => { const b = e.currentTarget; b.style.borderColor="#ff174455"; b.style.color="#ff174488"; b.style.background="none"; }}
          >◈ Supprimer</button>
          <button onClick={onClose} style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}`, color: cfg.color, padding: "7px 20px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit" }}>⬡ Fermer</button>
        </div>
      </div>
    </div>
  );
}

// ─── Formulaire ajout ─────────────────────────────────────────────────────────

type MetaRow = { key: string; value: string };

function AddPointForm({ lat, lng, onConfirm, onCancel }: {
  lat: number; lng: number;
  onConfirm: (data: Omit<CtosPoint, "id">) => void;
  onCancel: () => void;
}) {
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<CtosPointCategory>("custom");
  const [description, setDescription] = useState("");
  const [metaRows, setMetaRows] = useState<MetaRow[]>([{ key: "", value: "" }]);
  const cfg = CATEGORY_CONFIG[category];

  const updateMeta = (index: number, field: "key" | "value", val: string) => {
    setMetaRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: val };
      return next;
    });
  };

  const addMetaRow = () => setMetaRows((prev) => [...prev, { key: "", value: "" }]);

  const removeMetaRow = (index: number) =>
    setMetaRows((prev) => prev.filter((_, i) => i !== index));

  const confirm = () => {
    if (!label.trim()) return;
    // Filtre les lignes avec une clé vide
    const metadata = metaRows
      .filter((r) => r.key.trim() !== "")
      .reduce<Record<string, string>>((acc, r) => {
        acc[r.key.trim()] = r.value.trim();
        return acc;
      }, {});
    onConfirm({
      lat, lng, label, category, description, status: "active",
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    });
  };

  const inputStyle: React.CSSProperties = {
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
    <div onClick={onCancel} style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)" }}>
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
          transition: "border-color 0.2s, box-shadow 0.2s",
        }}
      >
        <div style={{ fontSize: 9, color: cfg.color, letterSpacing: 3, marginBottom: 6, textTransform: "uppercase" }}>ctOS // Nouveau Point</div>
        <div style={{ fontSize: 9, color: "#1a4a6a", letterSpacing: 1, marginBottom: 16 }}>{lat.toFixed(6)}, {lng.toFixed(6)}</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

          {/* Label */}
          <input
            autoFocus
            placeholder="Nom du point..."
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && confirm()}
            style={{ ...inputStyle, fontSize: 13, padding: "9px 12px", width: "100%" }}
          />

          {/* Catégorie */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6 }}>
            {(Object.keys(CATEGORY_CONFIG) as CtosPointCategory[]).map((cat) => {
              const c = CATEGORY_CONFIG[cat]; const active = category === cat;
              return (
                <button key={cat} onClick={() => setCategory(cat)} style={{ background: active ? `${c.color}18` : "transparent", border: `1px solid ${active ? c.color : "#0d2d42"}`, color: active ? c.color : "#334455", padding: "6px 4px", fontSize: 9, letterSpacing: 1, cursor: "pointer", fontFamily: "inherit", textTransform: "uppercase", transition: "all 0.15s" }}>
                  {c.icon} {c.label}
                </button>
              );
            })}
          </div>

          {/* Description */}
          <textarea
            placeholder="Description (optionnel)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            style={{ ...inputStyle, color: "#7a9ab0", resize: "none", width: "100%", padding: "9px 12px" }}
          />

          {/* Métadonnées key/value */}
          <div>
            <div style={{ fontSize: 9, color: "#00d4ff55", letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>
              // Métadonnées
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {metaRows.map((row, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 28px", gap: 6, alignItems: "center" }}>
                  <input
                    placeholder="Clé..."
                    value={row.key}
                    onChange={(e) => updateMeta(i, "key", e.target.value)}
                    style={{ ...inputStyle, width: "100%", color: cfg.color }}
                  />
                  <input
                    placeholder="Valeur..."
                    value={row.value}
                    onChange={(e) => updateMeta(i, "value", e.target.value)}
                    style={{ ...inputStyle, width: "100%", color: "#7a9ab0" }}
                  />
                  <button
                    onClick={() => removeMetaRow(i)}
                    disabled={metaRows.length === 1}
                    style={{ background: "none", border: "1px solid #ff174433", color: metaRows.length === 1 ? "#222" : "#ff174466", cursor: metaRows.length === 1 ? "default" : "pointer", fontSize: 12, height: 28, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}
                    onMouseEnter={(e) => { if (metaRows.length > 1) e.currentTarget.style.color = "#ff1744"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = metaRows.length === 1 ? "#222" : "#ff174466"; }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addMetaRow}
              style={{ marginTop: 8, background: "none", border: "1px dashed #0d2d42", color: "#1a4a6a", padding: "5px 12px", fontSize: 9, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", width: "100%", transition: "all 0.15s" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = cfg.color; e.currentTarget.style.color = cfg.color; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#0d2d42"; e.currentTarget.style.color = "#1a4a6a"; }}
            >
              + Ajouter une ligne
            </button>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
            <button onClick={onCancel} style={{ background: "none", border: "1px solid #0d2d42", color: "#334455", padding: "7px 16px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit" }}>
              Annuler
            </button>
            <button
              onClick={confirm}
              disabled={!label.trim()}
              style={{ background: label.trim() ? `${cfg.color}18` : "transparent", border: `1px solid ${label.trim() ? cfg.color : "#0d2d42"}`, color: label.trim() ? cfg.color : "#334455", padding: "7px 20px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: label.trim() ? "pointer" : "default", fontFamily: "inherit", transition: "all 0.15s" }}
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
// React StrictMode monte → démonte → remonte en dev.
// Leaflet panique si on appelle L.map() sur un container déjà initialisé.
//
// Solution : on n'appelle JAMAIS remove() dans le cleanup du useEffect.
// À la place, on stocke la map dans une ref de module (hors React),
// indexée par un attribut data-ctos-id posé sur le div.
// Si le container revient avec le même id, on réutilise la map existante.

const _maps = new Map<string, any>();
let _idCounter = 0;

function MapComponent({ points, editMode, defaultCenter, defaultZoom, onPointClick, onMapClick }: {
  points: CtosPoint[];
  editMode: boolean;
  defaultCenter: [number, number];
  defaultZoom: number;
  onPointClick: (p: CtosPoint) => void;
  onMapClick: (lat: number, lng: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceId = useRef<string>(`ctos-${++_idCounter}`);
  const markersRef = useRef<Map<string, any>>(new Map());
  const [ready, setReady] = useState(false);

  // Toujours les versions fraîches des callbacks sans recréer la map
  const onPointClickRef = useRef(onPointClick);
  const onMapClickRef = useRef(onMapClick);
  useEffect(() => { onPointClickRef.current = onPointClick; }, [onPointClick]);
  useEffect(() => { onMapClickRef.current = onMapClick; }, [onMapClick]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const id = instanceId.current;

    // Cas StrictMode : la map existe déjà pour cet id → on la réutilise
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
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      map.on("click", (e: any) => {
        if (editMode) onMapClickRef.current(e.latlng.lat, e.latlng.lng);
      });

      _maps.set(id, map);
      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
      const mapId = id;
      const savedContainer = container;
      // Délai pour laisser StrictMode remonter le composant.
      // Si le container est toujours dans le DOM après 300ms → on garde la map.
      // Sinon le composant est vraiment démonté → on détruit.
      setTimeout(() => {
        if (!savedContainer.isConnected) {
          _maps.get(mapId)?.remove();
          _maps.delete(mapId);
          markersRef.current.clear();
        }
      }, 300);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync markers
  useEffect(() => {
    if (!ready) return;
    const map = _maps.get(instanceId.current);
    if (!map) return;

    const syncMarkers = async () => {
      const L = (await import("leaflet")).default;
      const existing = markersRef.current;
      const currentIds = new Set(points.map((p) => p.id));

      existing.forEach((marker, id) => {
        if (!currentIds.has(id)) { map.removeLayer(marker); existing.delete(id); }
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
        const icon = L.divIcon({ html: iconHtml, className: "", iconSize: [32, 32], iconAnchor: [16, 16] });
        const marker = L.marker([point.lat, point.lng], { icon })
          .addTo(map)
          .on("click", (e: any) => { e.originalEvent?.stopPropagation(); onPointClickRef.current(point); })
          .on("mouseover", function (this: any) {
            const el = this.getElement(); if (!el) return;
            const tip = document.createElement("div");
            tip.id = `ctos-tip-${point.id}`;
            tip.style.cssText = `position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:#050d14ee;border:1px solid ${cfg.color};padding:3px 10px;font-size:9px;color:${cfg.color};white-space:nowrap;letter-spacing:1px;font-family:'Share Tech Mono',monospace;box-shadow:0 0 12px ${cfg.glowColor};z-index:1000;pointer-events:none;`;
            tip.textContent = point.label;
            el.style.overflow = "visible";
            el.appendChild(tip);
          })
          .on("mouseout", function () { document.getElementById(`ctos-tip-${point.id}`)?.remove(); });
        existing.set(point.id, marker);
      });
    };

    syncMarkers();
  }, [points, ready]);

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
  defaultCenter = [41.8781, -87.6298],
  defaultZoom = 14,
  editMode = true,
  onPointAdd,
  onPointDelete,
}: CtosMapProps) {
  const [points, setPoints] = useState<CtosPoint[]>(initialPoints);
  const [selectedPoint, setSelectedPoint] = useState<CtosPoint | null>(null);
  const [pendingPos, setPendingPos] = useState<{ lat: number; lng: number } | null>(null);

  // Sync quand initialPoints change depuis le parent (ex: generatePoints)
  useEffect(() => {
    setPoints(initialPoints);
  }, [initialPoints]);

  useEffect(() => {
    const id = "ctos-global-styles";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
  }, []);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    if (selectedPoint) return;
    setPendingPos({ lat, lng });
  }, [selectedPoint]);

  const handleAddPoint = useCallback((data: Omit<CtosPoint, "id">) => {
    const newPoint: CtosPoint = { ...data, id: crypto.randomUUID() };
    setPoints((prev) => [...prev, newPoint]);
    onPointAdd?.(newPoint);
    setPendingPos(null);
  }, [onPointAdd]);

  const handleDelete = useCallback((id: string) => {
    setPoints((prev) => prev.filter((p) => p.id !== id));
    onPointDelete?.(id);
  }, [onPointDelete]);

  return (
    <>
      <div style={{ width: "100%", height: "100%", position: "relative", fontFamily: "'Share Tech Mono', monospace" }}>
        <MapComponent
          points={points}
          editMode={editMode}
          defaultCenter={defaultCenter}
          defaultZoom={defaultZoom}
          onPointClick={setSelectedPoint}
          onMapClick={handleMapClick}
        />

        {/* HUD */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 500 }}>
          <div style={{ position: "absolute", left: 0, right: 0, height: "4%", background: "linear-gradient(to bottom, transparent, rgba(0,212,255,0.04), transparent)", animation: "ctosScan 7s linear infinite" }} />
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,212,255,0.01) 3px, rgba(0,212,255,0.01) 4px)" }} />

          <div style={{ position: "absolute", top: 16, left: 16 }}>
            <div style={{ fontSize: 10, color: "#00d4ffaa", letterSpacing: 3, textTransform: "uppercase" }}>ctOS v2.0 // CTOS-NETWORK</div>
            <div style={{ fontSize: 8, color: "#00d4ff55", letterSpacing: 2, marginTop: 2 }}>SECURE UPLINK ESTABLISHED</div>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              {(["active","compromised","offline"] as const).map((s) => {
                const clr = { active:"#39ff14", compromised:"#ff6b00", offline:"#445566" }[s];
                return <span key={s} style={{ fontSize: 8, color: clr, letterSpacing: 1 }}>{s.toUpperCase()} [{points.filter(p=>(p.status??"active")===s).length}]</span>;
              })}
            </div>
          </div>

          <div style={{ position: "absolute", top: 16, right: 16, textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "#00d4ffaa", letterSpacing: 2 }}>POINTS [{points.length}]</div>
            {editMode && <div style={{ fontSize: 8, color: "#39ff1466", letterSpacing: 1, marginTop: 4, animation: "ctosBlink 2s ease infinite" }}>◈ CLIC CARTE → AJOUTER</div>}
          </div>

          <div style={{ position: "absolute", bottom: 28, left: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
            {(Object.keys(CATEGORY_CONFIG) as CtosPointCategory[]).map((cat) => {
              const c = CATEGORY_CONFIG[cat];
              const count = points.filter(p => p.category === cat).length;
              if (!count) return null;
              return (
                <div key={cat} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ fontSize: 11, color: c.color }}>{c.icon}</span>
                  <span style={{ fontSize: 8, color: `${c.color}99`, letterSpacing: 1, textTransform: "uppercase" }}>{c.label} [{count}]</span>
                </div>
              );
            })}
          </div>

          <div style={{ position: "absolute", bottom: 28, right: 16 }}>
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
              <circle cx="22" cy="22" r="18" stroke="#00d4ff22" strokeWidth="1"/>
              <circle cx="22" cy="22" r="9" stroke="#00d4ff44" strokeWidth="0.5"/>
              <line x1="22" y1="4" x2="22" y2="13" stroke="#00d4ff44" strokeWidth="1"/>
              <line x1="22" y1="31" x2="22" y2="40" stroke="#00d4ff44" strokeWidth="1"/>
              <line x1="4" y1="22" x2="13" y2="22" stroke="#00d4ff44" strokeWidth="1"/>
              <line x1="31" y1="22" x2="40" y2="22" stroke="#00d4ff44" strokeWidth="1"/>
              <circle cx="22" cy="22" r="1.5" fill="#00d4ff66"/>
            </svg>
          </div>
        </div>
      </div>

      {selectedPoint && <CtosModal point={selectedPoint} onClose={() => setSelectedPoint(null)} onDelete={handleDelete} />}
      {pendingPos && <AddPointForm lat={pendingPos.lat} lng={pendingPos.lng} onConfirm={handleAddPoint} onCancel={() => setPendingPos(null)} />}
    </>
  );
}
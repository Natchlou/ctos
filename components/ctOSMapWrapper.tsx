"use client";

import dynamic from "next/dynamic";
import type { CtosPoint, CtosZone } from "./ctOSMap";

const CtosMap = dynamic(() => import("./ctOSMap"), { ssr: false });

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

interface CtosMapWrapperProps {
  initialPoints: CtosPoint[];
  initialZones: CtosZone[];
  onPointAdd: (p: Omit<CtosPoint, "id">) => Promise<ActionResult<CtosPoint>>;
  onPointDelete: (id: string) => Promise<ActionResult<{ id: string }>>;
  onZoneAdd: (z: Omit<CtosZone, "id">) => Promise<ActionResult<CtosZone>>;
  onZoneDelete: (id: string) => Promise<ActionResult<{ id: string }>>;
  editMode?: boolean;
}

export default function CtosMapWrapper({
  initialPoints,
  initialZones,
  onPointAdd,
  onPointDelete,
  onZoneAdd,
  onZoneDelete,
  editMode = false
}: CtosMapWrapperProps) {
  return (
    <div className="w-full h-full">
      <CtosMap
        initialPoints={initialPoints}
        initialZones={initialZones}
        defaultCenter={[43.664519, 4.178753]}
        defaultZoom={14}
        editMode={editMode}
        onPointAdd={async (p) => { await onPointAdd(p); }}
        onPointDelete={async (id) => { await onPointDelete(id); }}
        onZoneAdd={async (z) => { await onZoneAdd(z); }}
        onZoneDelete={async (id) => { await onZoneDelete(id); }}
      />
    </div>
  );
}
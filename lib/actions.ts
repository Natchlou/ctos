// @/lib/actions.ts
"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db"; // ton instance Drizzle
import {
  ctosPoints,
  ctosZones,
  missions,
  rewards,
  submissions,
  dataEntries,
} from "@/lib/schema";
import type {
  DbPoint,
  DbPointInsert,
  DbZone,
  DbZoneInsert,
  DbMission,
  DbMissionInsert,
  DbReward,
  DbRewardInsert,
  DbSubmission,
  DbSubmissionInsert,
  DbDataEntry,
  DbDataEntryInsert,
} from "@/lib/schema";
import type { CtosPoint, CtosZone } from "@/components/ctOSMap";
import type { Mission, Reward, Submission, Data } from "@/lib/schema";

// ─── Helpers de mapping ───────────────────────────────────────────────────────
//   DB row  →  type front-end (CtosPoint / CtosZone)
//   CtosXxx →  DB insert

function rowToPoint(row: DbPoint): CtosPoint {
  return {
    id: row.id,
    lat: row.lat,
    lng: row.lng,
    label: row.label,
    category: row.category,
    status: row.status,
    description: row.description ?? undefined,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
  };
}

function pointToInsert(
  p: Omit<CtosPoint, "id"> & { id?: string },
): DbPointInsert {
  return {
    id: p.id ?? crypto.randomUUID(),
    lat: p.lat,
    lng: p.lng,
    label: p.label,
    category: p.category,
    status: p.status ?? "active",
    description: p.description ?? null,
    metadata: p.metadata ? JSON.stringify(p.metadata) : null,
  };
}

function rowToZone(row: DbZone): CtosZone {
  const base = {
    id: row.id,
    shape: row.shape,
    label: row.label,
    category: row.category,
    status: row.status,
    description: row.description ?? undefined,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
  } as CtosZone;

  if (row.shape === "circle") {
    return {
      ...base,
      center: [row.centerLat!, row.centerLng!],
      radiusM: row.radiusM!,
    };
  }
  if (row.shape === "rectangle") {
    return {
      ...base,
      bounds: [
        [row.swLat!, row.swLng!],
        [row.neLat!, row.neLng!],
      ],
    };
  }
  // polygon
  return {
    ...base,
    vertices: row.vertices ? JSON.parse(row.vertices) : [],
  };
}

function zoneToInsert(z: Omit<CtosZone, "id"> & { id?: string }): DbZoneInsert {
  const base: DbZoneInsert = {
    id: z.id ?? crypto.randomUUID(),
    shape: z.shape,
    label: z.label,
    category: z.category,
    status: z.status ?? "active",
    description: z.description ?? null,
    metadata: z.metadata ? JSON.stringify(z.metadata) : null,
    centerLat: null,
    centerLng: null,
    radiusM: null,
    swLat: null,
    swLng: null,
    neLat: null,
    neLng: null,
    vertices: null,
  };

  if (z.shape === "circle" && z.center && z.radius) {
    base.centerLat = z.center[0];
    base.centerLng = z.center[1];
    base.radiusM = z.radius;
  } else if (z.shape === "rectangle" && z.bounds) {
    base.swLat = z.bounds[0][0];
    base.swLng = z.bounds[0][1];
    base.neLat = z.bounds[1][0];
    base.neLng = z.bounds[1][1];
  } else if (z.shape === "polygon" && z.vertices) {
    base.vertices = JSON.stringify(z.vertices);
  }

  return base;
}

// ─── Résultat standard ────────────────────────────────────────────────────────

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

// ═════════════════════════════════════════════════════════════════════════════
//  POINTS
// ═════════════════════════════════════════════════════════════════════════════

/** Récupère tous les points */
export async function getPoints(): Promise<ActionResult<CtosPoint[]>> {
  try {
    const rows = await db
      .select()
      .from(ctosPoints)
      .orderBy(ctosPoints.createdAt);
    return { success: true, data: rows.map(rowToPoint) };
  } catch (err) {
    console.error("[getPoints]", err);
    return { success: false, error: "Impossible de charger les points." };
  }
}

/** Récupère un point par son id */
export async function getPoint(id: string): Promise<ActionResult<CtosPoint>> {
  try {
    const [row] = await db
      .select()
      .from(ctosPoints)
      .where(eq(ctosPoints.id, id));
    if (!row) return { success: false, error: `Point ${id} introuvable.` };
    return { success: true, data: rowToPoint(row) };
  } catch (err) {
    console.error("[getPoint]", err);
    return { success: false, error: "Impossible de charger le point." };
  }
}

/** Crée un nouveau point */
export async function createPoint(
  data: Omit<CtosPoint, "id">,
): Promise<ActionResult<CtosPoint>> {
  try {
    const insert = pointToInsert(data);
    await db.insert(ctosPoints).values(insert);
    return { success: true, data: rowToPoint(insert as DbPoint) };
  } catch (err) {
    console.error("[createPoint]", err);
    return { success: false, error: "Impossible de créer le point." };
  }
}

/** Met à jour un point existant (partiel) */
export async function updatePoint(
  id: string,
  data: Partial<Omit<CtosPoint, "id">>,
): Promise<ActionResult<CtosPoint>> {
  try {
    const patch: Partial<DbPointInsert> = {};
    if (data.lat !== undefined) patch.lat = data.lat;
    if (data.lng !== undefined) patch.lng = data.lng;
    if (data.label !== undefined) patch.label = data.label;
    if (data.category !== undefined) patch.category = data.category;
    if (data.status !== undefined) patch.status = data.status;
    if (data.description !== undefined)
      patch.description = data.description ?? null;
    if (data.metadata !== undefined)
      patch.metadata = data.metadata ? JSON.stringify(data.metadata) : null;
    patch.updatedAt = new Date();

    await db.update(ctosPoints).set(patch).where(eq(ctosPoints.id, id));
    return getPoint(id);
  } catch (err) {
    console.error("[updatePoint]", err);
    return { success: false, error: "Impossible de mettre à jour le point." };
  }
}

/** Supprime un point */
export async function deletePoint(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await db.delete(ctosPoints).where(eq(ctosPoints.id, id));
    return { success: true, data: { id } };
  } catch (err) {
    console.error("[deletePoint]", err);
    return { success: false, error: "Impossible de supprimer le point." };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
//  ZONES
// ═════════════════════════════════════════════════════════════════════════════

/** Récupère toutes les zones */
export async function getZones(): Promise<ActionResult<CtosZone[]>> {
  try {
    const rows = await db.select().from(ctosZones).orderBy(ctosZones.createdAt);
    return { success: true, data: rows.map(rowToZone) };
  } catch (err) {
    console.error("[getZones]", err);
    return { success: false, error: "Impossible de charger les zones." };
  }
}

/** Récupère une zone par son id */
export async function getZone(id: string): Promise<ActionResult<CtosZone>> {
  try {
    const [row] = await db.select().from(ctosZones).where(eq(ctosZones.id, id));
    if (!row) return { success: false, error: `Zone ${id} introuvable.` };
    return { success: true, data: rowToZone(row) };
  } catch (err) {
    console.error("[getZone]", err);
    return { success: false, error: "Impossible de charger la zone." };
  }
}

/** Crée une nouvelle zone */
export async function createZone(
  data: Omit<CtosZone, "id">,
): Promise<ActionResult<CtosZone>> {
  try {
    const insert = zoneToInsert(data);
    await db.insert(ctosZones).values(insert);
    return { success: true, data: rowToZone(insert as DbZone) };
  } catch (err) {
    console.error("[createZone]", err);
    return { success: false, error: "Impossible de créer la zone." };
  }
}

/** Met à jour les champs scalaires d'une zone (label, category, status, description, metadata) */
export async function updateZone(
  id: string,
  data: Pick<
    Partial<CtosZone>,
    "label" | "category" | "status" | "description" | "metadata"
  >,
): Promise<ActionResult<CtosZone>> {
  try {
    const patch: Partial<DbZoneInsert> = {};
    if (data.label !== undefined) patch.label = data.label;
    if (data.category !== undefined) patch.category = data.category;
    if (data.status !== undefined) patch.status = data.status;
    if (data.description !== undefined)
      patch.description = data.description ?? null;
    if (data.metadata !== undefined)
      patch.metadata = data.metadata ? JSON.stringify(data.metadata) : null;
    patch.updatedAt = new Date();

    await db.update(ctosZones).set(patch).where(eq(ctosZones.id, id));
    return getZone(id);
  } catch (err) {
    console.error("[updateZone]", err);
    return { success: false, error: "Impossible de mettre à jour la zone." };
  }
}

/** Supprime une zone */
export async function deleteZone(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await db.delete(ctosZones).where(eq(ctosZones.id, id));
    return { success: true, data: { id } };
  } catch (err) {
    console.error("[deleteZone]", err);
    return { success: false, error: "Impossible de supprimer la zone." };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
//  BULK / UTILITAIRES
// ═════════════════════════════════════════════════════════════════════════════

/** Charge points + zones en une seule passe (pour le chargement initial de la carte) */
export async function getMapData(): Promise<
  ActionResult<{ points: CtosPoint[]; zones: CtosZone[] }>
> {
  try {
    const [pointRows, zoneRows] = await Promise.all([
      db.select().from(ctosPoints).orderBy(ctosPoints.createdAt),
      db.select().from(ctosZones).orderBy(ctosZones.createdAt),
    ]);
    return {
      success: true,
      data: {
        points: pointRows.map(rowToPoint),
        zones: zoneRows.map(rowToZone),
      },
    };
  } catch (err) {
    console.error("[getMapData]", err);
    return {
      success: false,
      error: "Impossible de charger les données de la carte.",
    };
  }
}

/** Supprime tous les points ET toutes les zones (reset carte) */
export async function clearMapData(): Promise<
  ActionResult<{ deleted: number }>
> {
  try {
    const [p, z] = await Promise.all([
      db.delete(ctosPoints),
      db.delete(ctosZones),
    ]);
    const deleted = (p.rowsAffected ?? 0) + (z.rowsAffected ?? 0);
    return { success: true, data: { deleted } };
  } catch (err) {
    console.error("[clearMapData]", err);
    return { success: false, error: "Impossible de vider les données." };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
//  MISSIONS
// ═════════════════════════════════════════════════════════════════════════════

// ─── Helpers ─────────────────────────────────────────────────────────────────

function rowToReward(row: DbReward): Reward {
  return {
    id: row.id,
    missionId: row.missionId,
    value: row.value,
    icon: row.icon,
    label: row.label,
    order: row.order,
  };
}

function rowToSubmission(row: DbSubmission): Submission {
  return {
    id: row.id,
    missionId: row.missionId,
    value: row.value,
  };
}

async function attachRelations(row: DbMission): Promise<Mission> {
  const [rewardRows, submissionRows] = await Promise.all([
    db
      .select()
      .from(rewards)
      .where(eq(rewards.missionId, row.id))
      .orderBy(rewards.order),
    db
      .select()
      .from(submissions)
      .where(eq(submissions.missionId, row.id))
      .orderBy(submissions.createdAt),
  ]);
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    image: row.image ?? undefined,
    rewards: rewardRows.map(rowToReward),
    submissions: submissionRows.map(rowToSubmission),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

// ─── Actions ─────────────────────────────────────────────────────────────────

/** Récupère toutes les missions avec leurs rewards et submissions */
export async function getMissions(): Promise<ActionResult<Mission[]>> {
  try {
    const rows = await db.select().from(missions).orderBy(missions.createdAt);
    const data = await Promise.all(rows.map(attachRelations));
    return { success: true, data };
  } catch (err) {
    console.error("[getMissions]", err);
    return { success: false, error: "Impossible de charger les missions." };
  }
}

/** Récupère une mission par id (avec relations) */
export async function getMission(id: string): Promise<ActionResult<Mission>> {
  try {
    const [row] = await db.select().from(missions).where(eq(missions.id, id));
    if (!row) return { success: false, error: `Mission ${id} introuvable.` };
    return { success: true, data: await attachRelations(row) };
  } catch (err) {
    console.error("[getMission]", err);
    return { success: false, error: "Impossible de charger la mission." };
  }
}

/** Crée une mission (sans rewards ni submissions — à ajouter séparément) */
export async function createMission(
  data: Pick<Mission, "title" | "description" | "image">,
): Promise<ActionResult<Mission>> {
  try {
    const insert: DbMissionInsert = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description,
      image: data.image ?? null,
    };
    await db.insert(missions).values(insert);
    return getMission(insert.id);
  } catch (err) {
    console.error("[createMission]", err);
    return { success: false, error: "Impossible de créer la mission." };
  }
}

/** Met à jour les champs scalaires d'une mission */
export async function updateMission(
  id: string,
  data: Partial<Pick<Mission, "title" | "description" | "image">>,
): Promise<ActionResult<Mission>> {
  try {
    const patch: Partial<DbMissionInsert> = { updatedAt: new Date() };
    if (data.title !== undefined) patch.title = data.title;
    if (data.description !== undefined) patch.description = data.description;
    if (data.image !== undefined) patch.image = data.image ?? null;
    await db.update(missions).set(patch).where(eq(missions.id, id));
    return getMission(id);
  } catch (err) {
    console.error("[updateMission]", err);
    return { success: false, error: "Impossible de mettre à jour la mission." };
  }
}

/** Supprime une mission (rewards + submissions supprimés par CASCADE) */
export async function deleteMission(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await db.delete(missions).where(eq(missions.id, id));
    return { success: true, data: { id } };
  } catch (err) {
    console.error("[deleteMission]", err);
    return { success: false, error: "Impossible de supprimer la mission." };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
//  REWARDS
// ═════════════════════════════════════════════════════════════════════════════

/** Ajoute un reward à une mission */
export async function createReward(
  data: Omit<Reward, "id">,
): Promise<ActionResult<Reward>> {
  try {
    const insert: DbRewardInsert = {
      id: crypto.randomUUID(),
      missionId: data.missionId,
      value: data.value,
      icon: data.icon,
      label: data.label ?? null,
      order: data.order,
    };
    await db.insert(rewards).values(insert);
    return { success: true, data: rowToReward(insert as DbReward) };
  } catch (err) {
    console.error("[createReward]", err);
    return { success: false, error: "Impossible de créer le reward." };
  }
}

/** Met à jour un reward */
export async function updateReward(
  id: string,
  data: Partial<Omit<Reward, "id" | "missionId">>,
): Promise<ActionResult<Reward>> {
  try {
    const patch: Partial<DbRewardInsert> = {};
    if (data.value !== undefined) patch.value = data.value;
    if (data.icon !== undefined) patch.icon = data.icon;
    if (data.label !== undefined) patch.label = data.label;
    if (data.order !== undefined) patch.order = data.order;
    await db.update(rewards).set(patch).where(eq(rewards.id, id));
    const [row] = await db.select().from(rewards).where(eq(rewards.id, id));
    if (!row) return { success: false, error: `Reward ${id} introuvable.` };
    return { success: true, data: rowToReward(row) };
  } catch (err) {
    console.error("[updateReward]", err);
    return { success: false, error: "Impossible de mettre à jour le reward." };
  }
}

/** Supprime un reward */
export async function deleteReward(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await db.delete(rewards).where(eq(rewards.id, id));
    return { success: true, data: { id } };
  } catch (err) {
    console.error("[deleteReward]", err);
    return { success: false, error: "Impossible de supprimer le reward." };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
//  SUBMISSIONS
// ═════════════════════════════════════════════════════════════════════════════

/** Soumet une réponse à une mission */
export async function createSubmission(
  data: Omit<Submission, "id">,
): Promise<ActionResult<Submission>> {
  try {
    const [mission] = await db
      .select()
      .from(missions)
      .where(eq(missions.id, data.missionId));
    if (!mission)
      return {
        success: false,
        error: `Mission ${data.missionId} introuvable.`,
      };

    const insert: DbSubmissionInsert = {
      id: crypto.randomUUID(),
      missionId: data.missionId,
      value: data.value,
    };
    await db.insert(submissions).values(insert);
    return { success: true, data: rowToSubmission(insert as DbSubmission) };
  } catch (err) {
    console.error("[createSubmission]", err);
    return { success: false, error: "Impossible de créer la submission." };
  }
}

/** Supprime une submission */
export async function deleteSubmission(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await db.delete(submissions).where(eq(submissions.id, id));
    return { success: true, data: { id } };
  } catch (err) {
    console.error("[deleteSubmission]", err);
    return { success: false, error: "Impossible de supprimer la submission." };
  }
}

/** Récupère toutes les submissions d'une mission */
export async function getSubmissionsByMission(
  missionId: string,
): Promise<ActionResult<Submission[]>> {
  try {
    const rows = await db
      .select()
      .from(submissions)
      .where(eq(submissions.missionId, missionId))
      .orderBy(submissions.createdAt);
    return { success: true, data: rows.map(rowToSubmission) };
  } catch (err) {
    console.error("[getSubmissionsByMission]", err);
    return { success: false, error: "Impossible de charger les submissions." };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
//  DATA ENTRIES
// ═════════════════════════════════════════════════════════════════════════════

function rowToData(row: DbDataEntry): Data {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    description: row.description,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/** Récupère toutes les entrées */
export async function getDataEntries(): Promise<ActionResult<Data[]>> {
  try {
    const rows = await db
      .select()
      .from(dataEntries)
      .orderBy(dataEntries.createdAt);
    return { success: true, data: rows.map(rowToData) };
  } catch (err) {
    console.error("[getDataEntries]", err);
    return { success: false, error: "Impossible de charger les données." };
  }
}

/** Récupère les entrées filtrées par type */
export async function getDataEntriesByType(
  type: Data["type"],
): Promise<ActionResult<Data[]>> {
  try {
    const rows = await db
      .select()
      .from(dataEntries)
      .where(eq(dataEntries.type, type))
      .orderBy(dataEntries.createdAt);
    return { success: true, data: rows.map(rowToData) };
  } catch (err) {
    console.error("[getDataEntriesByType]", err);
    return { success: false, error: "Impossible de charger les données." };
  }
}

/** Crée une entrée */
export async function createDataEntry(
  data: Omit<Data, "id" | "createdAt" | "updatedAt">,
): Promise<ActionResult<Data>> {
  try {
    const insert: DbDataEntryInsert = {
      id: crypto.randomUUID(),
      title: data.title,
      type: data.type,
      description: data.description
    };
    await db.insert(dataEntries).values(insert);
    const [row] = await db
      .select()
      .from(dataEntries)
      .where(eq(dataEntries.id, insert.id));
    return { success: true, data: rowToData(row) };
  } catch (err) {
    console.error("[createDataEntry]", err);
    return { success: false, error: "Impossible de créer l'entrée." };
  }
}

/** Met à jour une entrée */
export async function updateDataEntry(
  id: string,
  data: Partial<Omit<Data, "id" | "createdAt" | "updatedAt">>,
): Promise<ActionResult<Data>> {
  try {
    const patch: Partial<DbDataEntryInsert> = { updatedAt: new Date() };
    if (data.title !== undefined) patch.title = data.title;
    if (data.type !== undefined) patch.type = data.type;
    await db.update(dataEntries).set(patch).where(eq(dataEntries.id, id));
    const [row] = await db
      .select()
      .from(dataEntries)
      .where(eq(dataEntries.id, id));
    if (!row) return { success: false, error: `Entrée ${id} introuvable.` };
    return { success: true, data: rowToData(row) };
  } catch (err) {
    console.error("[updateDataEntry]", err);
    return { success: false, error: "Impossible de mettre à jour l'entrée." };
  }
}

/** Supprime une entrée */
export async function deleteDataEntry(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await db.delete(dataEntries).where(eq(dataEntries.id, id));
    return { success: true, data: { id } };
  } catch (err) {
    console.error("[deleteDataEntry]", err);
    return { success: false, error: "Impossible de supprimer l'entrée." };
  }
}

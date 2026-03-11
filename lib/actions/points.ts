"use server";

import { db } from "@/lib/db";
import { ctosPoints } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import type { CtosPointCategory } from "@/components/ctOSMap";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

type CreatePointInput = {
  lat: number;
  lng: number;
  label: string;
  description?: string;
  category: CtosPointCategory;
  status?: "active" | "offline" | "compromised";
  metadata?: Record<string, string>;
};

type UpdatePointInput = Partial<CreatePointInput> & { id: string };

// ─────────────────────────────────────────────
// READ
// ─────────────────────────────────────────────

export async function getPoints() {
  return await db.select().from(ctosPoints);
}

export async function getPointById(id: string) {
  const point = await db
    .select()
    .from(ctosPoints)
    .where(eq(ctosPoints.id, id))
    .get();

  if (!point) throw new Error(`Point introuvable : ${id}`);

  return point;
}

// ─────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────

export async function createPoint(input: CreatePointInput) {
  const id = nanoid();

  await db.insert(ctosPoints).values({
    id,
    lat: input.lat,
    lng: input.lng,
    label: input.label,
    description: input.description ?? null,
    category: input.category,
    status: input.status ?? "active",
    metadata: input.metadata ?? null,
  });

  revalidatePath("/map");

  return getPointById(id);
}

// ─────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────

export async function updatePoint(input: UpdatePointInput) {
  const { id, ...fields } = input;

  if (Object.keys(fields).length === 0) return getPointById(id);

  await db
    .update(ctosPoints)
    .set(fields)
    .where(eq(ctosPoints.id, id));

  revalidatePath("/map");

  return getPointById(id);
}

// ─────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────

export async function deletePoint(id: string) {
  await db.delete(ctosPoints).where(eq(ctosPoints.id, id));

  revalidatePath("/map");
}
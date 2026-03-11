"use server";

import { db } from "@/lib/db";
import {
  missions,
  missionSubmissions,
  missionRewards,
} from "@/lib/schema";
import { eq, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

type CreateMissionInput = {
  title: string;
  description: string;
  submissions?: string[];
  rewards?: {
    icon: string;
    value: string;
    label?: string;
  }[];
};

type UpdateMissionInput = Partial<CreateMissionInput> & { id: string };

// ─────────────────────────────────────────────
// READ
// ─────────────────────────────────────────────

export async function getMissions() {
  return await db.query.missions.findMany({
    with: {
      submissions: true,
      rewards: {
        orderBy: asc(missionRewards.order),
      },
    },
  });
}

export async function getMissionById(id: string) {
  const mission = await db.query.missions.findFirst({
    where: eq(missions.id, id),
    with: {
      submissions: true,
      rewards: {
        orderBy: asc(missionRewards.order),
      },
    },
  });

  if (!mission) throw new Error(`Mission introuvable : ${id}`);

  return mission;
}

// ─────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────

export async function createMission(input: CreateMissionInput) {
  const id = nanoid();

  await db.insert(missions).values({
    id,
    title: input.title,
    description: input.description,
  });

  if (input.submissions?.length) {
    await db.insert(missionSubmissions).values(
      input.submissions.map((value) => ({
        id: nanoid(),
        missionId: id,
        value,
      }))
    );
  }

  if (input.rewards?.length) {
    await db.insert(missionRewards).values(
      input.rewards.map((reward, index) => ({
        id: nanoid(),
        missionId: id,
        icon: reward.icon,
        value: reward.value,
        label: reward.label ?? null,
        order: index,
      }))
    );
  }

  revalidatePath("/missions");

  return getMissionById(id);
}

// ─────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────

export async function updateMission(input: UpdateMissionInput) {
  const { id, submissions, rewards, ...fields } = input;

  // Mise à jour des champs de base si fournis
  if (Object.keys(fields).length > 0) {
    await db.update(missions).set(fields).where(eq(missions.id, id));
  }

  // Remplacement complet des submissions si fournies
  if (submissions !== undefined) {
    await db
      .delete(missionSubmissions)
      .where(eq(missionSubmissions.missionId, id));

    if (submissions.length > 0) {
      await db.insert(missionSubmissions).values(
        submissions.map((value) => ({
          id: nanoid(),
          missionId: id,
          value,
        }))
      );
    }
  }

  // Remplacement complet des rewards si fournis
  if (rewards !== undefined) {
    await db
      .delete(missionRewards)
      .where(eq(missionRewards.missionId, id));

    if (rewards.length > 0) {
      await db.insert(missionRewards).values(
        rewards.map((reward, index) => ({
          id: nanoid(),
          missionId: id,
          icon: reward.icon,
          value: reward.value,
          label: reward.label ?? null,
          order: index,
        }))
      );
    }
  }

  revalidatePath("/missions");
  revalidatePath(`/missions/${id}`);

  return getMissionById(id);
}

// ─────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────

export async function deleteMission(id: string) {
  // Les submissions et rewards sont supprimés automatiquement
  // grâce au onDelete: "cascade" défini dans le schéma
  await db.delete(missions).where(eq(missions.id, id));

  revalidatePath("/missions");
}
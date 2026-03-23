"use server";

import { eq } from "drizzle-orm";
import { user } from "@/lib/auth-schema";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers.js";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/* =========================
   GET USER
========================= */

export async function getUser(
  id: string
): Promise<ActionResult<typeof user.$inferSelect>> {
  try {
    const result = await db.query.user.findFirst({
      where: eq(user.id, id),
    });

    if (!result) {
      return { success: false, error: "Utilisateur introuvable" };
    }

    return { success: true, data: result };
  } catch (err) {
    console.error("[getUser]", err);
    return { success: false, error: "Erreur récupération utilisateur" };
  }
}

/* =========================
   POINTS
========================= */

export async function updatePoints(
  id: string,
  points: number
): Promise<ActionResult<number>> {
  try {
    await db.update(user).set({ points }).where(eq(user.id, id));

    return { success: true, data: points };
  } catch (err) {
    console.error("[updatePoints]", err);
    return { success: false, error: "Impossible de mettre à jour les points" };
  }
}

export async function addPoints(
  id: string,
  amount: number
): Promise<ActionResult<number>> {
  try {
    const current = await db.query.user.findFirst({
      where: eq(user.id, id),
    });

    if (!current) {
      return { success: false, error: "Utilisateur introuvable" };
    }

    const newPoints = (current.points ?? 0) + amount;

    await db
      .update(user)
      .set({ points: newPoints })
      .where(eq(user.id, id));

    return { success: true, data: newPoints };
  } catch (err) {
    console.error("[addPoints]", err);
    return { success: false, error: "Impossible d'ajouter les points" };
  }
}

/* =========================
   MONEY
========================= */

export async function updateMoney(
  id: string,
  money: number
): Promise<ActionResult<number>> {
  try {
    await db.update(user).set({ money }).where(eq(user.id, id));

    return { success: true, data: money };
  } catch (err) {
    console.error("[updateMoney]", err);
    return { success: false, error: "Impossible de mettre à jour l'argent" };
  }
}

export async function addMoney(
  id: string,
  amount: number
): Promise<ActionResult<number>> {
  try {
    const current = await db.query.user.findFirst({
      where: eq(user.id, id),
    });

    if (!current) {
      return { success: false, error: "Utilisateur introuvable" };
    }

    const newMoney = (current.money ?? 0) + amount;

    await db
      .update(user)
      .set({ money: newMoney })
      .where(eq(user.id, id));

    return { success: true, data: newMoney };
  } catch (err) {
    console.error("[addMoney]", err);
    return { success: false, error: "Impossible de modifier l'argent" };
  }
}

/* =========================
   MY ACCOUNT (Better Auth)
========================= */

export async function updateMyPoints(
  amount: number
): Promise<ActionResult<number>> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return { success: false, error: "Non autorisé" };
    }

    const current = await db.query.user.findFirst({
      where: eq(user.id, session.user.id),
    });

    if (!current) {
      return { success: false, error: "Utilisateur introuvable" };
    }

    const newPoints = (current.points ?? 0) + amount;

    await db
      .update(user)
      .set({ points: newPoints })
      .where(eq(user.id, session.user.id));

    return { success: true, data: newPoints };
  } catch (err) {
    console.error("[updateMyPoints]", err);
    return { success: false, error: "Erreur session" };
  }
}

export async function updateMyMoney(
  amount: number
): Promise<ActionResult<number>> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return { success: false, error: "Non autorisé" };
    }

    const current = await db.query.user.findFirst({
      where: eq(user.id, session.user.id),
    });

    if (!current) {
      return { success: false, error: "Utilisateur introuvable" };
    }

    const newMoney = (current.money ?? 0) + amount;

    await db
      .update(user)
      .set({ money: newMoney })
      .where(eq(user.id, session.user.id));

    return { success: true, data: newMoney };
  } catch (err) {
    console.error("[updateMyMoney]", err);
    return { success: false, error: "Erreur session" };
  }
}
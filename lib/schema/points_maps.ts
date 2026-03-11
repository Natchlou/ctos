import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Valeurs valides pour category et status
// "camera" | "hackable" | "objective" | "enemy" | "intel" | "custom"
// "active" | "offline" | "compromised"

export const ctosPoints = sqliteTable("ctos_point", {
  id: text("id").primaryKey(),

  // Position GPS
  lat:  real("lat").notNull(),
  lng:  real("lng").notNull(),

  // Infos affichées
  label:       text("label").notNull(),
  description: text("description"),

  // Enum stocké en text
  category: text("category", {
    enum: ["camera", "hackable", "objective", "enemy", "intel", "custom"],
  })
    .notNull()
    .default("custom"),

  status: text("status", {
    enum: ["active", "offline", "compromised"],
  })
    .notNull()
    .default("active"),

  // Métadonnées JSON (ex: { Priorité: "Critique", Gardes: "4 actifs" })
  metadata: text("metadata", { mode: "json" })
    .$type<Record<string, string>>(),

  // Timestamps
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),

  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
});

export type CtosPointInsert = typeof ctosPoints.$inferInsert;
export type CtosPointSelect = typeof ctosPoints.$inferSelect;
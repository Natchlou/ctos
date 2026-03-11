import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql, relations } from "drizzle-orm";

// Table principale des missions
export const missions = sqliteTable("mission", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
});

// Submissions (les noms affichés sous le statut)
export const missionSubmissions = sqliteTable("mission_submission", {
  id: text("id").primaryKey(),
  missionId: text("mission_id")
    .notNull()
    .references(() => missions.id, { onDelete: "cascade" }),
  value: text("value").notNull(), // ex: "Agent 47", "Completed by..."
});

// Rewards
export const missionRewards = sqliteTable("mission_reward", {
  id: text("id").primaryKey(),
  missionId: text("mission_id")
    .notNull()
    .references(() => missions.id, { onDelete: "cascade" }),
  icon: text("icon").notNull(),   // URL de l'icône
  value: text("value").notNull(), // ex: "5,000 XP", "$2,500"
  label: text("label"),           // ex: "EXPERIENCE", "CREDITS" (optionnel)
  order: integer("order").default(0).notNull(),
});

// Relations
export const missionsRelations = relations(missions, ({ many }) => ({
  submissions: many(missionSubmissions),
  rewards: many(missionRewards),
}));

export const missionSubmissionsRelations = relations(missionSubmissions, ({ one }) => ({
  mission: one(missions, {
    fields: [missionSubmissions.missionId],
    references: [missions.id],
  }),
}));

export const missionRewardsRelations = relations(missionRewards, ({ one }) => ({
  mission: one(missions, {
    fields: [missionRewards.missionId],
    references: [missions.id],
  }),
}));
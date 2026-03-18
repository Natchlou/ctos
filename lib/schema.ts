export * from '@/lib/auth-schema'
import { sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  real,
  integer,
  index,
} from "drizzle-orm/sqlite-core";

// ─── Enums (stockés comme text avec check) ────────────────────────────────────

export const POINT_CATEGORIES = [
  "camera", "hackable", "objective", "enemy", "intel", "custom",
] as const;

export const ZONE_SHAPES = ["circle", "rectangle", "polygon"] as const;

export const STATUSES = ["active", "offline", "compromised"] as const;

// ─── Table : ctos_points ──────────────────────────────────────────────────────

export const ctosPoints = sqliteTable(
  "ctos_points",
  {
    id:          text("id").primaryKey(),         // UUID
    lat:         real("lat").notNull(),
    lng:         real("lng").notNull(),
    label:       text("label").notNull(),
    category:    text("category", { enum: POINT_CATEGORIES }).notNull().default("custom"),
    status:      text("status",   { enum: STATUSES         }).notNull().default("active"),
    description: text("description"),
    // JSON sérialisé : { "Firewall": "Niveau 3", ... }
    metadata:    text("metadata"),
    createdAt:   integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt:   integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    idxCategory: index("idx_points_category").on(t.category),
    idxStatus:   index("idx_points_status").on(t.status),
  })
);

// ─── Table : ctos_zones ───────────────────────────────────────────────────────
//
// Stratégie géométrie : trois groupes de colonnes, un seul actif par ligne
// selon la valeur de `shape`.
//
//   circle    → center_lat, center_lng, radius_m
//   rectangle → sw_lat, sw_lng, ne_lat, ne_lng
//   polygon   → vertices (JSON : [[lat,lng], ...])
//
// Des contraintes CHECK garantissent la cohérence à la base.

export const ctosZones = sqliteTable(
  "ctos_zones",
  {
    id:          text("id").primaryKey(),
    shape:       text("shape", { enum: ZONE_SHAPES }).notNull(),
    label:       text("label").notNull(),
    category:    text("category", { enum: POINT_CATEGORIES }).notNull().default("custom"),
    status:      text("status",   { enum: STATUSES         }).notNull().default("active"),
    description: text("description"),

    // ── Cercle ────────────────────────────────────────────────────────────
    centerLat: real("center_lat"),
    centerLng: real("center_lng"),
    radiusM:   real("radius_m"),           // mètres

    // ── Rectangle ─────────────────────────────────────────────────────────
    swLat: real("sw_lat"),
    swLng: real("sw_lng"),
    neLat: real("ne_lat"),
    neLng: real("ne_lng"),

    // ── Polygone ──────────────────────────────────────────────────────────
    // JSON : [[lat, lng], [lat, lng], ...]
    vertices: text("vertices"),

    // ── Commun ────────────────────────────────────────────────────────────
    metadata:  text("metadata"),           // JSON : Record<string, string>
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    idxCategory: index("idx_zones_category").on(t.category),
    idxShape:    index("idx_zones_shape").on(t.shape),
    idxStatus:   index("idx_zones_status").on(t.status),
  })
);

// ─── Table : missions ─────────────────────────────────────────────────────────

export const missions = sqliteTable(
  "missions",
  {
    id:          text("id").primaryKey(),
    title:       text("title").notNull(),
    description: text("description").notNull(),
    image:       text("image"),                 // URL ou chemin
    createdAt:   integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt:   integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    idxTitle: index("idx_missions_title").on(t.title),
  })
);

// ─── Table : rewards ──────────────────────────────────────────────────────────

export const rewards = sqliteTable(
  "rewards",
  {
    id:        text("id").primaryKey(),
    missionId: text("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    value:     text("value").notNull(),
    icon:      text("icon").notNull(),
    label:     text("label"),               // null autorisé
    order:     integer("order").notNull().default(0),
  },
  (t) => ({
    idxMission: index("idx_rewards_mission").on(t.missionId),
    idxOrder:   index("idx_rewards_order").on(t.missionId, t.order),
  })
);

// ─── Table : submissions ──────────────────────────────────────────────────────

export const submissions = sqliteTable(
  "submissions",
  {
    id:        text("id").primaryKey(),
    missionId: text("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    value:     text("value").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    idxMission: index("idx_submissions_mission").on(t.missionId),
  })
);

// ─── Table : data ─────────────────────────────────────────────────────────────

export const DATA_TYPES = ["text", "audio"] as const;

export const dataEntries = sqliteTable(
  "data_entries",
  {
    id:        text("id").primaryKey(),
    title:     text("title").notNull(),
    type:      text("type", { enum: DATA_TYPES }).notNull().default("text"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    idxType: index("idx_data_type").on(t.type),
  })
);

// ─── Types inférés ────────────────────────────────────────────────────────────

export type DbPoint       = typeof ctosPoints.$inferSelect;
export type DbPointInsert = typeof ctosPoints.$inferInsert;

export type DbZone        = typeof ctosZones.$inferSelect;
export type DbZoneInsert  = typeof ctosZones.$inferInsert;

export type DbMission       = typeof missions.$inferSelect;
export type DbMissionInsert = typeof missions.$inferInsert;

export type DbReward        = typeof rewards.$inferSelect;
export type DbRewardInsert  = typeof rewards.$inferInsert;

export type DbSubmission       = typeof submissions.$inferSelect;
export type DbSubmissionInsert = typeof submissions.$inferInsert;

export type DbDataEntry       = typeof dataEntries.$inferSelect;
export type DbDataEntryInsert = typeof dataEntries.$inferInsert;
// ─── Types applicatifs ────────────────────────────────────────────────────────

type Mission = {
  id: string;
  title: string;
  description: string;
  rewards: Reward[];
  image?: string;
  submissions: Submission[];
  createdAt: Date;
  updatedAt: Date;
};

type Submission = {
  id: string;
  value: string;
  missionId: string;
};

type Reward = {
  id: string;
  value: string;
  missionId: string;
  icon: string;
  label: string | null;
  order: number;
};

type Data = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  title: string;
  type: "text" | "audio";
};

export type { Mission, Reward, Submission, Data };
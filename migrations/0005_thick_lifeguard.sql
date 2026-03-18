CREATE TABLE `ctos_points` (
	`id` text PRIMARY KEY NOT NULL,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`label` text NOT NULL,
	`category` text DEFAULT 'custom' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`description` text,
	`metadata` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_points_category` ON `ctos_points` (`category`);--> statement-breakpoint
CREATE INDEX `idx_points_status` ON `ctos_points` (`status`);--> statement-breakpoint
CREATE TABLE `ctos_zones` (
	`id` text PRIMARY KEY NOT NULL,
	`shape` text NOT NULL,
	`label` text NOT NULL,
	`category` text DEFAULT 'custom' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`description` text,
	`center_lat` real,
	`center_lng` real,
	`radius_m` real,
	`sw_lat` real,
	`sw_lng` real,
	`ne_lat` real,
	`ne_lng` real,
	`vertices` text,
	`metadata` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_zones_category` ON `ctos_zones` (`category`);--> statement-breakpoint
CREATE INDEX `idx_zones_shape` ON `ctos_zones` (`shape`);--> statement-breakpoint
CREATE INDEX `idx_zones_status` ON `ctos_zones` (`status`);--> statement-breakpoint
DROP TABLE `ctos_point`;
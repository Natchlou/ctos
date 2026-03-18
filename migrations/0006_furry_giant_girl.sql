CREATE TABLE `data_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`type` text DEFAULT 'text' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_data_type` ON `data_entries` (`type`);--> statement-breakpoint
CREATE TABLE `missions` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`image` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_missions_title` ON `missions` (`title`);--> statement-breakpoint
CREATE TABLE `rewards` (
	`id` text PRIMARY KEY NOT NULL,
	`mission_id` text NOT NULL,
	`value` text NOT NULL,
	`icon` text NOT NULL,
	`label` text,
	`order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`mission_id`) REFERENCES `missions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_rewards_mission` ON `rewards` (`mission_id`);--> statement-breakpoint
CREATE INDEX `idx_rewards_order` ON `rewards` (`mission_id`,`order`);--> statement-breakpoint
CREATE TABLE `submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`mission_id` text NOT NULL,
	`value` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`mission_id`) REFERENCES `missions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_submissions_mission` ON `submissions` (`mission_id`);--> statement-breakpoint
DROP TABLE `mission_reward`;--> statement-breakpoint
DROP TABLE `mission_submission`;--> statement-breakpoint
DROP TABLE `mission`;--> statement-breakpoint
DROP TABLE `data`;
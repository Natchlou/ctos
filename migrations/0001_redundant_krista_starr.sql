CREATE TABLE `mission_reward` (
	`id` text PRIMARY KEY NOT NULL,
	`mission_id` text NOT NULL,
	`icon` text NOT NULL,
	`value` text NOT NULL,
	`label` text,
	`order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`mission_id`) REFERENCES `mission`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `mission_submission` (
	`id` text PRIMARY KEY NOT NULL,
	`mission_id` text NOT NULL,
	`value` text NOT NULL,
	FOREIGN KEY (`mission_id`) REFERENCES `mission`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `mission` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);

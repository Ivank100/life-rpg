CREATE TABLE `attribute_base` (
	`stat` text PRIMARY KEY NOT NULL,
	`base_xp` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `completions` (
	`id` text PRIMARY KEY NOT NULL,
	`quest_id` text,
	`quest_title` text NOT NULL,
	`stat` text NOT NULL,
	`tier` text NOT NULL,
	`base_xp` integer NOT NULL,
	`multiplier` real NOT NULL,
	`xp` integer NOT NULL,
	`completed_at` integer NOT NULL,
	`local_day` text NOT NULL,
	FOREIGN KEY (`quest_id`) REFERENCES `quests`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `completions_quest_day_idx` ON `completions` (`quest_id`,`local_day`);--> statement-breakpoint
CREATE INDEX `completions_completed_at_idx` ON `completions` (`completed_at`);--> statement-breakpoint
CREATE TABLE `profile` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`main_quest` text DEFAULT '' NOT NULL,
	`time_zone` text NOT NULL,
	`created_at` integer NOT NULL,
	`setup_at` integer
);
--> statement-breakpoint
CREATE TABLE `quests` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`stat` text NOT NULL,
	`tier` text NOT NULL,
	`kind` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`archived_at` integer
);

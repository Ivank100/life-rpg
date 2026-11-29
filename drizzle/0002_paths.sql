CREATE TABLE `path_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`path_id` text NOT NULL,
	`status` text NOT NULL,
	`started_at` integer NOT NULL,
	`ended_at` integer
);
--> statement-breakpoint
CREATE INDEX `path_runs_path_idx` ON `path_runs` (`path_id`);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_completions` (
	`id` text PRIMARY KEY NOT NULL,
	`quest_id` text,
	`quest_title` text NOT NULL,
	`stat` text NOT NULL,
	`tier` text,
	`base_xp` integer NOT NULL,
	`multiplier` real NOT NULL,
	`xp` integer NOT NULL,
	`completed_at` integer NOT NULL,
	`local_day` text NOT NULL,
	`source` text DEFAULT 'quest' NOT NULL,
	`path_run_id` text,
	`path_step` integer,
	`forfeited_at` integer,
	FOREIGN KEY (`quest_id`) REFERENCES `quests`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`path_run_id`) REFERENCES `path_runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
-- Hand-fixed: drizzle-kit copied the new columns from the old table, where they don't exist yet.
-- Copy only the old columns; source/path_run_id/path_step/forfeited_at take their defaults.
INSERT INTO `__new_completions`("id", "quest_id", "quest_title", "stat", "tier", "base_xp", "multiplier", "xp", "completed_at", "local_day") SELECT "id", "quest_id", "quest_title", "stat", "tier", "base_xp", "multiplier", "xp", "completed_at", "local_day" FROM `completions`;--> statement-breakpoint
DROP TABLE `completions`;--> statement-breakpoint
ALTER TABLE `__new_completions` RENAME TO `completions`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `completions_quest_day_idx` ON `completions` (`quest_id`,`local_day`);--> statement-breakpoint
CREATE INDEX `completions_completed_at_idx` ON `completions` (`completed_at`);--> statement-breakpoint
CREATE INDEX `completions_path_run_idx` ON `completions` (`path_run_id`);
CREATE TABLE `skill_steps` (
	`id` text PRIMARY KEY NOT NULL,
	`path` text NOT NULL,
	`step` integer NOT NULL,
	`done_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `skill_steps_path_step_idx` ON `skill_steps` (`path`,`step`);
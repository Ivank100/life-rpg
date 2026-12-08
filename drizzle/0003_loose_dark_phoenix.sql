CREATE TABLE `rating_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`skill` text NOT NULL,
	`rating` integer NOT NULL,
	`logged_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `rating_logs_skill_idx` ON `rating_logs` (`skill`,`logged_at`);
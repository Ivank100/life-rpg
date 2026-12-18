CREATE TABLE `owned_items` (
	`item` text PRIMARY KEY NOT NULL,
	`price` integer NOT NULL,
	`bought_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `profile` ADD `gear` text;
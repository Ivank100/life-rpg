CREATE TABLE `fines` (
	`id` text PRIMARY KEY NOT NULL,
	`path` text NOT NULL,
	`step` integer NOT NULL,
	`coins` integer NOT NULL,
	`at` integer NOT NULL
);

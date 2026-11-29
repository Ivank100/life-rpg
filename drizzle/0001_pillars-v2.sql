-- Pillars v2 (docs/spec-pillars-and-paths.md): Bonds is renamed Social,
-- Discipline ("will") is replaced by Spirit, and Creative is new.
-- Existing quests and history move with the renames.
UPDATE `quests` SET `stat` = 'social' WHERE `stat` = 'bonds';--> statement-breakpoint
UPDATE `quests` SET `stat` = 'spirit' WHERE `stat` = 'will';--> statement-breakpoint
UPDATE `completions` SET `stat` = 'social' WHERE `stat` = 'bonds';--> statement-breakpoint
UPDATE `completions` SET `stat` = 'spirit' WHERE `stat` = 'will';--> statement-breakpoint
UPDATE `attribute_base` SET `stat` = 'social' WHERE `stat` = 'bonds';--> statement-breakpoint
UPDATE `attribute_base` SET `stat` = 'spirit' WHERE `stat` = 'will';
-- Creative needs no row: a pillar without starting XP counts as 0.

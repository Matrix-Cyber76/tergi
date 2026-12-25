CREATE TABLE `report_clarifications` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`kind` text NOT NULL,
	`what` text NOT NULL,
	`why` text NOT NULL,
	`how` text NOT NULL,
	`state` text DEFAULT 'Requested' NOT NULL,
	`case_id` text,
	`review_note` text DEFAULT '' NOT NULL,
	`created` text NOT NULL,
	`updated` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `clarifications_report` ON `report_clarifications` (`report_id`,`created`);--> statement-breakpoint
CREATE UNIQUE INDEX `one_open_clarification` ON `report_clarifications` (`report_id`,`kind`) WHERE "report_clarifications"."state" IN ('Requested','Answered');--> statement-breakpoint
CREATE TABLE `report_sections` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`owner` text NOT NULL,
	`position` integer NOT NULL,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`photo_id` text,
	`state` text DEFAULT 'Reported' NOT NULL,
	`verification` text DEFAULT 'Unverified' NOT NULL,
	`evidence` text DEFAULT '' NOT NULL,
	`deleted_at` text,
	`created` text NOT NULL,
	`updated` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `sections_report` ON `report_sections` (`report_id`,`position`);--> statement-breakpoint
ALTER TABLE `reports` ADD `report_type` text DEFAULT 'Problem' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `benefit` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `context_data` text DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `suggestion_state` text DEFAULT 'Submitted' NOT NULL;
--> statement-breakpoint
CREATE TRIGGER report_sections_moderation_insert AFTER INSERT ON report_sections BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;

--> statement-breakpoint
CREATE TRIGGER report_sections_moderation_update AFTER UPDATE ON report_sections BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;

--> statement-breakpoint
CREATE TRIGGER report_sections_moderation_delete AFTER DELETE ON report_sections BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=OLD.report_id; END;

--> statement-breakpoint
CREATE TRIGGER report_clarifications_moderation_insert AFTER INSERT ON report_clarifications BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;

--> statement-breakpoint
CREATE TRIGGER report_clarifications_moderation_update AFTER UPDATE ON report_clarifications BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;

--> statement-breakpoint
CREATE TRIGGER report_clarifications_moderation_delete AFTER DELETE ON report_clarifications BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=OLD.report_id; END;

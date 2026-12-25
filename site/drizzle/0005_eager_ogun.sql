CREATE TABLE `moderation_decisions` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`payload_hash` text NOT NULL,
	`action` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`actor` text NOT NULL,
	`role` text NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`public_explanation` text DEFAULT '' NOT NULL,
	`internal_note` text DEFAULT '' NOT NULL,
	`before_json` text NOT NULL,
	`after_json` text NOT NULL,
	`before_revision` integer NOT NULL,
	`after_revision` integer NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `moderation_audit_report` ON `moderation_decisions` (`report_id`,`created`);--> statement-breakpoint
CREATE INDEX `moderation_audit_time` ON `moderation_decisions` (`created`);--> statement-breakpoint
ALTER TABLE `reports` ADD `moderation_revision` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `moderation_lock` text;
--> statement-breakpoint
CREATE TRIGGER reports_moderation_revision AFTER UPDATE ON reports WHEN NEW.moderation_revision=OLD.moderation_revision BEGIN UPDATE reports SET moderation_revision=OLD.moderation_revision+1 WHERE id=NEW.id; END;
--> statement-breakpoint
CREATE TRIGGER report_photos_moderation_insert AFTER INSERT ON report_photos BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER report_photos_moderation_update AFTER UPDATE ON report_photos BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER report_photos_moderation_delete AFTER DELETE ON report_photos BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=OLD.report_id; END;
--> statement-breakpoint
CREATE TRIGGER report_flags_moderation_insert AFTER INSERT ON report_flags BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER report_flags_moderation_update AFTER UPDATE ON report_flags BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER report_flags_moderation_delete AFTER DELETE ON report_flags BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=OLD.report_id; END;
--> statement-breakpoint
CREATE TRIGGER confirmations_moderation_insert AFTER INSERT ON confirmations BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER confirmations_moderation_update AFTER UPDATE ON confirmations BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER confirmations_moderation_delete AFTER DELETE ON confirmations BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=OLD.report_id; END;
--> statement-breakpoint
CREATE TRIGGER cleanup_events_moderation_insert AFTER INSERT ON cleanup_events BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER cleanup_events_moderation_update AFTER UPDATE ON cleanup_events BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=NEW.report_id; END;
--> statement-breakpoint
CREATE TRIGGER cleanup_events_moderation_delete AFTER DELETE ON cleanup_events BEGIN UPDATE reports SET moderation_revision=moderation_revision+1 WHERE id=OLD.report_id; END;
--> statement-breakpoint
CREATE TRIGGER moderation_audit_immutable BEFORE UPDATE ON moderation_decisions BEGIN SELECT RAISE(ABORT,'Moderation audit records cannot be edited'); END;

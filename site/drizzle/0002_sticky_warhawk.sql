CREATE TABLE `cleanup_events` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`owner` text NOT NULL,
	`title` text NOT NULL,
	`meeting` text NOT NULL,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`starts` text NOT NULL,
	`state` text DEFAULT 'Planned' NOT NULL,
	`moderation` text DEFAULT 'Pending' NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `events_schedule` ON `cleanup_events` (`report_id`,`starts`);--> statement-breakpoint
CREATE TABLE `event_rsvps` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`owner` text NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `cleanup_events`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rsvp_once` ON `event_rsvps` (`event_id`,`owner`);--> statement-breakpoint
CREATE TABLE `search_cache` (
	`id` text PRIMARY KEY NOT NULL,
	`result` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `confirmations` ADD `impact` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `confirmations` ADD `moderation` text DEFAULT 'Published' NOT NULL;--> statement-breakpoint
ALTER TABLE `report_flags` ADD `case_key` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `report_flags` ADD `proposed` text;--> statement-breakpoint
ALTER TABLE `report_flags` ADD `evidence` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `one_pending_case` ON `report_flags` (`case_key`) WHERE "report_flags"."case_key" <> '' AND "report_flags"."state" = 'Pending';--> statement-breakpoint
ALTER TABLE `report_photos` ADD `purpose` text DEFAULT 'Report' NOT NULL;--> statement-breakpoint
ALTER TABLE `report_photos` ADD `related_id` text;--> statement-breakpoint
ALTER TABLE `report_photos` ADD `mime` text DEFAULT 'image/jpeg' NOT NULL;--> statement-breakpoint
ALTER TABLE `report_photos` ADD `has_thumb` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `subcategory` text DEFAULT 'Other' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `location_mode` text DEFAULT 'GPS' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `series_id` text;--> statement-breakpoint
ALTER TABLE `reports` ADD `expires_at` text;--> statement-breakpoint
ALTER TABLE `reports` ADD `archive_state` text DEFAULT 'Active' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `next_action` text DEFAULT '' NOT NULL;
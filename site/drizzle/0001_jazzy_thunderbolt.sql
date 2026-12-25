CREATE TABLE `challenges` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`expires` integer NOT NULL,
	`created` integer NOT NULL,
	`used` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `confirmations` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`owner` text NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `confirm_once` ON `confirmations` (`report_id`,`owner`);--> statement-breakpoint
CREATE TABLE `report_events` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`kind` text NOT NULL,
	`actor` text NOT NULL,
	`role` text NOT NULL,
	`note` text NOT NULL,
	`data` text,
	`created` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `events_report` ON `report_events` (`report_id`,`created`);--> statement-breakpoint
CREATE TABLE `report_flags` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`owner` text NOT NULL,
	`kind` text NOT NULL,
	`reason` text NOT NULL,
	`state` text DEFAULT 'Pending' NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `flags_queue` ON `report_flags` (`state`,`created`);--> statement-breakpoint
CREATE TABLE `report_follows` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`owner` text NOT NULL,
	`created` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `follow_once` ON `report_follows` (`report_id`,`owner`);--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`id` text PRIMARY KEY NOT NULL,
	`count` integer DEFAULT 0 NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `report_photos` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`created` text NOT NULL,
	`hidden` integer DEFAULT 0 NOT NULL,
	`sha` text NOT NULL,
	FOREIGN KEY (`report_id`) REFERENCES `reports`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `photos_report` ON `report_photos` (`report_id`);--> statement-breakpoint
CREATE INDEX `photos_sha` ON `report_photos` (`sha`);--> statement-breakpoint
CREATE TABLE `backup_snapshots` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`created` text NOT NULL,
	`records` integer NOT NULL,
	`photos` integer NOT NULL,
	`sha` text NOT NULL,
	`verified` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `telemetry` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `telemetry_time` ON `telemetry` (`created`);--> statement-breakpoint
ALTER TABLE `reports` ADD `moderation` text DEFAULT 'Published' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `municipality` text DEFAULT 'Unassigned' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `urgency` text DEFAULT 'Routine' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `service` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `delivery` text DEFAULT 'Not sent' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `receipt` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `verification` text DEFAULT 'Unverified' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `resolution_claim` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `updated` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `request_key` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `reports` ADD `recovery_hash` text;--> statement-breakpoint
ALTER TABLE `reports` ADD `fingerprint` text;--> statement-breakpoint
ALTER TABLE `reports` ADD `risk` text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX `reports_map` ON `reports` (`moderation`,`lat`,`lng`);--> statement-breakpoint
CREATE INDEX `reports_municipality` ON `reports` (`municipality`,`created`);--> statement-breakpoint
CREATE INDEX `reports_owner` ON `reports` (`owner`);--> statement-breakpoint
CREATE UNIQUE INDEX `report_idempotency` ON `reports` (`owner`,`request_key`) WHERE "reports"."request_key" <> '';
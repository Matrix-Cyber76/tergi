ALTER TABLE `challenges` ADD `purpose` text DEFAULT 'submission' NOT NULL;--> statement-breakpoint
ALTER TABLE `report_photos` ADD `deleted_at` text;--> statement-breakpoint
ALTER TABLE `reports` ADD `deleted_at` text;
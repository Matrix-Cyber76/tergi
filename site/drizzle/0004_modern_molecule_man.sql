ALTER TABLE `report_photos` ADD `uploaded_by` text;
--> statement-breakpoint
UPDATE report_photos SET uploaded_by=(SELECT owner FROM reports WHERE reports.id=report_photos.report_id) WHERE purpose IN ('Report','Video');
--> statement-breakpoint
UPDATE report_events SET actor='legacy-redacted';

CREATE TABLE `reports` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`category` text NOT NULL,
	`place` text NOT NULL,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`photo` text,
	`owner` text NOT NULL,
	`status` text DEFAULT 'Open' NOT NULL,
	`created` text NOT NULL
);

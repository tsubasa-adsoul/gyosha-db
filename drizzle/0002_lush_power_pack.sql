CREATE TABLE `ranking_pages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`filterType` text NOT NULL,
	`eyeCatchImage` text,
	`isActive` integer DEFAULT true NOT NULL,
	`displayOrder` integer DEFAULT 0,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ranking_pages_slug_unique` ON `ranking_pages` (`slug`);
CREATE TABLE `click_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`providerId` integer NOT NULL,
	`clickedAt` integer NOT NULL,
	`userAgent` text,
	`referer` text
);
--> statement-breakpoint
CREATE TABLE `comments_5ch` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`providerId` integer NOT NULL,
	`title` text,
	`content` text NOT NULL,
	`rating` integer,
	`sentiment` text,
	`threadTitle` text,
	`threadUrl` text,
	`postNumber` text,
	`posterName` text,
	`extractedAt` integer,
	`isVerified` integer DEFAULT false,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `providers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`source` text,
	`sourceUrl` text,
	`officialUrl` text,
	`tel` text,
	`email` text,
	`address` text,
	`businessHours` text,
	`foundedYear` text,
	`minExchangeRate` real,
	`maxExchangeRate` real,
	`transferSpeed` text,
	`limitMin` text,
	`limitMax` text,
	`score` real,
	`reviewCount` integer DEFAULT 0,
	`features` text,
	`description` text,
	`companyInfo` text,
	`tableData` text,
	`completionMethod` text,
	`buyingMethod` text,
	`noVerification` integer DEFAULT false,
	`sameDayTransfer` integer DEFAULT false,
	`businessDays` text,
	`affiliationTag` text,
	`supportedApps` text,
	`paymentMethods` text,
	`creditCardSupport` integer DEFAULT false,
	`carrierPaymentSupport` integer DEFAULT false,
	`showOfficialButton` integer DEFAULT true NOT NULL,
	`isActive` integer DEFAULT true NOT NULL,
	`isFeatured` integer DEFAULT false NOT NULL,
	`displayOrder` integer DEFAULT 0,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `providers_slug_unique` ON `providers` (`slug`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`openId` text NOT NULL,
	`name` text,
	`email` text,
	`loginMethod` text,
	`role` text DEFAULT 'user' NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	`lastSignedIn` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_openId_unique` ON `users` (`openId`);
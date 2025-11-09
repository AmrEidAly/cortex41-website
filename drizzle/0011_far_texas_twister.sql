CREATE TABLE `supported_languages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(255) NOT NULL,
	`languageCode` varchar(10) NOT NULL,
	`languageName` varchar(100) NOT NULL,
	`nativeName` varchar(100) NOT NULL,
	`isDefault` boolean NOT NULL DEFAULT false,
	`isRTL` boolean NOT NULL DEFAULT false,
	`isActive` boolean NOT NULL DEFAULT true,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `supported_languages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `translation_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(255) NOT NULL,
	`languageCode` varchar(10) NOT NULL,
	`totalKeys` int NOT NULL DEFAULT 0,
	`translatedKeys` int NOT NULL DEFAULT 0,
	`approvedKeys` int NOT NULL DEFAULT 0,
	`autoTranslatedKeys` int NOT NULL DEFAULT 0,
	`completionPercentage` int NOT NULL DEFAULT 0,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `translation_stats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `translations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(255) NOT NULL,
	`contentKey` varchar(255) NOT NULL,
	`contentType` varchar(100) NOT NULL,
	`languageCode` varchar(10) NOT NULL,
	`value` text NOT NULL,
	`originalValue` text,
	`isAutoTranslated` boolean NOT NULL DEFAULT false,
	`isApproved` boolean NOT NULL DEFAULT false,
	`approvedBy` int,
	`approvedAt` timestamp,
	`context` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `translations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `site_id_lang_idx` ON `supported_languages` (`siteId`);--> statement-breakpoint
CREATE INDEX `language_code_lang_idx` ON `supported_languages` (`languageCode`);--> statement-breakpoint
CREATE INDEX `site_lang_stats_idx` ON `translation_stats` (`siteId`,`languageCode`);--> statement-breakpoint
CREATE INDEX `site_id_idx` ON `translations` (`siteId`);--> statement-breakpoint
CREATE INDEX `content_key_idx` ON `translations` (`contentKey`);--> statement-breakpoint
CREATE INDEX `language_code_idx` ON `translations` (`languageCode`);--> statement-breakpoint
CREATE INDEX `key_language_idx` ON `translations` (`contentKey`,`languageCode`);
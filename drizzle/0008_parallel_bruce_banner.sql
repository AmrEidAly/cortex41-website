CREATE TABLE `cms_content_blocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pageId` int NOT NULL,
	`blockType` varchar(100) NOT NULL,
	`content` json NOT NULL,
	`order` int NOT NULL,
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cms_content_blocks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cms_media_assets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(255) NOT NULL,
	`fileKey` varchar(255) NOT NULL,
	`url` varchar(255) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileType` varchar(50) NOT NULL,
	`mimeType` varchar(100) NOT NULL,
	`fileSize` int,
	`width` int,
	`height` int,
	`altText` text,
	`caption` text,
	`tags` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cms_media_assets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cms_pages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`templateId` int,
	`content` json,
	`published` boolean NOT NULL DEFAULT false,
	`featured` boolean NOT NULL DEFAULT false,
	`seoTitle` varchar(255),
	`seoDescription` text,
	`seoKeywords` varchar(255),
	`ogImage` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdBy` int,
	`updatedBy` int,
	CONSTRAINT `cms_pages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cms_revisions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pageId` int NOT NULL,
	`content` json NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`revisionNumber` int NOT NULL,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cms_revisions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cms_sites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`domain` varchar(255),
	`logo` varchar(255),
	`favicon` varchar(255),
	`primaryColor` varchar(7) DEFAULT '#8b5cf6',
	`secondaryColor` varchar(7) DEFAULT '#06b6d4',
	`accentColor` varchar(7) DEFAULT '#10b981',
	`published` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cms_sites_id` PRIMARY KEY(`id`),
	CONSTRAINT `cms_sites_siteId_unique` UNIQUE(`siteId`)
);
--> statement-breakpoint
CREATE TABLE `cms_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`siteId` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100) NOT NULL,
	`thumbnail` varchar(255),
	`content` json,
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cms_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `pageId_idx` ON `cms_content_blocks` (`pageId`);--> statement-breakpoint
CREATE INDEX `siteId_idx` ON `cms_media_assets` (`siteId`);--> statement-breakpoint
CREATE INDEX `fileType_idx` ON `cms_media_assets` (`fileType`);--> statement-breakpoint
CREATE INDEX `siteId_idx` ON `cms_pages` (`siteId`);--> statement-breakpoint
CREATE INDEX `slug_idx` ON `cms_pages` (`slug`);--> statement-breakpoint
CREATE INDEX `pageId_idx` ON `cms_revisions` (`pageId`);--> statement-breakpoint
CREATE INDEX `siteId_idx` ON `cms_templates` (`siteId`);--> statement-breakpoint
CREATE INDEX `category_idx` ON `cms_templates` (`category`);
CREATE TABLE `api_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`apiProvider` varchar(100) NOT NULL,
	`apiKey` text NOT NULL,
	`apiSecret` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`lastValidated` timestamp,
	`validationStatus` enum('valid','invalid','expired','unknown') NOT NULL DEFAULT 'unknown',
	`metadata` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `api_settings_id` PRIMARY KEY(`id`)
);

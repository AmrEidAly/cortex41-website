ALTER TABLE `blog_posts` ADD `autoPostToSocial` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `blog_posts` ADD `socialPostStatus` text;--> statement-breakpoint
ALTER TABLE `contact_submissions` ADD `inquiryType` varchar(100);--> statement-breakpoint
ALTER TABLE `contact_submissions` ADD `module` varchar(100);--> statement-breakpoint
ALTER TABLE `contact_submissions` ADD `webhookSent` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_submissions` ADD `webhookResponse` text;
ALTER TABLE `users` ADD `email_verified_at` text;
--> statement-breakpoint
UPDATE `users` SET `email_verified_at` = `created_at` WHERE `email_verified_at` IS NULL;
--> statement-breakpoint
CREATE TABLE `auth_tokens` (
  `token_hash` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `type` text NOT NULL,
  `expires_at` text NOT NULL,
  `used_at` text,
  `created_at` text NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_auth_tokens_user_type` ON `auth_tokens` (`user_id`,`type`);
--> statement-breakpoint
CREATE INDEX `idx_auth_tokens_expires_at` ON `auth_tokens` (`expires_at`);
--> statement-breakpoint
CREATE TABLE `login_attempts` (
  `key` text PRIMARY KEY NOT NULL,
  `attempts` integer DEFAULT 0 NOT NULL,
  `window_started_at` text NOT NULL,
  `blocked_until` text,
  `updated_at` text NOT NULL
);

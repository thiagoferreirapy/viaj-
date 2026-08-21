ALTER TABLE `users` ADD `asaas_customer_id` text;
--> statement-breakpoint
ALTER TABLE `bookings` ADD `payment_provider` text DEFAULT 'demo' NOT NULL;
--> statement-breakpoint
ALTER TABLE `bookings` ADD `provider_payment_id` text;
--> statement-breakpoint
ALTER TABLE `bookings` ADD `invoice_url` text;
--> statement-breakpoint
ALTER TABLE `bookings` ADD `pix_payload` text;
--> statement-breakpoint
ALTER TABLE `bookings` ADD `pix_encoded_image` text;
--> statement-breakpoint
ALTER TABLE `bookings` ADD `expires_at` text;
--> statement-breakpoint
ALTER TABLE `bookings` ADD `updated_at` text NOT NULL DEFAULT '2026-08-17T00:00:00.000Z';
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_bookings_provider_payment` ON `bookings` (`provider_payment_id`);
--> statement-breakpoint
CREATE TABLE `payment_webhook_events` (
  `id` text PRIMARY KEY NOT NULL,
  `provider` text NOT NULL,
  `event` text NOT NULL,
  `payment_id` text,
  `received_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `operation_settings` (
  `id` text PRIMARY KEY NOT NULL,
  `trade_name` text NOT NULL,
  `cnpj` text NOT NULL,
  `operational_email` text NOT NULL,
  `minimum_advance_minutes` integer DEFAULT 30 NOT NULL,
  `booking_limit` integer DEFAULT 42 NOT NULL,
  `updated_at` text NOT NULL
);

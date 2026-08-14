CREATE TABLE `booking_passengers` (
	`id` text PRIMARY KEY NOT NULL,
	`booking_code` text NOT NULL,
	`name` text NOT NULL,
	`cpf` text NOT NULL,
	`birth_date` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`seat_number` integer NOT NULL,
	FOREIGN KEY (`booking_code`) REFERENCES `bookings`(`code`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_booking_passengers_booking` ON `booking_passengers` (`booking_code`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_booking_passengers_booking_seat` ON `booking_passengers` (`booking_code`,`seat_number`);--> statement-breakpoint
CREATE TABLE `bookings` (
	`code` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`trip_id` text NOT NULL,
	`payment_method` text NOT NULL,
	`payment_status` text DEFAULT 'paid' NOT NULL,
	`status` text DEFAULT 'confirmed' NOT NULL,
	`total_cents` integer NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`trip_id`) REFERENCES `trips`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `idx_bookings_user_created` ON `bookings` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_bookings_trip_id` ON `bookings` (`trip_id`);--> statement-breakpoint
CREATE INDEX `idx_bookings_status` ON `bookings` (`status`);--> statement-breakpoint
CREATE TABLE `buses` (
	`id` text PRIMARY KEY NOT NULL,
	`plate` text NOT NULL,
	`model` text NOT NULL,
	`category` text NOT NULL,
	`seats` integer NOT NULL,
	`year` integer NOT NULL,
	`status` text DEFAULT 'Ativo' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`amenities` text DEFAULT '[]' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_buses_plate_unique` ON `buses` (`plate`);--> statement-breakpoint
CREATE INDEX `idx_buses_status` ON `buses` (`status`);--> statement-breakpoint
CREATE TABLE `routes` (
	`id` text PRIMARY KEY NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`origin_terminal` text NOT NULL,
	`destination_terminal` text NOT NULL,
	`duration` text NOT NULL,
	`distance` text NOT NULL,
	`status` text DEFAULT 'Ativa' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_routes_origin_destination` ON `routes` (`origin`,`destination`);--> statement-breakpoint
CREATE INDEX `idx_routes_status` ON `routes` (`status`);--> statement-breakpoint
CREATE TABLE `saved_passengers` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`cpf` text NOT NULL,
	`birth_date` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_saved_passengers_user` ON `saved_passengers` (`user_id`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_sessions_user_id` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_sessions_expires_at` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `trip_seats` (
	`trip_id` text NOT NULL,
	`seat_number` integer NOT NULL,
	`booking_code` text,
	`status` text DEFAULT 'occupied' NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`trip_id`, `seat_number`),
	FOREIGN KEY (`trip_id`) REFERENCES `trips`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`booking_code`) REFERENCES `bookings`(`code`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_trip_seats_booking` ON `trip_seats` (`booking_code`);--> statement-breakpoint
CREATE TABLE `trips` (
	`id` text PRIMARY KEY NOT NULL,
	`route_id` text NOT NULL,
	`date` text NOT NULL,
	`departure` text NOT NULL,
	`arrival` text NOT NULL,
	`bus_id` text NOT NULL,
	`driver` text NOT NULL,
	`price_cents` integer NOT NULL,
	`status` text DEFAULT 'Confirmada' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`route_id`) REFERENCES `routes`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`bus_id`) REFERENCES `buses`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `idx_trips_date_status` ON `trips` (`date`,`status`);--> statement-breakpoint
CREATE INDEX `idx_trips_route_date` ON `trips` (`route_id`,`date`);--> statement-breakpoint
CREATE INDEX `idx_trips_bus_id` ON `trips` (`bus_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`cpf` text NOT NULL,
	`birth_date` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`password_hash` text NOT NULL,
	`password_salt` text NOT NULL,
	`role` text DEFAULT 'customer' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_cpf_unique` ON `users` (`cpf`);
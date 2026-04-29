CREATE TABLE `devices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`deviceToken` varchar(128) NOT NULL,
	`deviceName` varchar(255) NOT NULL,
	`isActive` enum('true','false') NOT NULL DEFAULT 'true',
	`lastLocationUpdate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `devices_id` PRIMARY KEY(`id`),
	CONSTRAINT `devices_deviceToken_unique` UNIQUE(`deviceToken`)
);
--> statement-breakpoint
CREATE TABLE `location_alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deviceId` int NOT NULL,
	`alertType` enum('device_online','device_offline','unusual_movement','manual_alert') NOT NULL,
	`message` text,
	`previousLatitude` decimal(10,8),
	`previousLongitude` decimal(11,8),
	`currentLatitude` decimal(10,8),
	`currentLongitude` decimal(11,8),
	`distanceKm` decimal(10,3),
	`isNotified` enum('true','false') NOT NULL DEFAULT 'false',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `location_alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `locations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deviceId` int NOT NULL,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`accuracy` decimal(8,2),
	`altitude` decimal(10,2),
	`speed` decimal(8,2),
	`bearing` decimal(6,2),
	`timestamp` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `locations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `devices_userId_idx` ON `devices` (`userId`);--> statement-breakpoint
CREATE INDEX `devices_deviceToken_idx` ON `devices` (`deviceToken`);--> statement-breakpoint
CREATE INDEX `alerts_deviceId_idx` ON `location_alerts` (`deviceId`);--> statement-breakpoint
CREATE INDEX `alerts_createdAt_idx` ON `location_alerts` (`createdAt`);--> statement-breakpoint
CREATE INDEX `locations_deviceId_idx` ON `locations` (`deviceId`);--> statement-breakpoint
CREATE INDEX `locations_timestamp_idx` ON `locations` (`timestamp`);--> statement-breakpoint
CREATE INDEX `locations_deviceId_timestamp_idx` ON `locations` (`deviceId`,`timestamp`);
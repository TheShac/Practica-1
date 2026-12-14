CREATE TABLE `sesion` (
	`sesion_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`refresh_token_hash` char(64) NOT NULL,
	`prev_refresh_hash` char(64),
	`rotated_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`last_activity_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp NOT NULL,
	`revoked_at` timestamp,
	`ip` varchar(45),
	`user_agent` varchar(255),
	CONSTRAINT `sesion_sesion_id` PRIMARY KEY(`sesion_id`),
	CONSTRAINT `uq_sesion_refresh` UNIQUE(`refresh_token_hash`)
);
--> statement-breakpoint
ALTER TABLE `sesion` ADD CONSTRAINT `fk_sesion_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_sesion_prev_refresh` ON `sesion` (`prev_refresh_hash`);--> statement-breakpoint
CREATE INDEX `idx_sesion_usuario` ON `sesion` (`usuario_id`);
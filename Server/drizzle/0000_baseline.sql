CREATE TABLE `categoria` (
	`categoria_id` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(50) NOT NULL,
	CONSTRAINT `categoria_categoria_id` PRIMARY KEY(`categoria_id`)
);
--> statement-breakpoint
CREATE TABLE `consultorias` (
	`consultoria_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`titulo` varchar(300) NOT NULL,
	`institucion_contratante` varchar(200),
	`ano_adjudicacion` year,
	`periodo_ejecucion` varchar(100),
	`objetivo` text,
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `consultorias_consultoria_id` PRIMARY KEY(`consultoria_id`)
);
--> statement-breakpoint
CREATE TABLE `investigacion` (
	`investigacion_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`titulo` varchar(300) NOT NULL,
	`fuente_financiamiento` varchar(200),
	`ano_adjudicacion` year,
	`periodo_ejecucion` varchar(100),
	`rol_proyecto` varchar(100),
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `investigacion_investigacion_id` PRIMARY KEY(`investigacion_id`)
);
--> statement-breakpoint
CREATE TABLE `cap_libro` (
	`cap_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`nombre_capitulo` varchar(300) NOT NULL,
	`nombre_libro` varchar(300),
	`editorial` varchar(200),
	`lugar` varchar(200),
	`ano` year,
	`autor_principal` varchar(200),
	`autores` text,
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`estado` varchar(100),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cap_libro_cap_id` PRIMARY KEY(`cap_id`)
);
--> statement-breakpoint
CREATE TABLE `libro` (
	`libro_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`nombre_libro` varchar(300) NOT NULL,
	`editorial` varchar(200),
	`lugar` varchar(200),
	`ano` year,
	`autor_principal` varchar(200),
	`autores` text,
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`estado` varchar(100),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `libro_libro_id` PRIMARY KEY(`libro_id`)
);
--> statement-breakpoint
CREATE TABLE `patente` (
	`patente_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`inventores` text,
	`nombre_patente` varchar(300),
	`num_registro` varchar(100),
	`fecha_solicitud` date,
	`fecha_publicacion` date,
	`estado` varchar(100),
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `patente_patente_id` PRIMARY KEY(`patente_id`)
);
--> statement-breakpoint
CREATE TABLE `notificacion` (
	`notificacion_id` int AUTO_INCREMENT NOT NULL,
	`remitente_id` int NOT NULL,
	`asunto` varchar(200) NOT NULL,
	`mensaje` text NOT NULL,
	`es_global` tinyint NOT NULL DEFAULT 0,
	`creado_en` timestamp DEFAULT (now()),
	CONSTRAINT `notificacion_notificacion_id` PRIMARY KEY(`notificacion_id`)
);
--> statement-breakpoint
CREATE TABLE `notificacion_destinatario` (
	`id` int AUTO_INCREMENT NOT NULL,
	`notificacion_id` int NOT NULL,
	`usuario_id` int NOT NULL,
	`leido` tinyint NOT NULL DEFAULT 0,
	`leido_en` timestamp,
	CONSTRAINT `notificacion_destinatario_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_nd` UNIQUE(`notificacion_id`,`usuario_id`)
);
--> statement-breakpoint
CREATE TABLE `notificacion_global_leido` (
	`id` int AUTO_INCREMENT NOT NULL,
	`notificacion_id` int NOT NULL,
	`usuario_id` int NOT NULL,
	`leido_en` timestamp DEFAULT (now()),
	CONSTRAINT `notificacion_global_leido_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_ngl` UNIQUE(`notificacion_id`,`usuario_id`)
);
--> statement-breakpoint
CREATE TABLE `reporte_academico` (
	`id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`programa_id` int NOT NULL DEFAULT 1,
	`total_wos_scopus_5_anios` int DEFAULT 0,
	`total_scielo_5_anios` int DEFAULT 0,
	`otros_articulos` int DEFAULT 0,
	`libros_area` int DEFAULT 0,
	`libros_otro` int DEFAULT 0,
	`cap_area` int DEFAULT 0,
	`cap_otro` int DEFAULT 0,
	`edicion_area` int DEFAULT 0,
	`edicion_otro` int DEFAULT 0,
	`proyectos_fondecyt` int DEFAULT 0,
	`otros_proyectos` int DEFAULT 0,
	`actualizado_en` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reporte_academico_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_usuario_programa` UNIQUE(`usuario_id`,`programa_id`)
);
--> statement-breakpoint
CREATE TABLE `reporte_promedios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`programa_id` int NOT NULL DEFAULT 1,
	`prom_wos_claustro` decimal(5,1) DEFAULT '0.0',
	`prom_wos_cuerpo` decimal(5,1) DEFAULT '0.0',
	`prom_wos_acad_claustro` decimal(5,1) DEFAULT '0.0',
	`prom_wos_acad_cuerpo` decimal(5,1) DEFAULT '0.0',
	`prom_libros_claustro` decimal(5,1) DEFAULT '0.0',
	`prom_libros_cuerpo` decimal(5,1) DEFAULT '0.0',
	`prom_fondecyt_claustro` decimal(5,1) DEFAULT '0.0',
	`prom_fondecyt_cuerpo` decimal(5,1) DEFAULT '0.0',
	`actualizado_en` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reporte_promedios_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_prom_programa` UNIQUE(`programa_id`)
);
--> statement-breakpoint
CREATE TABLE `reporte_wos_global` (
	`id` int AUTO_INCREMENT NOT NULL,
	`programa_id` int NOT NULL DEFAULT 1,
	`tipo_academico` enum('Claustro','Colaborador') NOT NULL,
	`total_wos` int DEFAULT 0,
	`actualizado_en` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reporte_wos_global_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_wos_programa_tipo` UNIQUE(`programa_id`,`tipo_academico`)
);
--> statement-breakpoint
CREATE TABLE `proyectos_intervencion` (
	`proyecto_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`titulo` varchar(300) NOT NULL,
	`fuente_financiamiento` varchar(200),
	`ano_adjudicacion` year,
	`periodo_ejecucion` varchar(100),
	`rol_proyecto` varchar(150),
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `proyectos_intervencion_proyecto_id` PRIMARY KEY(`proyecto_id`)
);
--> statement-breakpoint
CREATE TABLE `publicaciones` (
	`publicacion_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`categoria_id` int NOT NULL,
	`titulo_articulo` varchar(300) NOT NULL,
	`nombre_revista` varchar(200),
	`ISSN` varchar(50),
	`ano` year,
	`autor_principal` varchar(200),
	`autores` text,
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`estado` varchar(100),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `publicaciones_publicacion_id` PRIMARY KEY(`publicacion_id`)
);
--> statement-breakpoint
CREATE TABLE `tesis` (
	`tesis_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`titulo_tesis` varchar(300) NOT NULL,
	`nombre_programa` varchar(200),
	`institucion` varchar(200),
	`tesis_dirigida` enum('Si','No'),
	`ano` year,
	`autor` varchar(200),
	`rol_guia` enum('GUIA','CO_GUIA') NOT NULL,
	`nivel_programa` enum('MAGISTER','DOCTORADO') NOT NULL,
	`link_verificacion` text,
	`google_drive_id` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tesis_tesis_id` PRIMARY KEY(`tesis_id`)
);
--> statement-breakpoint
CREATE TABLE `grado_academico` (
	`grado_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`nombre_grado` varchar(100) NOT NULL,
	`institucion_grado` varchar(200),
	`pais_grado` varchar(100),
	`ano_grado` year,
	CONSTRAINT `grado_academico_grado_id` PRIMARY KEY(`grado_id`)
);
--> statement-breakpoint
CREATE TABLE `mail` (
	`mail_id` int AUTO_INCREMENT NOT NULL,
	`mail` varchar(150) NOT NULL,
	`usuario_id` int NOT NULL,
	CONSTRAINT `mail_mail_id` PRIMARY KEY(`mail_id`),
	CONSTRAINT `mail` UNIQUE(`mail`)
);
--> statement-breakpoint
CREATE TABLE `programa` (
	`programa_id` int AUTO_INCREMENT NOT NULL,
	`nombre` enum('MAGISTER','DOCTORADO') NOT NULL,
	CONSTRAINT `programa_programa_id` PRIMARY KEY(`programa_id`),
	CONSTRAINT `nombre` UNIQUE(`nombre`)
);
--> statement-breakpoint
CREATE TABLE `rol` (
	`rol_id` int AUTO_INCREMENT NOT NULL,
	`nombre` varchar(100) NOT NULL,
	CONSTRAINT `rol_rol_id` PRIMARY KEY(`rol_id`),
	CONSTRAINT `nombre` UNIQUE(`nombre`)
);
--> statement-breakpoint
CREATE TABLE `rol_academico` (
	`rolaca_id` int AUTO_INCREMENT NOT NULL,
	`tipo_academico` varchar(100) NOT NULL,
	CONSTRAINT `rol_academico_rolaca_id` PRIMARY KEY(`rolaca_id`),
	CONSTRAINT `tipo_academico` UNIQUE(`tipo_academico`)
);
--> statement-breakpoint
CREATE TABLE `titulacion` (
	`titulo_id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`titulo` varchar(200) NOT NULL,
	`institucion_titulacion` varchar(200),
	`pais_titulacion` varchar(100),
	`ano_titulacion` year,
	CONSTRAINT `titulacion_titulo_id` PRIMARY KEY(`titulo_id`)
);
--> statement-breakpoint
CREATE TABLE `usuario` (
	`usuario_id` int AUTO_INCREMENT NOT NULL,
	`rut` varchar(15) NOT NULL,
	`primer_nombre` varchar(100) NOT NULL,
	`segundo_nombre` varchar(100),
	`primer_apellido` varchar(100) NOT NULL,
	`segundo_apellido` varchar(100),
	`ano_ingreso` year,
	`telefono` varchar(20),
	`contrasena` varchar(255) NOT NULL,
	`lineas_investigacion` text,
	`rol_id` int NOT NULL,
	CONSTRAINT `usuario_usuario_id` PRIMARY KEY(`usuario_id`),
	CONSTRAINT `rut` UNIQUE(`rut`)
);
--> statement-breakpoint
CREATE TABLE `usuario_programa` (
	`id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`programa_id` int NOT NULL,
	`rolaca_id` int NOT NULL,
	CONSTRAINT `usuario_programa_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_usuario_programa` UNIQUE(`usuario_id`,`programa_id`)
);
--> statement-breakpoint
ALTER TABLE `consultorias` ADD CONSTRAINT `consultorias_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `investigacion` ADD CONSTRAINT `investigacion_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cap_libro` ADD CONSTRAINT `cap_libro_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `libro` ADD CONSTRAINT `libro_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `patente` ADD CONSTRAINT `patente_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notificacion` ADD CONSTRAINT `fk_notif_remitente` FOREIGN KEY (`remitente_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notificacion_destinatario` ADD CONSTRAINT `fk_nd_notif` FOREIGN KEY (`notificacion_id`) REFERENCES `notificacion`(`notificacion_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notificacion_destinatario` ADD CONSTRAINT `fk_nd_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notificacion_global_leido` ADD CONSTRAINT `fk_ngl_notif` FOREIGN KEY (`notificacion_id`) REFERENCES `notificacion`(`notificacion_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notificacion_global_leido` ADD CONSTRAINT `fk_ngl_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reporte_academico` ADD CONSTRAINT `fk_ra_programa` FOREIGN KEY (`programa_id`) REFERENCES `programa`(`programa_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reporte_academico` ADD CONSTRAINT `reporte_academico_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reporte_promedios` ADD CONSTRAINT `fk_prom_programa` FOREIGN KEY (`programa_id`) REFERENCES `programa`(`programa_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `reporte_wos_global` ADD CONSTRAINT `fk_wos_programa` FOREIGN KEY (`programa_id`) REFERENCES `programa`(`programa_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `proyectos_intervencion` ADD CONSTRAINT `proyectos_intervencion_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `publicaciones` ADD CONSTRAINT `publicaciones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `publicaciones` ADD CONSTRAINT `publicaciones_ibfk_2` FOREIGN KEY (`categoria_id`) REFERENCES `categoria`(`categoria_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tesis` ADD CONSTRAINT `tesis_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `grado_academico` ADD CONSTRAINT `grado_academico_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `mail` ADD CONSTRAINT `mail_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `titulacion` ADD CONSTRAINT `titulacion_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `usuario` ADD CONSTRAINT `usuario_ibfk_1` FOREIGN KEY (`rol_id`) REFERENCES `rol`(`rol_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `usuario_programa` ADD CONSTRAINT `fk_up_programa` FOREIGN KEY (`programa_id`) REFERENCES `programa`(`programa_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `usuario_programa` ADD CONSTRAINT `fk_up_rolaca` FOREIGN KEY (`rolaca_id`) REFERENCES `rol_academico`(`rolaca_id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `usuario_programa` ADD CONSTRAINT `fk_up_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`usuario_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `usuario_id` ON `consultorias` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `investigacion` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `cap_libro` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `libro` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `patente` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `proyectos_intervencion` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `publicaciones` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `categoria_id` ON `publicaciones` (`categoria_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `tesis` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `grado_academico` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `mail` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `usuario_id` ON `titulacion` (`usuario_id`);--> statement-breakpoint
CREATE INDEX `rol_id` ON `usuario` (`rol_id`);
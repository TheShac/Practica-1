-- Catálogos base que el sistema necesita para funcionar.
-- Ejecutar después de schema.sql. Los IDs están fijos porque el código los usa
-- (programa 1 = MAGISTER, 2 = DOCTORADO).

INSERT INTO `rol` (`rol_id`, `nombre`) VALUES (1,'Admin'),(2,'Secretaria'),(3,'Academico');
INSERT INTO `rol_academico` (`rolaca_id`, `tipo_academico`) VALUES (1,'Claustro'),(2,'Colaborador');
INSERT INTO `programa` (`programa_id`, `nombre`) VALUES (1,'MAGISTER'),(2,'DOCTORADO');
INSERT INTO `categoria` (`categoria_id`, `nombre`) VALUES
  (1,'WoS'),(2,'SCOPUS'),(3,'SCIELO'),(4,'LATINDEX'),(5,'ERIH'),(6,'Otros.');

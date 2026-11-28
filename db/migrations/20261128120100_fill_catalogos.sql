-- migrate:up

-- Tema 7 · datos de prueba · Catálogos: perfiles, carreras, almacenes, categorías y cursos
-- Generado desde src/data/seed.json con scripts/generar_seed_sql.js.

INSERT INTO perfiles (id, nombre) VALUES
  (1, 'estudiante'),
  (2, 'encargado');

INSERT INTO carreras (id, nombre) VALUES
  (1, 'Ingeniería de Sistemas'),
  (2, 'Ingeniería Industrial'),
  (3, 'Ingeniería Civil'),
  (4, 'Ingeniería Electrónica'),
  (5, 'Arquitectura'),
  (6, 'Comunicación');

INSERT INTO almacenes (id, nombre) VALUES
  (1, 'Almacén H-102'),
  (2, 'Almacén N-005'),
  (3, 'Laboratorio de Electrónica H-210');

INSERT INTO categorias (id, nombre) VALUES
  (1, 'Medición'),
  (2, 'Audiovisual'),
  (3, 'Robótica'),
  (4, 'Cómputo'),
  (5, 'Redes'),
  (6, 'Laboratorio de física');

INSERT INTO cursos (id, nombre, docente) VALUES
  (1, 'IN324 Laboratorio de Circuitos Electrónicos', 'Ing. Elena Rivas'),
  (2, 'IN401 Proyecto Integrador', 'Ing. Jorge Paredes'),
  (3, 'FI201 Laboratorio de Física 2', 'Lic. Ana Torres'),
  (4, 'CO210 Fotografía Documental', 'Lic. Marta Ríos'),
  (5, 'IN352 Redes y Comunicaciones', 'Ing. Luis Soto');

-- Las secuencias continúan después del último id cargado
SELECT setval(pg_get_serial_sequence('perfiles', 'id'), COALESCE((SELECT MAX(id) FROM perfiles), 1), (SELECT COUNT(*) > 0 FROM perfiles));
SELECT setval(pg_get_serial_sequence('carreras', 'id'), COALESCE((SELECT MAX(id) FROM carreras), 1), (SELECT COUNT(*) > 0 FROM carreras));
SELECT setval(pg_get_serial_sequence('almacenes', 'id'), COALESCE((SELECT MAX(id) FROM almacenes), 1), (SELECT COUNT(*) > 0 FROM almacenes));
SELECT setval(pg_get_serial_sequence('categorias', 'id'), COALESCE((SELECT MAX(id) FROM categorias), 1), (SELECT COUNT(*) > 0 FROM categorias));
SELECT setval(pg_get_serial_sequence('cursos', 'id'), COALESCE((SELECT MAX(id) FROM cursos), 1), (SELECT COUNT(*) > 0 FROM cursos));

-- migrate:down

TRUNCATE perfiles, carreras, almacenes, categorias, cursos RESTART IDENTITY CASCADE;

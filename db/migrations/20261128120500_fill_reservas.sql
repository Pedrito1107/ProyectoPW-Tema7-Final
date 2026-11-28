-- migrate:up

-- Tema 7 · datos de prueba · Reservas y lista de espera (HU-6)
-- Generado desde src/data/seed.json con scripts/generar_seed_sql.js.

INSERT INTO reservas (id, desde, hasta, estado, motivo, curso, creada_en, estudiante_id, equipo_id, prestamo_id) VALUES
  (1, '2026-09-16', '2026-09-18', 'cumplida', NULL, NULL, NULL, 1, 1, 126),
  (2, '2026-09-22', '2026-09-26', 'confirmada', NULL, NULL, NULL, 1, 3, NULL),
  (3, '2026-09-20', '2026-09-24', 'en_espera', NULL, NULL, NULL, 1, 2, NULL),
  (4, '2026-08-25', '2026-08-29', 'cumplida', NULL, NULL, NULL, 1, 5, 93),
  (5, '2026-09-22', '2026-09-25', 'confirmada', NULL, NULL, NULL, 4, 4, NULL),
  (6, '2026-09-24', '2026-09-26', 'confirmada', NULL, NULL, NULL, 7, 7, NULL),
  (7, '2026-09-19', '2026-09-25', 'confirmada', 'Reserva registrada antes de la lista de espera', NULL, NULL, 4, 2, NULL),
  (8, '2026-09-19', '2026-09-25', 'confirmada', 'Reserva registrada antes de la lista de espera', NULL, NULL, 8, 2, NULL),
  (9, '2026-09-19', '2026-09-25', 'confirmada', 'Reserva registrada antes de la lista de espera', NULL, NULL, 10, 2, NULL);

INSERT INTO lista_espera (id, desde, hasta, orden, estado, motivo_pausa, estudiante_id, equipo_id, reserva_id) VALUES
  (1, '2026-09-19', '2026-09-23', 1, 'asignar', NULL, 7, 2, NULL),
  (2, '2026-09-20', '2026-09-24', 2, 'asignar', NULL, 1, 2, 3),
  (3, '2026-09-20', '2026-09-24', 3, 'deuda', NULL, 2, 2, NULL),
  (4, '2026-09-21', '2026-09-25', 4, 'asignar', NULL, 8, 2, NULL),
  (5, '2026-09-18', '2026-09-21', 1, 'pausa', 'Cola en pausa: INV-TAB-0004 no se devolvió a tiempo (PRE-2026-0291) y las demás unidades están comprometidas en esas fechas.', 10, 4, NULL),
  (6, '2026-09-19', '2026-09-22', 2, 'pausa', 'Cola en pausa: INV-TAB-0004 no se devolvió a tiempo (PRE-2026-0291) y las demás unidades están comprometidas en esas fechas.', 9, 4, NULL);

-- Las secuencias continúan después del último id cargado
SELECT setval(pg_get_serial_sequence('reservas', 'id'), COALESCE((SELECT MAX(id) FROM reservas), 1), (SELECT COUNT(*) > 0 FROM reservas));
SELECT setval(pg_get_serial_sequence('lista_espera', 'id'), COALESCE((SELECT MAX(id) FROM lista_espera), 1), (SELECT COUNT(*) > 0 FROM lista_espera));

-- migrate:down

TRUNCATE reservas, lista_espera RESTART IDENTITY CASCADE;

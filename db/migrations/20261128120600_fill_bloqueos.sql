-- migrate:up

-- Tema 7 · datos de prueba · Historial de bloqueos de cuentas (HU-7)
-- Generado desde src/data/seed.json con scripts/generar_seed_sql.js.

INSERT INTO bloqueos (id, accion, motivo, detalle, fecha, estudiante_id, encargado_id) VALUES
  (1, 'bloqueo', 'Devoluciones con retraso reiteradas', 'Tres devoluciones fuera de plazo en el periodo y préstamo PRE-2026-0303 vencido.', '2026-09-13T09:40:00', 3, 5);

-- Las secuencias continúan después del último id cargado
SELECT setval(pg_get_serial_sequence('bloqueos', 'id'), COALESCE((SELECT MAX(id) FROM bloqueos), 1), (SELECT COUNT(*) > 0 FROM bloqueos));

-- migrate:down

TRUNCATE bloqueos RESTART IDENTITY CASCADE;

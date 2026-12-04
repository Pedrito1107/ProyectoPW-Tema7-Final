-- migrate:up

-- Tema 7 · datos de prueba · Equipos, fotos, accesorios, unidades e historial de estados (HU-2)
-- Generado desde src/data/seed.json con scripts/generar_seed_sql.js.

INSERT INTO equipos (id, nombre, marca, modelo, descripcion, duracion_maxima, requiere_autorizacion, admite_renovacion, penalidad_dia, borrador, categoria_id, almacen_id) VALUES
  (1, 'Osciloscopio TBS1052B', 'Tektronix', 'TBS1052B', 'Osciloscopio digital de 2 canales y 50 MHz con pantalla a color. Para las prácticas de circuitos electrónicos y el laboratorio de señales.', 7, TRUE, FALSE, 15, FALSE, 1, 1),
  (2, 'Cámara Canon EOS 90D', 'Canon', 'EOS 90D', 'Cámara réflex digital de 32.5 MP con grabación 4K, para los proyectos de fotografía y video de los cursos de Comunicación e Ingeniería Industrial. Se entrega con lente 18-135 mm montado y batería cargada.', 5, FALSE, TRUE, 20, FALSE, 2, 1),
  (3, 'Kit de robótica Arduino Mega', 'Arduino', 'Mega 2560', 'Kit con placa Arduino Mega 2560, protoboard, sensores ultrasónicos, servomotores y cables. Para los cursos de proyecto integrador y sistemas embebidos.', 7, FALSE, TRUE, 10, FALSE, 3, 1),
  (4, 'Tableta gráfica Wacom Intuos', 'Wacom', 'CTL-4100', 'Tableta gráfica con lápiz sensible a la presión, para los cursos de dibujo digital y diseño.', 5, FALSE, TRUE, 15, FALSE, 4, 1),
  (5, 'Multímetro Fluke 117', 'Fluke', '117', 'Multímetro digital de verdadero valor eficaz con detección de voltaje sin contacto.', 5, FALSE, FALSE, 10, FALSE, 1, 1),
  (6, 'Analizador de redes portátil', 'NetAlly', 'LinkRunner AT 2000', 'Verificador de cableado y certificación básica de enlaces Ethernet. Para las prácticas del curso de Redes y Comunicaciones.', 7, TRUE, FALSE, 25, FALSE, 5, 1),
  (7, 'Trípode profesional Manfrotto', 'Manfrotto', 'MT055', 'Trípode de aluminio con columna central orientable, para fotografía y video.', 5, FALSE, TRUE, 10, FALSE, 2, 1),
  (8, 'Fuente de poder regulable', 'Korad', 'KA3005P', 'Fuente de alimentación DC programable de 30 V y 5 A.', 15, FALSE, TRUE, 10, FALSE, 6, 1),
  (9, 'Brazo robótico Dobot', 'Dobot', 'Magician Lite', 'Brazo robótico educativo de 4 ejes con ventosa y pinza.', 7, TRUE, FALSE, 30, FALSE, 3, 1),
  (10, 'Kit de sensores Raspberry Pi', 'Raspberry', 'Pi 4 Model B', 'Raspberry Pi 4 con kit de sensores de temperatura, humedad y movimiento.', 15, FALSE, TRUE, 10, FALSE, 3, 1),
  (11, 'Generador de funciones', 'GW Instek', 'AFG-2225', 'Generador de funciones arbitrarias de 2 canales y 25 MHz.', 7, FALSE, TRUE, 10, FALSE, 1, 1);

INSERT INTO equipos_fotos (equipo_id, url, orden) VALUES
  (1, '/assets/img/equipos/e1.jpg', 1),
  (2, '/assets/img/equipos/e2.jpg', 1),
  (3, '/assets/img/equipos/e3.jpg', 1),
  (4, '/assets/img/equipos/e4.jpg', 1),
  (5, '/assets/img/equipos/e5.jpg', 1),
  (6, '/assets/img/equipos/e6.jpg', 1),
  (7, '/assets/img/equipos/e7.jpg', 1),
  (8, '/assets/img/equipos/e8.jpg', 1),
  (9, '/assets/img/equipos/e9.jpg', 1),
  (10, '/assets/img/equipos/e10.jpg', 1),
  (11, '/assets/img/equipos/e11.jpg', 1);

INSERT INTO accesorios (equipo_id, nombre) VALUES
  (1, '2 sondas de medición'),
  (1, 'Cable USB'),
  (1, 'Estuche rígido'),
  (2, 'Estuche rígido'),
  (2, 'Cargador'),
  (2, 'Batería de repuesto'),
  (2, 'Correa'),
  (2, 'Cable USB'),
  (3, 'Placa Mega 2560'),
  (3, 'Protoboard'),
  (3, 'Juego de sensores'),
  (3, 'Cable USB'),
  (4, 'Lápiz digital'),
  (4, 'Cable USB'),
  (4, 'Estuche'),
  (5, 'Puntas de prueba'),
  (5, 'Funda protectora'),
  (6, 'Estuche rígido'),
  (6, 'Cargador y cable de red'),
  (6, 'Batería de repuesto'),
  (7, 'Rótula'),
  (7, 'Funda'),
  (8, 'Cable de poder'),
  (8, 'Cables banana'),
  (9, 'Ventosa'),
  (9, 'Pinza'),
  (9, 'Fuente de poder'),
  (10, 'Fuente USB-C'),
  (10, 'Tarjeta microSD'),
  (10, 'Kit de sensores'),
  (11, 'Cable BNC');

INSERT INTO unidades (id, codigo, ubicacion, observaciones, estado, equipo_id) VALUES
  (1, 'INV-OSC-0042', 'Almacén H-102 · anaquel 3', 'Sondas completas', 'disponible', 1),
  (2, 'INV-OSC-0043', 'Almacén H-102 · anaquel 3', NULL, 'disponible', 1),
  (3, 'INV-OSC-0044', 'Lab. Electrónica H-210', 'Entregada con estuche', 'prestada', 1),
  (4, 'INV-OSC-0045', 'Servicio técnico externo', 'Sonda 2 con falso contacto', 'mantenimiento', 1),
  (5, 'INV-OSC-0046', 'Almacén N-005', NULL, 'disponible', 1),
  (6, 'INV-CAM-0009', 'Almacén H-102 · vitrina 1', NULL, 'disponible', 2),
  (7, 'INV-CAM-0010', 'Almacén H-102 · vitrina 1', NULL, 'disponible', 2),
  (8, 'INV-CAM-0011', 'Servicio técnico externo', 'Sensor con manchas', 'mantenimiento', 2),
  (9, 'INV-CAM-0012', 'Almacén H-102 · vitrina 1', NULL, 'prestada', 2),
  (10, 'INV-ARD-0013', 'Almacén H-102 · anaquel 5', NULL, 'disponible', 3),
  (11, 'INV-ARD-0014', 'Almacén H-102 · anaquel 5', NULL, 'disponible', 3),
  (12, 'INV-ARD-0015', 'Almacén H-102 · anaquel 5', NULL, 'disponible', 3),
  (13, 'INV-ARD-0016', 'Almacén H-102 · anaquel 5', NULL, 'disponible', 3),
  (14, 'INV-ARD-0017', 'Almacén H-102 · anaquel 6', NULL, 'disponible', 3),
  (15, 'INV-ARD-0018', 'Almacén H-102 · anaquel 6', 'Falta 1 servomotor', 'disponible', 3),
  (16, 'INV-TAB-0003', 'Almacén H-102 · anaquel 2', NULL, 'disponible', 4),
  (17, 'INV-TAB-0004', 'Almacén H-102 · anaquel 2', NULL, 'prestada', 4),
  (18, 'INV-TAB-0005', 'Almacén H-102 · anaquel 2', NULL, 'prestada', 4),
  (19, 'INV-MUL-0021', 'Almacén H-102 · cajón 4', NULL, 'prestada', 5),
  (20, 'INV-MUL-0022', 'Almacén H-102 · cajón 4', NULL, 'prestada', 5),
  (21, 'INV-MUL-0023', 'Servicio técnico externo', 'Pantalla no enciende', 'mantenimiento', 5),
  (22, 'INV-RED-0001', 'Almacén H-102 · anaquel 7', NULL, 'disponible', 6),
  (23, 'INV-RED-0002', 'Almacén H-102 · anaquel 7', NULL, 'disponible', 6),
  (24, 'INV-RED-0003', '—', 'Placa principal quemada', 'baja', 6),
  (25, 'INV-TRI-0006', 'Almacén H-102 · rack 1', NULL, 'disponible', 7),
  (26, 'INV-TRI-0007', 'Almacén H-102 · rack 1', NULL, 'prestada', 7),
  (27, 'INV-TRI-0008', 'Almacén H-102 · rack 1', NULL, 'disponible', 7),
  (28, 'INV-TRI-0009', 'Almacén H-102 · rack 1', NULL, 'disponible', 7),
  (29, 'INV-TRI-0010', 'Almacén H-102 · rack 1', NULL, 'disponible', 7),
  (30, 'INV-FUE-0001', 'Lab. de física N-005', NULL, 'disponible', 8),
  (31, 'INV-FUE-0002', 'Lab. de física N-005', NULL, 'disponible', 8),
  (32, 'INV-FUE-0003', 'Lab. de física N-005', NULL, 'disponible', 8),
  (33, 'INV-FUE-0004', 'Servicio técnico externo', 'Ventilador ruidoso', 'mantenimiento', 8),
  (34, 'INV-DOB-0001', 'Almacén H-102 · mesa 2', NULL, 'disponible', 9),
  (35, 'INV-DOB-0002', 'Almacén H-102 · mesa 2', NULL, 'disponible', 9),
  (36, 'INV-DOB-0003', 'Almacén H-102 · mesa 2', NULL, 'prestada', 9),
  (37, 'INV-RPI-0001', 'Almacén H-102 · cajón 8', NULL, 'disponible', 10),
  (38, 'INV-RPI-0002', 'Almacén H-102 · cajón 8', NULL, 'disponible', 10),
  (39, 'INV-RPI-0003', 'Almacén H-102 · cajón 8', NULL, 'disponible', 10),
  (40, 'INV-RPI-0004', 'Almacén H-102 · cajón 8', NULL, 'disponible', 10),
  (41, 'INV-RPI-0005', 'Almacén H-102 · cajón 8', NULL, 'prestada', 10);

INSERT INTO historial_estados (id, desde, hacia, motivo, fecha, unidad_id, encargado_id) VALUES
  (1, 'disponible', 'mantenimiento', 'Sonda 2 con falso contacto, enviada a servicio técnico.', '2026-09-10T10:15:00', 4, 5),
  (2, 'mantenimiento', 'baja', 'Placa principal quemada; reparación no rentable.', '2026-08-28T16:40:00', 24, 5),
  (3, 'disponible', 'mantenimiento', 'Manchas en el sensor reportadas en la devolución.', '2026-09-05T09:00:00', 8, 5);

-- Las secuencias continúan después del último id cargado
SELECT setval(pg_get_serial_sequence('equipos', 'id'), COALESCE((SELECT MAX(id) FROM equipos), 1), (SELECT COUNT(*) > 0 FROM equipos));
SELECT setval(pg_get_serial_sequence('equipos_fotos', 'id'), COALESCE((SELECT MAX(id) FROM equipos_fotos), 1), (SELECT COUNT(*) > 0 FROM equipos_fotos));
SELECT setval(pg_get_serial_sequence('accesorios', 'id'), COALESCE((SELECT MAX(id) FROM accesorios), 1), (SELECT COUNT(*) > 0 FROM accesorios));
SELECT setval(pg_get_serial_sequence('unidades', 'id'), COALESCE((SELECT MAX(id) FROM unidades), 1), (SELECT COUNT(*) > 0 FROM unidades));
SELECT setval(pg_get_serial_sequence('historial_estados', 'id'), COALESCE((SELECT MAX(id) FROM historial_estados), 1), (SELECT COUNT(*) > 0 FROM historial_estados));

-- migrate:down

TRUNCATE equipos, equipos_fotos, accesorios, unidades, historial_estados RESTART IDENTITY CASCADE;

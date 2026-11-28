-- migrate:up

-- Tema 7 · datos de prueba · Usuarios, estudiantes y encargados (HU-1). Todas las cuentas de prueba tienen la contraseña «123», guardada cifrada (scrypt).
-- Generado desde src/data/seed.json con scripts/generar_seed_sql.js.

INSERT INTO usuarios (id, correo, password, estado, perfil_id) VALUES
  (1, 'rmendoza@aloe.ulima.edu.pe', 'scrypt$d779ec306f75a10e8df8031b06db9dd7$7c8f53cf616be91869bdd177ed819ebfe7b575ba3ba305a7a0315009802b70cee09c21a7d64612ec9daa2d717e1114ade460b6be05e8ba49f6bf88385668f632', 'habilitado', 1),
  (2, 'cquispe@aloe.ulima.edu.pe', 'scrypt$eb2682201fbdfa90989fde08b135e34d$6bcdd897e2d9299f372396333bb4172daf859eec159e1a3a05939229ce78be1b8e6dfd14425f04d3ad35913a1db8de7ad9044f46b0531c450ad2c8bbe218ce78', 'con_deuda', 1),
  (3, 'bloqueado@aloe.ulima.edu.pe', 'scrypt$bb54357b8fc220dce18acdb707b9954e$86368f197d42139866a2f9b8f5532a9876bfaa7d328c0fcc989c3e30f99d281686ba1ac9f092a4ff0237040ab51dadc9e9d68be30225ab674ad3524abf16a15b', 'bloqueado', 1),
  (4, 'dsalcedo@aloe.ulima.edu.pe', 'scrypt$b6db547a2c80172b1180195965f04491$d3841d0c47b1bc16c47b81ad8e89ed773e3c2e8de3f62e5c3ece7baee87f22809450720ac93fba5baa91aa40523265bd9fa340799d04a2665731ca168f169051', 'habilitado', 1),
  (12, 'estudiante@aloe.ulima.edu.pe', 'scrypt$2b1a7d2c1bd7fe81c3e90ae7637d4ed1$a06ce0b02de8188ee5118268f8039e70afda8435bae6fea0b6e3401ee839f944bda5891fb8e3db511efcf62804fb3b77d28d124f8f8659bd12258f4e55298f51', 'habilitado', 1),
  (7, 'floayza@aloe.ulima.edu.pe', 'scrypt$d0befe6aca8fa71104529f75bde8f644$6421aca0bf875494f1187ab34b04713cac54f2375fcc50383d56357d0bf59328ad4488c6a9b2a7db9a9434eefb79d2931e8c6869ed6f189e9a86932b7e44db7f', 'habilitado', 1),
  (8, 'mchavez@aloe.ulima.edu.pe', 'scrypt$0edbb1732bfcd86f2f3ad418a4e46618$c1d815f1bd1fe088349841d12a8b218afc49ce9c0d2c4de22c4d4dfabec4f7e8f2870a02cfb47661a0e226b22a8bb081abc981e11022a6fd456e3f4463e762df', 'habilitado', 1),
  (9, 'lparedes@aloe.ulima.edu.pe', 'scrypt$bc6ec05f861cb55979ff38e45280f56c$ddb495b50861fea732d2eb7004b6bf75b519a4301c23efa43251aef2d03defed5dedb145fa2299ad6da8a50b9908908275021b03ae883b2f5d44bf7358ca986e', 'habilitado', 1),
  (10, 'srojas@aloe.ulima.edu.pe', 'scrypt$00eef5d9d8e5a7239b5cc69821850396$01b3d49e9e754d64f43305fe2c6bc34e280b9589e685f2223a16f9b089bd3dbb769562b4d5e384f4ba91ce891983eb3878e0bf0d8755ad6d59e39c69dddd97fc', 'habilitado', 1),
  (11, 'vccahuana@aloe.ulima.edu.pe', 'scrypt$05fba4151765aafa36f90b5cc1a3e1e4$ff05905127712d70480e7ba28648a0e8488d082ad2b080ca3c7c8d58ba0614ddea137aa67dea0e4f2a93e4632d13747567bb6bfa120fcd3007b3a8229fac011b', 'con_deuda', 1),
  (13, 'jtorres@aloe.ulima.edu.pe', 'scrypt$129bd26eb5cbc02eadb163ca26a9fbbf$16de9615ad1d553c817cc7759b2cc751c4f370aceec1ee50618d796d740105930b68c16934f955f20bae7879a15fca2811e9a0f337ffe29e528df4405e22d5a2', 'habilitado', 1),
  (14, 'mdelgado@aloe.ulima.edu.pe', 'scrypt$5faf8196ce07b050bb36030e64e39579$82d088bee9c14ed8f36f1294c205635312d375f30cff7864f7c4dbffb9fc60926fde5ba5a68a7980674979a241c827dbd7e9ac8ed6dd8c627fb9097480c7070d', 'habilitado', 1),
  (15, 'avillanueva@aloe.ulima.edu.pe', 'scrypt$3ae4c7e525f8266e3e93da5660236eb7$d29d2af01280a10085dcf0ee4a0cb4ce83812e193312ac971d91037544c8c3a18eeb19f8c22c7f3dcd6fd34c66fcd630416ba79854891aac8d5d6124df04a716', 'habilitado', 1),
  (16, 'dcornejo@aloe.ulima.edu.pe', 'scrypt$42f0cd11e18bfe65b5290f06ac065324$42b7993ec2b4f1371ef521e5ede7d90cd692aaaf8e05be290559af7ba90153be0695b02433d9cc1ddec86bb3e2a1791e4a7e39042795577521195e1a93d20b2c', 'con_deuda', 1),
  (17, 'gnunez@aloe.ulima.edu.pe', 'scrypt$440f24adec1bb329604dd3de7f070a7a$a9864d2c005bb8dda1d8099a382a92865921f59cce2a558040397a0bd559d8798a79e7ccf5b919e4d13985491ac7706d19c810632bda7975111777910d4f0e5f', 'habilitado', 1),
  (5, 'encargado@aloe.ulima.edu.pe', 'scrypt$a37cb77ac856384ff9ea9a0e2126f082$29c4d93f39d068e97ec13321904fe03543a95e44ff259bcd1a925bb0f8adf67de7b3513f30dd3693fd5617cdd584409abe43e276e6e097685043c635d6102c02', 'habilitado', 2),
  (6, 'jparedes@aloe.ulima.edu.pe', 'scrypt$e8b039c12a30830a5253707dcb84dccb$ec561b3ec290ef8cfe2077dfd7ffb6aa99c5c2df7ce6e86cd69b5de5f562b23fa34dd152dde8163e41023d40ef17581d188f8858e0fb5a0e6a32a6df6759fe92', 'pendiente', 2);

INSERT INTO estudiantes (id, nombres, apellidos, codigo, celular, ciclo, deuda, carrera_id, usuario_id) VALUES
  (1, 'Renzo Andrés', 'Mendoza Cárdenas', '20213456', '987654321', 6, 0, 4, 1),
  (2, 'Camila', 'Quispe Andrade', '20204512', '912345678', 8, 45, 2, 2),
  (3, 'Alejandra', 'Huamán Solís', '20219087', '934567812', 5, 60, 6, 3),
  (4, 'Diego', 'Salcedo Vera', '20207731', '956781234', 8, 0, 2, 4),
  (12, 'Ana María', 'Pérez Hernández', '20225518', '989782388', 6, 0, 1, 12),
  (7, 'Fabiana', 'Loayza Ramos', '20226654', '945612378', 5, 0, 6, 7),
  (8, 'Mateo', 'Chávez Ríos', '20198812', '923456781', 7, 0, 1, 8),
  (9, 'Lucía', 'Paredes Ynga', '20189045', '967812345', 9, 0, 4, 9),
  (10, 'Sebastián', 'Rojas Ynga', '20211203', '978123456', 7, 0, 1, 10),
  (11, 'Valeria', 'Ccahuana Pino', '20223390', '989123457', 4, 15, 5, 11),
  (13, 'Joaquín', 'Torres Lima', '20231145', '901234568', 3, 0, 3, 13),
  (14, 'Mariana', 'Delgado Ríos', '20215532', '912340987', 6, 0, 5, 14),
  (15, 'Andrés', 'Villanueva Paz', '20201178', '934009812', 8, 0, 1, 15),
  (16, 'Daniela', 'Cornejo Saavedra', '20208821', '956001234', 7, 20, 6, 16),
  (17, 'Gabriel', 'Núñez Herrera', '20261034', '987001122', 1, 0, 3, 17);

INSERT INTO encargados (id, nombres, apellidos, anexo, almacen_id, usuario_id) VALUES
  (5, 'Elena Sofía', 'Rivas Talledo', '3120', 1, 5),
  (6, 'Jorge Luis', 'Paredes Soto', '3125', 2, 6);

-- Las secuencias continúan después del último id cargado
SELECT setval(pg_get_serial_sequence('usuarios', 'id'), COALESCE((SELECT MAX(id) FROM usuarios), 1), (SELECT COUNT(*) > 0 FROM usuarios));
SELECT setval(pg_get_serial_sequence('estudiantes', 'id'), COALESCE((SELECT MAX(id) FROM estudiantes), 1), (SELECT COUNT(*) > 0 FROM estudiantes));
SELECT setval(pg_get_serial_sequence('encargados', 'id'), COALESCE((SELECT MAX(id) FROM encargados), 1), (SELECT COUNT(*) > 0 FROM encargados));

-- migrate:down

TRUNCATE usuarios, estudiantes, encargados RESTART IDENTITY CASCADE;

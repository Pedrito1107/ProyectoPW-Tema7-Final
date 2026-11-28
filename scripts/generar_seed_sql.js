// scripts/generar_seed_sql.js
// Convierte src/data/seed.json (los datos de prueba de la Entrega 1) en las
// migraciones que los cargan en la base de datos, una por tema, como los
// fill de la plantilla del curso:
//   db/migrations/20261128120100_fill_catalogos.sql … 20261128120600_fill_bloqueos.sql
// Así se cumple lo que pide el Tema 7: "en la segunda [entrega], el mismo
// conjunto se carga en la base de datos".
//
// Uso:  npm run db:seed-sql   (y luego npm run db:up)
//
// Reglas de conversión:
//  - Los id de texto del seed pasan a enteros quitando la letra: u3 -> 3,
//    e1 -> 1, n30 -> 30. Los códigos (PRE-2026-0001, INV-OSC-0042) no cambian.
//  - Cada usuario es una fila de usuarios y otra de estudiantes o encargados
//    con el mismo id.
//  - Las contraseñas se guardan cifradas (configs/password.js).
//  - Carreras, almacenes y categorías salen de src/shared/constants.js y del seed.
//  - ocupacion y devolucionesPendientes no se cargan: el calendario se calcula
//    con unidades, préstamos y reservas, y la revisión de devolución es un
//    borrador de la pantalla 5.1 que se guarda recién al registrar la devolución.
import { readFileSync, writeFileSync } from 'fs';
import { cifrarPassword } from '../configs/password.js';
import { CARRERAS, ALMACENES, CATEGORIAS } from '../src/shared/constants.js';

const seed = JSON.parse(readFileSync(new URL('../src/data/seed.json', import.meta.url), 'utf8'));
const CARPETA = new URL('../db/migrations/', import.meta.url);

// ---------- helpers ----------
const num = (id) => (id == null ? null : Number(String(id).replace(/\D/g, '')));

function lit(v) {
  if (v === null || v === undefined || v === '') return 'NULL';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return String(v);
  return "'" + String(v).replace(/'/g, "''") + "'";
}

function insert(tabla, columnas, filas) {
  if (!filas.length) return `-- ${tabla}: sin filas en el seed\n`;
  const valores = filas.map((f) => '  (' + f.map(lit).join(', ') + ')').join(',\n');
  return `INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES\n${valores};\n`;
}

const unicos = (...listas) => [...new Set(listas.flat().filter(Boolean))];
const idDe = (lista) => (valor) => lista.indexOf(valor) + 1;

// ---------- catálogos ----------
const PERFILES = ['estudiante', 'encargado'];
const carreras = unicos(CARRERAS, seed.usuarios.map((u) => u.carrera));
const almacenes = unicos(ALMACENES, seed.usuarios.map((u) => u.almacen), seed.equipos.map((e) => e.almacen));
const categorias = unicos(CATEGORIAS, seed.equipos.map((e) => e.categoria));
const perfilId = idDe(PERFILES);
const carreraId = idDe(carreras);
const almacenId = idDe(almacenes);
const categoriaId = idDe(categorias);

// "Elena Rivas" (historial y bloqueos) -> id del encargado
const encargados = seed.usuarios.filter((u) => u.rol === 'encargado');
function encargadoId(nombre) {
  if (!nombre) return null;
  const e = encargados.find((u) =>
    nombre === `${u.nombres.split(' ')[0]} ${u.apellidos.split(' ')[0]}` ||
    nombre === `${u.nombres} ${u.apellidos}`
  );
  return e ? num(e.id) : null;
}

// ---------- préstamos y solicitudes ----------
const solicitudes = seed.solicitudes.map((s, i) => ({ ...s, _id: i + 1 }));
const prestamos = seed.prestamos.map((p, i) => ({ ...p, _id: i + 1 }));
const prestamoIdPorCodigo = Object.fromEntries(prestamos.map((p) => [p.codigo, p._id]));
// Un préstamo viene de una solicitud con el mismo código que ya fue entregada
const solicitudIdDe = (codigo) =>
  solicitudes.find((s) => s.codigo === codigo && ['entregada', 'devuelta'].includes(s.estado))?._id ?? null;
const equipo = Object.fromEntries(seed.equipos.map((e) => [e.id, e]));

// ---------- SQL ----------
const partes = [
  '-- migrate:up',
  '',
  '-- Datos de prueba del Tema 7, generados desde src/data/seed.json con',
  '-- scripts/generar_seed_sql.js (no editar a mano: volver a generarlo).',
  '-- Todas las cuentas tienen la contraseña «123» (guardada cifrada).',
  '',
  insert('perfiles', ['id', 'nombre'], PERFILES.map((p, i) => [i + 1, p])),
  insert('carreras', ['id', 'nombre'], carreras.map((c, i) => [i + 1, c])),
  insert('almacenes', ['id', 'nombre'], almacenes.map((a, i) => [i + 1, a])),
  insert('categorias', ['id', 'nombre'], categorias.map((c, i) => [i + 1, c])),
  insert('cursos', ['id', 'nombre', 'docente'], seed.cursos.map((c) => [num(c.id), c.nombre, c.docente])),

  insert('usuarios', ['id', 'correo', 'password', 'estado', 'perfil_id'],
    seed.usuarios.map((u) => [num(u.id), u.correo.trim().toLowerCase(), cifrarPassword(u.password), u.estado, perfilId(u.rol)])),
  insert('estudiantes', ['id', 'nombres', 'apellidos', 'codigo', 'celular', 'ciclo', 'deuda', 'carrera_id', 'usuario_id'],
    seed.usuarios.filter((u) => u.rol === 'estudiante').map((u) =>
      [num(u.id), u.nombres, u.apellidos, u.codigo, u.celular, u.ciclo, Number(u.deuda) || 0, carreraId(u.carrera), num(u.id)])),
  insert('encargados', ['id', 'nombres', 'apellidos', 'anexo', 'almacen_id', 'usuario_id'],
    encargados.map((u) => [num(u.id), u.nombres, u.apellidos, u.anexo, almacenId(u.almacen), num(u.id)])),

  insert('equipos', ['id', 'nombre', 'marca', 'modelo', 'descripcion', 'duracion_maxima', 'requiere_autorizacion',
    'admite_renovacion', 'penalidad_dia', 'borrador', 'categoria_id', 'almacen_id'],
    seed.equipos.map((e) => [num(e.id), e.nombre, e.marca, e.modelo, e.descripcion, e.condiciones.duracionMaxima,
      !!e.condiciones.requiereAutorizacion, !!e.condiciones.admiteRenovacion, Number(e.condiciones.penalidadDia) || 0,
      !!e.borrador, categoriaId(e.categoria), almacenId(e.almacen)])),
  insert('equipos_fotos', ['equipo_id', 'url', 'orden'],
    seed.equipos.flatMap((e) => (e.fotos || []).map((url, i) => [num(e.id), url, i + 1]))),
  insert('accesorios', ['equipo_id', 'nombre'],
    seed.equipos.flatMap((e) => (e.accesorios || []).map((a) => [num(e.id), a]))),
  insert('unidades', ['id', 'codigo', 'ubicacion', 'observaciones', 'estado', 'equipo_id'],
    seed.unidades.map((n) => [num(n.id), n.codigo, n.ubicacion, n.observaciones, n.estado, num(n.equipoId)])),
  insert('historial_estados', ['id', 'desde', 'hacia', 'motivo', 'fecha', 'unidad_id', 'encargado_id'],
    seed.historialEstados.map((h) => [num(h.id), h.desde, h.hacia, h.motivo, h.fecha, num(h.unidadId), encargadoId(h.usuario)])),

  insert('solicitudes', ['id', 'codigo', 'fecha_inicio', 'fecha_fin', 'curso', 'motivo', 'estado', 'motivo_rechazo',
    'fecha_solicitud', 'estudiante_id', 'equipo_id', 'unidad_id'],
    solicitudes.map((s) => [s._id, s.codigo, s.fechaInicio, s.fechaFin, s.curso, s.motivo, s.estado, s.motivoRechazo,
      s.fechaSolicitud, num(s.estudianteId), num(s.equipoId), num(s.unidadId)])),
  insert('prestamos', ['id', 'codigo', 'curso', 'docente', 'fecha_entrega', 'fecha_vence', 'fecha_devolucion', 'estado',
    'retraso_dias', 'penalidad', 'penalidad_pagada', 'solicitud_id', 'unidad_id', 'estudiante_id'],
    prestamos.map((p) => [p._id, p.codigo, p.curso, p.docente, p.entrega, p.vence, p.devolucion, p.estado,
      Number(p.retrasoDias) || 0, Number(p.penalidad) || 0, !!p.penalidadPagada, solicitudIdDe(p.codigo),
      num(p.unidadId), num(p.usuarioId)])),
  insert('prestamos_accesorios', ['prestamo_id', 'accesorio', 'entregado'],
    prestamos.flatMap((p) => (equipo[p.equipoId]?.accesorios || []).map((a) =>
      [p._id, a, !(p.accesoriosNoEntregados || []).includes(a)]))),

  insert('reservas', ['id', 'desde', 'hasta', 'estado', 'motivo', 'curso', 'creada_en', 'estudiante_id', 'equipo_id', 'prestamo_id'],
    seed.reservas.map((r) => [num(r.id), r.desde, r.hasta, r.estado, r.motivo, r.curso, r.creadaEn ?? null,
      num(r.usuarioId), num(r.equipoId), r.prestamo ? prestamoIdPorCodigo[r.prestamo] ?? null : null])),
  insert('lista_espera', ['id', 'desde', 'hasta', 'orden', 'estado', 'motivo_pausa', 'estudiante_id', 'equipo_id', 'reserva_id'],
    seed.listaEspera.map((w) => [num(w.id), w.desde, w.hasta, w.orden, w.estado, w.motivoPausa,
      num(w.usuarioId), num(w.equipoId), num(w.reservaId)])),

  insert('bloqueos', ['id', 'accion', 'motivo', 'detalle', 'fecha', 'estudiante_id', 'encargado_id'],
    seed.bloqueos.map((b) => [num(b.id), b.accion, b.motivo, b.detalle, b.fecha, num(b.usuarioId), encargadoId(b.encargado)]))
];

// ---------- Un fill por tema, como en la plantilla del profesor ----------
const inserts = partes.slice(6);
const GRUPOS = [
  ['20261128120100_fill_catalogos', 'Catálogos: perfiles, carreras, almacenes, categorías y cursos', ['perfiles', 'carreras', 'almacenes', 'categorias', 'cursos']],
  ['20261128120200_fill_usuarios', 'Usuarios, estudiantes y encargados (HU-1). Todas las cuentas de prueba tienen la contraseña «123», guardada cifrada (scrypt).', ['usuarios', 'estudiantes', 'encargados']],
  ['20261128120300_fill_inventario', 'Equipos, fotos, accesorios, unidades e historial de estados (HU-2)', ['equipos', 'equipos_fotos', 'accesorios', 'unidades', 'historial_estados']],
  ['20261128120400_fill_prestamos', 'Solicitudes, préstamos y accesorios entregados (HU-3 / HU-4 / HU-5)', ['solicitudes', 'prestamos', 'prestamos_accesorios']],
  ['20261128120500_fill_reservas', 'Reservas y lista de espera (HU-6)', ['reservas', 'lista_espera']],
  ['20261128120600_fill_bloqueos', 'Historial de bloqueos de cuentas (HU-7)', ['bloqueos']]
];
const TABLAS = GRUPOS.flatMap((g) => g[2]);

for (const [archivo, titulo, tablas] of GRUPOS) {
  const sql = [
    '-- migrate:up',
    '',
    '-- Tema 7 · datos de prueba · ' + titulo,
    '-- Generado desde src/data/seed.json con scripts/generar_seed_sql.js.',
    '',
    ...tablas.map((t) => inserts[TABLAS.indexOf(t)]),
    // Las secuencias SERIAL continúan después del último id cargado
    '-- Las secuencias continúan después del último id cargado',
    ...tablas.map((t) => `SELECT setval(pg_get_serial_sequence('${t}', 'id'), COALESCE((SELECT MAX(id) FROM ${t}), 1), (SELECT COUNT(*) > 0 FROM ${t}));`),
    '',
    '-- migrate:down',
    '',
    `TRUNCATE ${tablas.join(', ')} RESTART IDENTITY CASCADE;`,
    ''
  ].join('\n');
  writeFileSync(new URL(archivo + '.sql', CARPETA), sql);
  console.log('Generado', archivo + '.sql', '·', tablas.join(', '));
}

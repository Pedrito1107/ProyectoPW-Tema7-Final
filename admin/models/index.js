// admin/models/index.js
// Modelos de Sequelize (uno por tabla) y sus relaciones, como en la plantilla
// del curso. Las tablas se crean con las migraciones de db/migrations
// (npm run db:up); Sequelize no las crea ni las modifica (no se usa sync).
import Perfil from './perfil.js';
import Carrera from './carrera.js';
import Almacen from './almacen.js';
import Categoria from './categoria.js';
import Curso from './curso.js';
import Usuario from './usuario.js';
import Estudiante from './estudiante.js';
import Encargado from './encargado.js';
import Equipo from './equipo.js';
import EquipoFoto from './equipo_foto.js';
import Accesorio from './accesorio.js';
import Unidad from './unidad.js';
import HistorialEstado from './historial_estado.js';
import Solicitud from './solicitud.js';
import Prestamo from './prestamo.js';
import PrestamoAccesorio from './prestamo_accesorio.js';
import Reserva from './reserva.js';
import ListaEspera from './lista_espera.js';
import Bloqueo from './bloqueo.js';

// ---------- usuarios (HU-1) ----------
// perfiles -> usuarios (1:N)
Perfil.hasMany(Usuario, { foreignKey: 'perfil_id', as: 'usuarios' });
Usuario.belongsTo(Perfil, { foreignKey: 'perfil_id', as: 'perfil' });
// carreras -> estudiantes (1:N)
Carrera.hasMany(Estudiante, { foreignKey: 'carrera_id', as: 'estudiantes' });
Estudiante.belongsTo(Carrera, { foreignKey: 'carrera_id', as: 'carrera' });
// usuarios -> estudiantes (1:1)
Usuario.hasOne(Estudiante, { foreignKey: 'usuario_id', as: 'estudiante' });
Estudiante.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });
// almacenes -> encargados (1:N)
Almacen.hasMany(Encargado, { foreignKey: 'almacen_id', as: 'encargados' });
Encargado.belongsTo(Almacen, { foreignKey: 'almacen_id', as: 'almacen' });
// usuarios -> encargados (1:1)
Usuario.hasOne(Encargado, { foreignKey: 'usuario_id', as: 'encargado' });
Encargado.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// ---------- equipos (HU-2) ----------
// categorias -> equipos (1:N)
Categoria.hasMany(Equipo, { foreignKey: 'categoria_id', as: 'equipos' });
Equipo.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });
// almacenes -> equipos (1:N)
Almacen.hasMany(Equipo, { foreignKey: 'almacen_id', as: 'equipos' });
Equipo.belongsTo(Almacen, { foreignKey: 'almacen_id', as: 'almacen' });
// equipos -> equipos_fotos (1:N)
Equipo.hasMany(EquipoFoto, { foreignKey: 'equipo_id', as: 'fotos' });
EquipoFoto.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
// equipos -> accesorios (1:N)
Equipo.hasMany(Accesorio, { foreignKey: 'equipo_id', as: 'accesorios' });
Accesorio.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
// equipos -> unidades (1:N)
Equipo.hasMany(Unidad, { foreignKey: 'equipo_id', as: 'unidades' });
Unidad.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
// unidades -> historial_estados (1:N)
Unidad.hasMany(HistorialEstado, { foreignKey: 'unidad_id', as: 'historial' });
HistorialEstado.belongsTo(Unidad, { foreignKey: 'unidad_id', as: 'unidad' });
// encargados -> historial_estados (1:N)
Encargado.hasMany(HistorialEstado, { foreignKey: 'encargado_id', as: 'historial' });
HistorialEstado.belongsTo(Encargado, { foreignKey: 'encargado_id', as: 'encargado' });

// ---------- solicitudes (HU-3 / HU-4) ----------
// estudiantes -> solicitudes (1:N)
Estudiante.hasMany(Solicitud, { foreignKey: 'estudiante_id', as: 'solicitudes' });
Solicitud.belongsTo(Estudiante, { foreignKey: 'estudiante_id', as: 'estudiante' });
// equipos -> solicitudes (1:N)
Equipo.hasMany(Solicitud, { foreignKey: 'equipo_id', as: 'solicitudes' });
Solicitud.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
// unidades -> solicitudes (1:N)
Unidad.hasMany(Solicitud, { foreignKey: 'unidad_id', as: 'solicitudes' });
Solicitud.belongsTo(Unidad, { foreignKey: 'unidad_id', as: 'unidad' });

// ---------- prestamos (HU-4 / HU-5) ----------
// solicitudes -> prestamos (1:1)
Solicitud.hasOne(Prestamo, { foreignKey: 'solicitud_id', as: 'prestamo' });
Prestamo.belongsTo(Solicitud, { foreignKey: 'solicitud_id', as: 'solicitud' });
// unidades -> prestamos (1:N)
Unidad.hasMany(Prestamo, { foreignKey: 'unidad_id', as: 'prestamos' });
Prestamo.belongsTo(Unidad, { foreignKey: 'unidad_id', as: 'unidad' });
// estudiantes -> prestamos (1:N)
Estudiante.hasMany(Prestamo, { foreignKey: 'estudiante_id', as: 'prestamos' });
Prestamo.belongsTo(Estudiante, { foreignKey: 'estudiante_id', as: 'estudiante' });
// encargados -> prestamos (1:N)
Encargado.hasMany(Prestamo, { foreignKey: 'encargado_id', as: 'prestamos' });
Prestamo.belongsTo(Encargado, { foreignKey: 'encargado_id', as: 'encargado' });
// prestamos -> prestamos_accesorios (1:N)
Prestamo.hasMany(PrestamoAccesorio, { foreignKey: 'prestamo_id', as: 'accesorios' });
PrestamoAccesorio.belongsTo(Prestamo, { foreignKey: 'prestamo_id', as: 'prestamo' });

// ---------- reservas (HU-6) ----------
// estudiantes -> reservas (1:N)
Estudiante.hasMany(Reserva, { foreignKey: 'estudiante_id', as: 'reservas' });
Reserva.belongsTo(Estudiante, { foreignKey: 'estudiante_id', as: 'estudiante' });
// equipos -> reservas (1:N)
Equipo.hasMany(Reserva, { foreignKey: 'equipo_id', as: 'reservas' });
Reserva.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
// solicitudes -> reservas (1:N)
Solicitud.hasMany(Reserva, { foreignKey: 'solicitud_id', as: 'reservas' });
Reserva.belongsTo(Solicitud, { foreignKey: 'solicitud_id', as: 'solicitud' });
// prestamos -> reservas (1:N)
Prestamo.hasMany(Reserva, { foreignKey: 'prestamo_id', as: 'reservas' });
Reserva.belongsTo(Prestamo, { foreignKey: 'prestamo_id', as: 'prestamo' });
// estudiantes -> lista_espera (1:N)
Estudiante.hasMany(ListaEspera, { foreignKey: 'estudiante_id', as: 'lista_espera' });
ListaEspera.belongsTo(Estudiante, { foreignKey: 'estudiante_id', as: 'estudiante' });
// equipos -> lista_espera (1:N)
Equipo.hasMany(ListaEspera, { foreignKey: 'equipo_id', as: 'lista_espera' });
ListaEspera.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
// reservas -> lista_espera (1:N)
Reserva.hasMany(ListaEspera, { foreignKey: 'reserva_id', as: 'lista_espera' });
ListaEspera.belongsTo(Reserva, { foreignKey: 'reserva_id', as: 'reserva' });

// ---------- bloqueos (HU-7) ----------
// estudiantes -> bloqueos (1:N)
Estudiante.hasMany(Bloqueo, { foreignKey: 'estudiante_id', as: 'bloqueos' });
Bloqueo.belongsTo(Estudiante, { foreignKey: 'estudiante_id', as: 'estudiante' });
// encargados -> bloqueos (1:N)
Encargado.hasMany(Bloqueo, { foreignKey: 'encargado_id', as: 'bloqueos' });
Bloqueo.belongsTo(Encargado, { foreignKey: 'encargado_id', as: 'encargado' });

export {
  Perfil,
  Carrera,
  Almacen,
  Categoria,
  Curso,
  Usuario,
  Estudiante,
  Encargado,
  Equipo,
  EquipoFoto,
  Accesorio,
  Unidad,
  HistorialEstado,
  Solicitud,
  Prestamo,
  PrestamoAccesorio,
  Reserva,
  ListaEspera,
  Bloqueo
};

// admin/apis/inventario_apis.js
// HU-2 · Inventario: equipos, unidades, estados y condiciones.
import * as servicio from '../services/inventario_services.js';
import { api } from '../../configs/helpers.js';

const borrador = (req) => req.query.borrador === 'true' || req.body?.borrador === true;

// GET /api/v1/equipos
export const listarEquipos = api(() => servicio.listarEquipos());

// GET /api/v1/equipos/:id · con unidades e historial
export const obtenerEquipo = api((req) => servicio.obtenerEquipo(req.params.id));

// GET /api/v1/equipos/:id/ficha · ficha pública (visitante y estudiante)
export const fichaPublica = api((req) => servicio.fichaPublica(req.params.id));

// POST /api/v1/equipos  { ...equipo, borrador }
export const crearEquipo = api(
  (req) => servicio.crearEquipo(req.body || {}, { borrador: borrador(req), almacen: req.session.user.almacen }),
  { status: 201, message: 'Equipo guardado.' }
);

// PUT /api/v1/equipos/:id  { ...equipo, borrador }
export const actualizarEquipo = api(
  (req) => servicio.actualizarEquipo(req.params.id, req.body || {}, { borrador: borrador(req) }),
  { message: 'Equipo actualizado.' }
);

// DELETE /api/v1/equipos/:id
export const eliminarEquipo = api((req) => servicio.eliminarEquipo(req.params.id), { message: 'Equipo eliminado.' });

// PUT /api/v1/equipos/:id/condiciones
export const actualizarCondiciones = api(
  (req) => servicio.actualizarCondiciones(req.params.id, req.body || {}),
  { message: 'Condiciones actualizadas.' }
);

// GET /api/v1/unidades
export const listarUnidades = api(() => servicio.listarUnidades());

// GET /api/v1/unidades/codigo/:codigo · búsqueda por código de inventario
export const buscarUnidad = api((req) => servicio.buscarUnidadPorCodigo(req.params.codigo));

// POST /api/v1/equipos/:id/unidades
export const crearUnidad = api(
  (req) => servicio.crearUnidad(req.params.id, req.body || {}),
  { status: 201, message: 'Unidad registrada.' }
);

// PUT /api/v1/unidades/:id
export const actualizarUnidad = api(
  (req) => servicio.actualizarUnidad(req.params.id, req.body || {}),
  { message: 'Unidad actualizada.' }
);

// PUT /api/v1/unidades/:id/estado  { hacia, motivo }
export const cambiarEstadoUnidad = api(
  (req) => servicio.cambiarEstadoUnidad(req.params.id, req.body || {}, req.session.user.id),
  { message: 'Estado actualizado.' }
);

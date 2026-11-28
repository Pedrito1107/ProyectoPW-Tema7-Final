// admin/apis/metricas_apis.js
// HU-7 · Métricas (tablero, ranking, exportación) y gestión de usuarios.
import * as metricas from '../services/metricas_services.js';
import * as usuarios from '../services/usuarios_services.js';
import { api } from '../../configs/helpers.js';

const rango = (req) => ({ desde: req.query.desde, hasta: req.query.hasta });

// GET /api/v1/metricas/tablero?desde=2026-08-01&hasta=2026-09-14
export const tablero = api((req) => metricas.tablero(rango(req)));

// GET /api/v1/metricas/ranking?desde&hasta&categoria
export const ranking = api((req) => metricas.ranking({ ...rango(req), categoria: req.query.categoria || '' }));

// GET /api/v1/metricas/exportacion?desde&hasta · { nombre, contenido (CSV) }
export const exportar = api((req) => metricas.exportarTablero(rango(req)));

// GET /api/v1/estudiantes?carrera&estado&q&page&pageSize
export const listarEstudiantes = api((req) => usuarios.listarEstudiantes(req.query));

// GET /api/v1/estudiantes/:id · ficha con historial y bloqueos
export const obtenerEstudiante = api((req) => usuarios.obtenerEstudiante(req.params.id));

// POST /api/v1/estudiantes/:id/bloqueo  { motivo, detalle }
export const bloquear = api(
  (req) => usuarios.bloquearCuenta(req.params.id, req.body || {}, req.session.user.id),
  { message: 'Cuenta bloqueada.' }
);

// POST /api/v1/estudiantes/:id/desbloqueo  { motivo, detalle }
export const desbloquear = api(
  (req) => usuarios.desbloquearCuenta(req.params.id, req.body || {}, req.session.user.id),
  { message: 'Cuenta desbloqueada.' }
);

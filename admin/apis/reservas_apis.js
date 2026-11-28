// admin/apis/reservas_apis.js
// HU-6 · Reserva anticipada y lista de espera.
import * as servicio from '../services/reservas_services.js';
import { api } from '../../configs/helpers.js';

// GET /api/v1/reservas/equipos · equipos que se pueden reservar
export const equipos = api(() => servicio.equiposReservables());

// GET /api/v1/reservas/calendario?equipo=e1&anio=2026&mes=9
export const calendario = api((req) => servicio.calendario(req.query.equipo, req.query.anio, req.query.mes));

// POST /api/v1/reservas/validacion  { equipoId, desde, hasta } · sin guardar
export const validar = api((req) => servicio.validar(req.body || {}, req.session.user.id));

// POST /api/v1/reservas  { equipoId, desde, hasta, motivo, curso }
export const crear = api(
  (req) => servicio.crear(req.session.user.id, req.body || {}),
  { status: 201, message: 'Reserva registrada.' }
);

// GET /api/v1/mis-reservas?estado=confirmada
export const misReservas = api((req) => servicio.misReservas(req.session.user.id, req.query.estado || ''));

// POST /api/v1/mis-reservas/:id/cancelacion
export const cancelar = api((req) => servicio.cancelar(req.params.id, req.session.user.id), { message: 'Reserva cancelada.' });

// POST /api/v1/mis-reservas/:id/conversion · la convierte en solicitud
export const convertir = api(
  (req) => servicio.convertirEnSolicitud(req.params.id, req.session.user.id),
  { status: 201, message: 'Solicitud creada.' }
);

// GET /api/v1/reservas · reservas del almacén (encargado)
export const almacen = api(() => servicio.reservasAlmacen());

// GET /api/v1/lista-espera
export const listaEspera = api(() => servicio.listaEspera());

// POST /api/v1/lista-espera/:id/asignacion
export const asignar = api((req) => servicio.asignarDeLista(req.params.id), { message: 'Reserva asignada.' });

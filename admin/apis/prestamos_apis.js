// admin/apis/prestamos_apis.js
// HU-4 · Aprobación y entrega · HU-5 · Devoluciones y renovación.
import * as servicio from '../services/prestamos_services.js';
import { registrarPago as pago } from '../services/usuarios_services.js';
import { api } from '../../configs/helpers.js';

// GET /api/v1/panel/contadores · números del menú lateral del encargado
export const contadores = api(() => servicio.contadoresPanel());

// GET /api/v1/solicitudes · bandeja del encargado
export const bandeja = api(() => servicio.bandeja());

// GET /api/v1/solicitudes/:codigo
export const obtenerSolicitud = api((req) => servicio.obtenerSolicitud(req.params.codigo));

// GET /api/v1/solicitudes/:codigo/unidades · unidades libres en el rango
export const opcionesDeAprobacion = api((req) => servicio.opcionesDeAprobacion(req.params.codigo));

// POST /api/v1/solicitudes/:codigo/aprobacion  { unidadId }
export const aprobar = api((req) => servicio.aprobar(req.params.codigo, req.body || {}), { message: 'Solicitud aprobada.' });

// POST /api/v1/solicitudes/:codigo/rechazo  { motivo, detalle }
export const rechazar = api((req) => servicio.rechazar(req.params.codigo, req.body || {}), { message: 'Solicitud rechazada.' });

// POST /api/v1/solicitudes/:codigo/entrega  { fechaEntrega, accesorios, observaciones }
export const registrarEntrega = api(
  (req) => servicio.registrarEntrega(req.params.codigo, req.body || {}, req.session.user.id),
  { status: 201, message: 'Entrega registrada.' }
);

// GET /api/v1/prestamos · préstamos vigentes
export const vigentes = api(() => servicio.vigentes());

// GET /api/v1/prestamos/:codigo/constancia · el estudiante solo ve las suyas
export const constancia = api((req) => servicio.constancia(req.params.codigo, {
  soloDe: req.session.role === 'student' ? req.session.user.id : null
}));

// GET /api/v1/prestamos/:codigo/devolucion
export const datosDevolucion = api((req) => servicio.datosDevolucion(req.params.codigo));

// POST /api/v1/prestamos/:codigo/devolucion  { fecha, estado, devueltos, descripcion, mantenimiento }
export const registrarDevolucion = api(
  (req) => servicio.registrarDevolucion(req.params.codigo, req.body || {}, req.session.user.id),
  { message: 'Devolución registrada.' }
);

// GET /api/v1/prestamos/:codigo/renovacion
export const infoRenovacion = api((req) => servicio.infoRenovacion(req.params.codigo));

// POST /api/v1/prestamos/:codigo/renovacion  { nuevaFecha }
export const renovar = api((req) => servicio.renovar(req.params.codigo, req.body || {}), { message: 'Préstamo renovado.' });

// POST /api/v1/estudiantes/:id/pago · pago de penalidades en caja (HU-5)
export const registrarPago = api((req) => pago(req.params.id), { message: 'Pago registrado.' });

// src/services/loansService.js
// HU-4 · Aprobación y entrega. El servidor arma los datos de la bandeja, la
// entrega, la constancia y los préstamos vigentes, y registra cada operación
// (admin/services/prestamos_services.js).

import { apiGet, apiPost, seg } from './api.js'

const solicitud = (codigo) => '/api/v1/solicitudes/' + seg(codigo)

// ---------- Bandeja de solicitudes (4.1) ----------

// Enviadas, aprobadas y rechazadas, de la más reciente a la más antigua
export const listarBandeja = () => apiGet('/api/v1/solicitudes')

// Fila de la bandeja con los accesorios del equipo
export const buscarSolicitud = (codigo) => apiGet(solicitud(codigo))

// ---------- Aprobar / rechazar (4.2 / 4.3) ----------

// { unidades: [{ id, codigo, ubicacion, estado, libre }], capacidad, proximaLiberacion }
export const opcionesDeAprobacion = (codigo) => apiGet(solicitud(codigo) + '/unidades')

export const aprobarSolicitud = (codigo, unidadId) => apiPost(solicitud(codigo) + '/aprobacion', { unidadId })

export const rechazarSolicitud = (codigo, motivo, detalle) =>
  apiPost(solicitud(codigo) + '/rechazo', { motivo, detalle })

// ---------- Entrega (4.4) ----------

// datos = { fechaEntrega: 'YYYY-MM-DDTHH:mm', accesorios: [entregados], observaciones }
export const registrarEntrega = (codigo, datos) => apiPost(solicitud(codigo) + '/entrega', datos)

// ---------- Préstamos vigentes (4.6) y constancia (4.5) ----------

export const listarPrestamosVigentes = () => apiGet('/api/v1/prestamos')

export const constanciaDe = (codigo) => apiGet('/api/v1/prestamos/' + seg(codigo) + '/constancia')

// Números del menú lateral del encargado
export const contadoresPanel = () => apiGet('/api/v1/panel/contadores')

// src/services/reservationsService.js
// HU-6 · Reserva anticipada. El calendario de ocupación, la validación de
// solapamiento, la lista de espera, la cancelación y la conversión en
// solicitud se resuelven en el servidor (admin/services/reservas_services.js).

import { apiGet, apiPost, seg } from './api.js'

// ---------- Fechas (YYYY-MM-DD), para la interfaz ----------

const pad = (n) => String(n).padStart(2, '0')

function aFecha(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function sumarDias(iso, n) {
  const d = aFecha(iso)
  d.setDate(d.getDate() + n)
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

// Días entre dos fechas contando ambos extremos: 16 → 18 = 3
export function diasDelRango(desde, hasta) {
  if (!desde || !hasta) return 0
  return Math.round((aFecha(hasta) - aFecha(desde)) / 86400000) + 1
}

export function rangosSeSolapan(aDesde, aHasta, bDesde, bHasta) {
  return aDesde <= bHasta && bDesde <= aHasta
}

export function esDomingo(iso) {
  return aFecha(iso).getDay() === 0
}

// ---------- Calendario (6.1) ----------

export const listarEquiposReservables = () => apiGet('/api/v1/reservas/equipos')

// { celdas: [{ num, fecha, tipo, texto, hoy, seleccionable, out }], total, comprometidas }
export const calendarioDe = (equipoId, anio, mes) =>
  apiGet('/api/v1/reservas/calendario', { equipo: equipoId, anio, mes })

// ---------- Reservar (6.2) ----------

// Valida el rango sin guardar: { errores, solape, dias, libres, ok }
export const validarReserva = ({ equipoId, desde, hasta }) =>
  apiPost('/api/v1/reservas/validacion', { equipoId, desde, hasta })

// { reserva, enEspera, puesto }
export const crearReserva = ({ equipoId, desde, hasta, motivo, curso }) =>
  apiPost('/api/v1/reservas', { equipoId, desde, hasta, motivo, curso })

// ---------- Mis reservas (6.3) ----------

// Cada fila trae `puedeConvertir` (ya está cerca de su fecha de inicio)
export const misReservas = (estado = '') => apiGet('/api/v1/mis-reservas', { estado })

export const cancelarReserva = (reservaId) => apiPost('/api/v1/mis-reservas/' + seg(reservaId) + '/cancelacion')

export const convertirEnSolicitud = (reservaId) => apiPost('/api/v1/mis-reservas/' + seg(reservaId) + '/conversion')

// ---------- Vista del encargado (6.4) ----------

export const listarReservasAlmacen = () => apiGet('/api/v1/reservas')

// Colas agrupadas por equipo: [{ equipoId, equipo, aviso, cola: [{ id, nombre, rango, estado }] }]
export const listarListaEspera = () => apiGet('/api/v1/lista-espera')

export const asignarDeLista = (turnoId) => apiPost('/api/v1/lista-espera/' + seg(turnoId) + '/asignacion')

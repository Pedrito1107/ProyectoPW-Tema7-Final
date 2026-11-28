// src/services/requestService.js
// HU-3 · Solicitud de préstamo del estudiante. Las reglas (restricción de la
// cuenta, duración máxima, disponibilidad…) se validan en el servidor
// (admin/services/solicitudes_services.js).

import { apiGet, apiPost, seg } from './api.js'
import { restriccion } from './authService.js'

// Días entre dos fechas YYYY-MM-DD (para mostrar la duración en el formulario)
export function calcularDias(inicio, fin) {
  if (!inicio || !fin) return 0
  const a = Date.parse(`${inicio}T00:00:00Z`)
  const b = Date.parse(`${fin}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0
  return Math.round((b - a) / 86400000)
}

// Restricción de la cuenta del estudiante de la sesión: null si puede
// solicitar; si no, { bloqueada, deuda: 'S/ 60.00' | null, prestamo: 'PRE-…' | null }
export const restriccionDe = () => restriccion()

// datos = { equipoId, fechaInicio, fechaFin, curso, motivo, aceptaCondiciones }
export const crearSolicitud = (datos) => apiPost('/api/v1/solicitudes', datos)

// Solicitudes del estudiante de la sesión (con el nombre del equipo)
export const misSolicitudes = () => apiGet('/api/v1/mis-solicitudes')

// Retira una solicitud aún no resuelta
export const retirarSolicitud = (codigo) => apiPost('/api/v1/mis-solicitudes/' + seg(codigo) + '/retiro')

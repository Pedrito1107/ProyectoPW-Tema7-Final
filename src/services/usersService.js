// src/services/usersService.js
// HU-7 · Gestión de usuarios: listado de estudiantes con filtros, ficha con
// historial de préstamos y bloqueo / desbloqueo de cuentas con motivo.
// El bloqueo se guarda en la base de datos (admin/services/usuarios_services.js)
// con el encargado de la sesión.

import { apiGet, apiPost, ServiceError, seg } from './api.js'
import { MOTIVOS_BLOQUEO, MOTIVOS_DESBLOQUEO } from '../shared/constants.js'
import { validateBloqueo, hasErrors } from '../shared/validators.js'

export const PAGE_SIZE = 9

const estudiante = (id) => '/api/v1/estudiantes/' + seg(id)

// { items, total, page, pageSize, resumen: { total, conDeuda, bloqueados } }
export const listEstudiantes = ({ carrera = '', estado = '', q = '', page = 1, pageSize = PAGE_SIZE } = {}) =>
  apiGet('/api/v1/estudiantes', { carrera, estado, q, page, pageSize })

// Ficha con su historial de préstamos y de bloqueos
export const getEstudiante = (id) => apiGet(estudiante(id))

export async function bloquearCuenta(id, { motivo, detalle }) {
  const errors = validateBloqueo({ motivo, detalle }, MOTIVOS_BLOQUEO)
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa los datos del bloqueo.', errors)
  return apiPost(estudiante(id) + '/bloqueo', { motivo, detalle })
}

export async function desbloquearCuenta(id, { motivo, detalle }) {
  const errors = validateBloqueo({ motivo, detalle }, MOTIVOS_DESBLOQUEO)
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa los datos del desbloqueo.', errors)
  return apiPost(estudiante(id) + '/desbloqueo', { motivo, detalle })
}

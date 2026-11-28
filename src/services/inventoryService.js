// src/services/inventoryService.js
// HU-2 · Inventario. Equipos, unidades, estados y condiciones del préstamo.
// La lógica y las validaciones están en el servidor
// (admin/services/inventario_services.js); aquí solo se llama a la API.

import { apiGet, apiPost, apiPut, apiDelete, seg } from './api.js'

// ---------- Lecturas ----------

export function countByState(unidades) {
  const resumen = { total: unidades.length, disponible: 0, prestada: 0, mantenimiento: 0, baja: 0 }
  unidades.forEach((u) => { resumen[u.estado]++ })
  return resumen
}

export const listEquipos = () => apiGet('/api/v1/equipos')

export const listUnidades = () => apiGet('/api/v1/unidades')

// Equipo con sus unidades e historial de estados
export const getEquipo = (id) => apiGet('/api/v1/equipos/' + seg(id))

// Ficha pública: solo equipos publicados con al menos una unidad activa
export const getFichaPublica = (id) => apiGet('/api/v1/equipos/' + seg(id) + '/ficha')

export const findUnidadByCodigo = (codigo) =>
  apiGet('/api/v1/unidades/codigo/' + seg(String(codigo).trim().toUpperCase()))

// ---------- Equipos ----------

export const createEquipo = (data, { borrador = false } = {}) =>
  apiPost('/api/v1/equipos', { ...data, borrador })

export const updateEquipo = (id, data, { borrador = false } = {}) =>
  apiPut('/api/v1/equipos/' + seg(id), { ...data, borrador })

export const deleteEquipo = (id) => apiDelete('/api/v1/equipos/' + seg(id))

export const updateCondiciones = (id, data) => apiPut('/api/v1/equipos/' + seg(id) + '/condiciones', data)

// ---------- Unidades ----------

// Propone el siguiente código libre (INV-OSC-0047…) con las unidades ya
// cargadas; el servidor vuelve a comprobar que no esté repetido.
export function suggestCodigo(unidades, equipoId, nombre = '') {
  const propia = unidades.find((u) => u.equipoId === equipoId)
  const prefijo = propia
    ? propia.codigo.slice(4, 7)
    : (nombre.normalize('NFD').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'EQP').padEnd(3, 'X')
  const numeros = unidades
    .filter((u) => u.codigo.slice(4, 7) === prefijo)
    .map((u) => Number(u.codigo.slice(8)))
  const siguiente = (numeros.length ? Math.max(...numeros) : 0) + 1
  return 'INV-' + prefijo + '-' + String(siguiente).padStart(4, '0')
}

export const createUnidad = (equipoId, data) => apiPost('/api/v1/equipos/' + seg(equipoId) + '/unidades', data)

export const updateUnidad = (id, data) => apiPut('/api/v1/unidades/' + seg(id), data)

// El encargado que hace el cambio es el de la sesión (lo registra el servidor)
export const changeEstadoUnidad = (id, hacia, motivo) =>
  apiPut('/api/v1/unidades/' + seg(id) + '/estado', { hacia, motivo })

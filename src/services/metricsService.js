// src/services/metricsService.js
// HU-7 · Métricas. El servidor calcula el tablero, el ranking y el CSV con los
// préstamos, unidades, equipos y estudiantes (admin/services/metricas_services.js).
// El rango se valida aquí (mensajes junto a los campos) y otra vez en el servidor.

import { apiGet, ServiceError } from './api.js'
import { FECHA_CORTE } from '../shared/constants.js'
import { validateRango, hasErrors } from '../shared/validators.js'

function checkRango(rango) {
  const errors = validateRango(rango, FECHA_CORTE)
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa el rango de fechas.', errors)
}

// 7.1 · { rango, fechaCorte, kpis, porMes, estadoInventario, resumen }
export async function getTablero(rango) {
  checkRango(rango)
  return apiGet('/api/v1/metricas/tablero', { desde: rango.desde, hasta: rango.hasta })
}

// 7.2 · { masSolicitados, sinMovimiento, porCarrera, series, porMesCategoria, … }
export async function getRanking({ desde, hasta, categoria = '' }) {
  checkRango({ desde, hasta })
  return apiGet('/api/v1/metricas/ranking', { desde, hasta, categoria })
}

// { nombre: 'tablero_….csv', contenido }
export async function exportarTablero(rango) {
  checkRango(rango)
  return apiGet('/api/v1/metricas/exportacion', { desde: rango.desde, hasta: rango.hasta })
}

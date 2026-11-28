// src/services/returnsService.js
// HU-5 · Devoluciones, renovación y pago de penalidades
// (admin/services/prestamos_services.js y usuarios_services.js).

import { apiGet, apiPost, seg } from './api.js'

const prestamo = (codigo) => '/api/v1/prestamos/' + seg(codigo)

// { prestamo, accesorios (entregados), penalidadDia, otrasLibres, reserva }
export const datosDevolucion = (codigo) => apiGet(prestamo(codigo) + '/devolucion')

// datos = { fecha, estado: sin_novedades | danos | faltantes, devueltos, descripcion, mantenimiento }
// Devuelve { retrasoDias, penalidad, unidadEstado, deuda }
export const registrarDevolucion = (codigo, datos) => apiPost(prestamo(codigo) + '/devolucion', datos)

// { vence, admite, enEspera, vencido, duracionMaxima, sugerida, maxima }
export const infoRenovacion = (codigo) => apiGet(prestamo(codigo) + '/renovacion')

export const renovarPrestamo = (codigo, nuevaFecha) => apiPost(prestamo(codigo) + '/renovacion', { nuevaFecha })

// Pago de penalidades en caja: deja la deuda en 0
export const registrarPago = (usuarioId) => apiPost('/api/v1/estudiantes/' + seg(usuarioId) + '/pago')

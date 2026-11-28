// src/services/catalogService.js
// HU-3 · Catálogo (lo calcula el servidor: admin/services/catalogo_services.js).

import { apiGet, seg } from './api.js'

// Equipos publicados con al menos una unidad activa
export const getCatalogoActual = () => apiGet('/api/v1/catalogo')

// [categoría, cantidad de equipos] para los filtros
export const getCategoriasActuales = () => apiGet('/api/v1/catalogo/categorias')

// Ficha de detalle con sus unidades activas y `proximaLiberacion`
// (fecha en que se libera la próxima unidad, o null)
export const getDetalle = (id) => apiGet('/api/v1/catalogo/' + seg(id))

// Cursos para el formulario de solicitud: "IN324 … · Ing. Elena Rivas"
export const getCursos = () => apiGet('/api/v1/cursos')

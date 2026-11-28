// admin/services/catalogo_services.js
// HU-3 · Catálogo: equipos publicados con al menos una unidad activa, ficha de
// detalle, cursos y próxima liberación de una unidad.
import * as equipos from '../repositories/equipos_repositories.js';
import * as unidades from '../repositories/unidades_repositories.js';
import * as solicitudes from '../repositories/solicitudes_repositories.js';
import { ServiceError } from '../../configs/helpers.js';
import { datosDe, proximaLiberacion as proxima } from './disponibilidad.js';

// Orden inicial utilizado en el mockup
const ORDEN = ['e3', 'e9', 'e10', 'e1', 'e2', 'e4', 'e7', 'e8', 'e6', 'e5', 'e11'];

// Datos que muestra la tarjeta del catálogo
function resumen(equipo, todas) {
  const propias = todas.filter((u) => u.equipoId === equipo.id && u.estado !== 'baja');
  return {
    id: equipo.id,
    nombre: equipo.nombre,
    marca: equipo.marca,
    modelo: equipo.modelo,
    categoria: equipo.categoria,
    libres: propias.filter((u) => u.estado === 'disponible').length,
    total: propias.length,
    duracion: equipo.condiciones.duracionMaxima,
    foto: equipo.fotos[0] || null
  };
}

export async function catalogo() {
  const [lista, todas] = await Promise.all([equipos.listar(), unidades.listar()]);
  const ordenados = [
    ...ORDEN.map((id) => lista.find((e) => e.id === id)).filter(Boolean),
    ...lista.filter((e) => !ORDEN.includes(e.id))
  ];
  return ordenados
    .filter((e) => !e.borrador)
    .map((e) => resumen(e, todas))
    .filter((e) => e.total > 0);
}

// [categoría, cantidad de equipos] para los filtros
export async function categorias() {
  return Object.entries((await catalogo()).reduce((acc, e) => {
    acc[e.categoria] = (acc[e.categoria] || 0) + 1;
    return acc;
  }, {}));
}

// Ficha de detalle (404 si no está publicada o no tiene unidades activas).
// Incluye la próxima fecha en que se libera una unidad.
export async function detalle(id) {
  const equipo = await equipos.buscarPorId(id);
  if (!equipo || equipo.borrador) throw new ServiceError(404, 'El equipo no está disponible en el catálogo.');
  const datos = await datosDe(equipo.id);
  const activas = datos.unidades.filter((u) => u.estado !== 'baja');
  if (activas.length === 0) throw new ServiceError(404, 'El equipo no está disponible en el catálogo.');
  return { ...equipo, unidades: activas, proximaLiberacion: proxima(datos) };
}

// Cursos para el formulario de solicitud: "IN324 … · Ing. Elena Rivas"
export async function cursos() {
  return (await solicitudes.listarCursos()).map((c) => c.nombre + ' · ' + c.docente);
}

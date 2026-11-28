// admin/repositories/unidades_repositories.js
// HU-2 · Acceso a unidades físicas y a su historial de estados.
// Formato del seed: { id: 'n30', equipoId: 'e8', codigo, ubicacion,
//   observaciones, estado, prestamoVigente: 'PRE-2026-0291' | null }
import { Unidad, HistorialEstado, Prestamo } from '../models/index.js';
import { aId, deId, fechaHora } from '../../configs/ids.js';

// prestamoVigente se calcula: el préstamo entregado (sin devolver) de la unidad
export function aUnidad(n, vigentes = {}) {
  if (!n) return null;
  return {
    id: aId('n', n.id),
    equipoId: aId('e', n.equipo_id),
    codigo: n.codigo,
    ubicacion: n.ubicacion,
    observaciones: n.observaciones || '',
    estado: n.estado,
    prestamoVigente: vigentes[n.id] || null
  };
}

async function prestamosVigentes(where = {}) {
  const filas = await Prestamo.findAll({ where: { estado: 'entregada', ...where }, attributes: ['unidad_id', 'codigo'] });
  return Object.fromEntries(filas.map((p) => [p.unidad_id, p.codigo]));
}

export async function listar(equipoId = null) {
  const where = equipoId ? { equipo_id: deId(equipoId) } : {};
  const [filas, vigentes] = await Promise.all([
    Unidad.findAll({ where, order: [['id', 'ASC']] }),
    prestamosVigentes()
  ]);
  return filas.map((n) => aUnidad(n, vigentes));
}

export async function buscarPorId(id, t) {
  const n = deId(id);
  if (!n) return null;
  const u = await Unidad.findByPk(n, { transaction: t });
  return u ? aUnidad(u, await prestamosVigentes({ unidad_id: n })) : null;
}

export async function buscarPorCodigo(codigo) {
  const u = await Unidad.findOne({ where: { codigo } });
  return u ? aUnidad(u, await prestamosVigentes({ unidad_id: u.id })) : null;
}

export async function existeCodigo(codigo) {
  return (await Unidad.count({ where: { codigo } })) > 0;
}

export async function crear(equipoId, { codigo, ubicacion, observaciones }) {
  const u = await Unidad.create({
    equipo_id: deId(equipoId),
    codigo,
    ubicacion,
    observaciones: observaciones || null,
    estado: 'disponible'
  });
  return aUnidad(u);
}

export async function actualizar(id, { ubicacion, observaciones }) {
  await Unidad.update({ ubicacion, observaciones: observaciones || null }, { where: { id: deId(id) } });
  return buscarPorId(id);
}

// Cambia el estado y, si se indica, deja el registro en el historial
// (historial = { desde, hacia, motivo, fecha, encargadoId })
export async function cambiarEstado(id, estado, historial, t) {
  await Unidad.update({ estado }, { where: { id: deId(id) }, transaction: t });
  if (historial) {
    await HistorialEstado.create({
      unidad_id: deId(id),
      desde: historial.desde,
      hacia: historial.hacia,
      motivo: historial.motivo,
      fecha: historial.fecha,
      encargado_id: deId(historial.encargadoId)
    }, { transaction: t });
  }
}

// Historial de las unidades indicadas; `nombres` = { idEncargado: 'Elena Rivas' }
export async function historialDe(unidadIds, nombres = {}) {
  const filas = await HistorialEstado.findAll({
    where: { unidad_id: unidadIds.map(deId) },
    order: [['fecha', 'DESC']]
  });
  return filas.map((h) => ({
    id: aId('h', h.id),
    unidadId: aId('n', h.unidad_id),
    desde: h.desde,
    hacia: h.hacia,
    motivo: h.motivo,
    fecha: fechaHora(h.fecha),
    usuario: nombres[h.encargado_id] || 'Encargado'
  }));
}

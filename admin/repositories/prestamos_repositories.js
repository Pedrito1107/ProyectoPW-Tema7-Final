// admin/repositories/prestamos_repositories.js
// HU-4 / HU-5 · Acceso a préstamos (entrega, devolución, renovación) y a los
// accesorios entregados y devueltos.
// Formato del seed: { codigo, equipoId, unidadId, usuarioId, curso, docente,
//   entrega, vence, devolucion, estado, retrasoDias, penalidad, penalidadPagada,
//   accesoriosNoEntregados: [] }
import { Prestamo, PrestamoAccesorio, Unidad } from '../models/index.js';
import RepositoryBase from './RepositoryBase.js';
import { aId, deId, fechaHora } from '../../configs/ids.js';

// Un repositorio base por cada modelo que se consulta o modifica aquí
const prestamoRepo = new RepositoryBase(Prestamo);
const prestamoAccesorioRepo = new RepositoryBase(PrestamoAccesorio);

const INCLUIR = [
  { model: Unidad, as: 'unidad', attributes: ['equipo_id', 'codigo'] },
  { model: PrestamoAccesorio, as: 'accesorios' }
];

export function aPrestamo(p) {
  if (!p) return null;
  const accesorios = [...(p.accesorios || [])].sort((a, b) => a.id - b.id);
  return {
    codigo: p.codigo,
    equipoId: aId('e', p.unidad?.equipo_id),
    unidadId: aId('n', p.unidad_id),
    usuarioId: aId('u', p.estudiante_id),
    curso: p.curso,
    docente: p.docente || null,
    entrega: fechaHora(p.fecha_entrega),
    vence: p.fecha_vence,
    devolucion: fechaHora(p.fecha_devolucion),
    estado: p.estado,
    retrasoDias: p.retraso_dias,
    penalidad: Number(p.penalidad),
    penalidadPagada: p.penalidad_pagada,
    observacionesEntrega: p.observaciones_entrega || null,
    estadoRetorno: p.estado_retorno || null,
    observacionesDevolucion: p.observaciones_devolucion || null,
    accesoriosNoEntregados: accesorios.filter((a) => !a.entregado).map((a) => a.accesorio),
    accesoriosNoDevueltos: accesorios.filter((a) => a.entregado && a.devuelto === false).map((a) => a.accesorio)
  };
}

// filtros: { usuarioId, estado }
export async function listar({ usuarioId, estado } = {}) {
  const where = {};
  if (usuarioId) where.estudiante_id = deId(usuarioId);
  if (estado) where.estado = estado;
  const filas = await prestamoRepo.findAll({ where, include: INCLUIR, order: [['fecha_entrega', 'ASC']] });
  return filas.map(aPrestamo);
}

export async function buscarPorCodigo(codigo, t) {
  return aPrestamo(await prestamoRepo.findOne({ where: { codigo }, include: INCLUIR, transaction: t }));
}

// datos = { codigo, solicitudId, unidadId, usuarioId, encargadoId, curso,
//   docente, entrega, vence, observaciones, accesorios: [{ nombre, entregado }] }
export async function crear(datos, t) {
  const p = await prestamoRepo.create({
    codigo: datos.codigo,
    solicitud_id: datos.solicitudId,
    unidad_id: deId(datos.unidadId),
    estudiante_id: deId(datos.usuarioId),
    encargado_id: deId(datos.encargadoId),
    curso: datos.curso,
    docente: datos.docente || null,
    fecha_entrega: datos.entrega,
    fecha_vence: datos.vence,
    observaciones_entrega: datos.observaciones || null,
    estado: 'entregada'
  }, { transaction: t });
  if (datos.accesorios.length) {
    await prestamoAccesorioRepo.bulkCreate(
      datos.accesorios.map((a) => ({ prestamo_id: p.id, accesorio: a.nombre, entregado: a.entregado })),
      { transaction: t }
    );
  }
  return p.codigo;
}

// datos = { devolucion, estadoRetorno, observaciones, retrasoDias, penalidad,
//   devueltos: ['Cable USB', …] (los accesorios entregados que volvieron) }
export async function registrarDevolucion(codigo, datos, t) {
  const p = await prestamoRepo.findOne({ where: { codigo }, include: INCLUIR, transaction: t });
  await p.update({
    estado: 'devuelta',
    fecha_devolucion: datos.devolucion,
    estado_retorno: datos.estadoRetorno,
    observaciones_devolucion: datos.observaciones || null,
    retraso_dias: datos.retrasoDias,
    penalidad: datos.penalidad,
    penalidad_pagada: datos.penalidad === 0
  }, { transaction: t });
  for (const a of p.accesorios) {
    if (a.entregado) {
      await a.update({ devuelto: datos.devueltos.includes(a.accesorio) }, { transaction: t });
    }
  }
}

export async function renovar(codigo, nuevoVence) {
  await prestamoRepo.update({ fecha_vence: nuevoVence }, { where: { codigo } });
}

// Marca como pagadas las penalidades pendientes del estudiante
export async function marcarPenalidadesPagadas(usuarioId, t) {
  await prestamoRepo.update(
    { penalidad_pagada: true },
    { where: { estudiante_id: deId(usuarioId), penalidad_pagada: false }, transaction: t }
  );
}

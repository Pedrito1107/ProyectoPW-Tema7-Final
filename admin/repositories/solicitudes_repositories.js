// admin/repositories/solicitudes_repositories.js
// HU-3 / HU-4 · Acceso a solicitudes de préstamo y cursos.
// Formato del seed: { id: 'PRE-2026-0324', codigo, estudianteId: 'u1',
//   equipoId: 'e8', fechaInicio, fechaFin, curso, motivo, estado,
//   unidadId, unidad (código), motivoRechazo, fechaSolicitud }
import { Solicitud, Unidad, Prestamo, Curso } from '../models/index.js';
import RepositoryBase from './RepositoryBase.js';
import { aId, deId, fechaHora } from '../../configs/ids.js';

// Un repositorio base por cada modelo que se consulta o modifica aquí
const cursoRepo = new RepositoryBase(Curso);
const prestamoRepo = new RepositoryBase(Prestamo);
const solicitudRepo = new RepositoryBase(Solicitud);

const INCLUIR = [{ model: Unidad, as: 'unidad', attributes: ['codigo'] }];

export function aSolicitud(s) {
  if (!s) return null;
  return {
    id: s.codigo,
    codigo: s.codigo,
    estudianteId: aId('u', s.estudiante_id),
    equipoId: aId('e', s.equipo_id),
    fechaInicio: s.fecha_inicio,
    fechaFin: s.fecha_fin,
    curso: s.curso,
    motivo: s.motivo,
    estado: s.estado,
    unidadId: aId('n', s.unidad_id),
    unidad: s.unidad?.codigo || null,
    motivoRechazo: s.motivo_rechazo,
    fechaSolicitud: fechaHora(s.fecha_solicitud)
  };
}

// filtros: { estudianteId, equipoId, estados: [] }
export async function listar({ estudianteId, equipoId, estados } = {}) {
  const where = {};
  if (estudianteId) where.estudiante_id = deId(estudianteId);
  if (equipoId) where.equipo_id = deId(equipoId);
  if (estados) where.estado = estados;
  const filas = await solicitudRepo.findAll({ where, include: INCLUIR, order: [['fecha_solicitud', 'DESC']] });
  return filas.map(aSolicitud);
}

export async function buscarPorCodigo(codigo, t) {
  return aSolicitud(await solicitudRepo.findOne({ where: { codigo }, include: INCLUIR, transaction: t }));
}

// Siguiente código libre: PRE-2026-0331 (mira solicitudes y préstamos)
export async function siguienteCodigo(anio, t) {
  const [s, p] = await Promise.all([
    solicitudRepo.findAll({ attributes: ['codigo'], transaction: t }),
    prestamoRepo.findAll({ attributes: ['codigo'], transaction: t })
  ]);
  const numeros = [...s, ...p]
    .map((x) => Number(String(x.codigo).split('-').pop()))
    .filter(Number.isFinite);
  return 'PRE-' + anio + '-' + String(Math.max(0, ...numeros) + 1).padStart(4, '0');
}

// datos = { codigo, estudianteId, equipoId, fechaInicio, fechaFin, curso, motivo, fechaSolicitud }
export async function crear(datos, t) {
  const s = await solicitudRepo.create({
    codigo: datos.codigo,
    estudiante_id: deId(datos.estudianteId),
    equipo_id: deId(datos.equipoId),
    fecha_inicio: datos.fechaInicio,
    fecha_fin: datos.fechaFin,
    curso: datos.curso,
    motivo: datos.motivo,
    estado: 'enviada',
    fecha_solicitud: datos.fechaSolicitud
  }, { transaction: t });
  return { codigo: s.codigo, id: s.id };
}

// cambios = { estado, unidadId, motivoRechazo }
export async function actualizar(codigo, cambios, t) {
  const datos = {};
  if (cambios.estado !== undefined) datos.estado = cambios.estado;
  if (cambios.unidadId !== undefined) datos.unidad_id = deId(cambios.unidadId);
  if (cambios.motivoRechazo !== undefined) datos.motivo_rechazo = cambios.motivoRechazo;
  await solicitudRepo.update(datos, { where: { codigo }, transaction: t });
}

export async function idPorCodigo(codigo, t) {
  const s = await solicitudRepo.findOne({ where: { codigo }, attributes: ['id'], transaction: t });
  return s ? s.id : null;
}

// ---------- Cursos (formulario de solicitud) ----------

export async function listarCursos() {
  const filas = await cursoRepo.findAll({ order: [['id', 'ASC']] });
  return filas.map((c) => ({ id: aId('c', c.id), nombre: c.nombre, docente: c.docente }));
}

// admin/repositories/reservas_repositories.js
// HU-6 · Acceso a reservas anticipadas y a la lista de espera.
// Formato del seed:
//   reserva: { id: 'r1', usuarioId, equipoId, desde, hasta, estado,
//              prestamo (código de la solicitud o préstamo), motivo, curso, creadaEn }
//   turno:   { id: 'w1', equipoId, usuarioId, desde, hasta, orden, estado,
//              reservaId, motivoPausa }
import { Reserva, ListaEspera, Solicitud, Prestamo } from '../models/index.js';
import RepositoryBase from './RepositoryBase.js';
import { aId, deId, fechaHora } from '../../configs/ids.js';

// Un repositorio base por cada modelo que se consulta o modifica aquí
const listaEsperaRepo = new RepositoryBase(ListaEspera);
const reservaRepo = new RepositoryBase(Reserva);

const INCLUIR = [
  { model: Solicitud, as: 'solicitud', attributes: ['codigo'] },
  { model: Prestamo, as: 'prestamo', attributes: ['codigo'] }
];

function aReserva(r) {
  return {
    id: aId('r', r.id),
    usuarioId: aId('u', r.estudiante_id),
    equipoId: aId('e', r.equipo_id),
    desde: r.desde,
    hasta: r.hasta,
    estado: r.estado,
    prestamo: r.prestamo?.codigo || r.solicitud?.codigo || null,
    motivo: r.motivo || '',
    curso: r.curso || '',
    creadaEn: fechaHora(r.creada_en)
  };
}

function aTurno(w) {
  return {
    id: aId('w', w.id),
    equipoId: aId('e', w.equipo_id),
    usuarioId: aId('u', w.estudiante_id),
    desde: w.desde,
    hasta: w.hasta,
    orden: w.orden,
    estado: w.estado,
    reservaId: aId('r', w.reserva_id),
    motivoPausa: w.motivo_pausa
  };
}

// ---------- Reservas ----------

// filtros: { usuarioId, equipoId }
export async function listar({ usuarioId, equipoId } = {}, t) {
  const where = {};
  if (usuarioId) where.estudiante_id = deId(usuarioId);
  if (equipoId) where.equipo_id = deId(equipoId);
  const filas = await reservaRepo.findAll({ where, include: INCLUIR, order: [['id', 'ASC']], transaction: t });
  return filas.map(aReserva);
}

export async function buscarPorId(id, t) {
  const n = deId(id);
  if (!n) return null;
  const r = await reservaRepo.findById(n, { include: INCLUIR, transaction: t });
  return r ? aReserva(r) : null;
}

// datos = { usuarioId, equipoId, desde, hasta, estado, motivo, curso, creadaEn }
export async function crear(datos, t) {
  const r = await reservaRepo.create({
    estudiante_id: deId(datos.usuarioId),
    equipo_id: deId(datos.equipoId),
    desde: datos.desde,
    hasta: datos.hasta,
    estado: datos.estado,
    motivo: datos.motivo || null,
    curso: datos.curso || null,
    creada_en: datos.creadaEn
  }, { transaction: t });
  return aId('r', r.id);
}

// cambios = { estado, solicitudId, creadaEn }
export async function actualizar(id, cambios, t) {
  const datos = {};
  if (cambios.estado !== undefined) datos.estado = cambios.estado;
  if (cambios.solicitudId !== undefined) datos.solicitud_id = cambios.solicitudId;
  if (cambios.creadaEn !== undefined) datos.creada_en = cambios.creadaEn;
  await reservaRepo.update(datos, { where: { id: deId(id) }, transaction: t });
}

// ---------- Lista de espera ----------

export async function listarCola({ equipoId } = {}, t) {
  const where = equipoId ? { equipo_id: deId(equipoId) } : {};
  const filas = await listaEsperaRepo.findAll({ where, order: [['orden', 'ASC'], ['id', 'ASC']], transaction: t });
  return filas.map(aTurno);
}

export async function buscarTurno(id, t) {
  const n = deId(id);
  if (!n) return null;
  const w = await listaEsperaRepo.findById(n, { transaction: t });
  return w ? aTurno(w) : null;
}

// datos = { equipoId, usuarioId, desde, hasta, orden, estado, reservaId }
export async function agregarTurno(datos, t) {
  const w = await listaEsperaRepo.create({
    equipo_id: deId(datos.equipoId),
    estudiante_id: deId(datos.usuarioId),
    desde: datos.desde,
    hasta: datos.hasta,
    orden: datos.orden,
    estado: datos.estado,
    reserva_id: deId(datos.reservaId)
  }, { transaction: t });
  return aId('w', w.id);
}

// Quita el turno y vuelve a numerar desde 1 a los que quedan en esa cola
export async function quitarTurno(id, t) {
  const w = await listaEsperaRepo.findById(deId(id), { transaction: t });
  if (!w) return;
  const equipoId = w.equipo_id;
  await w.destroy({ transaction: t });
  const resto = await listaEsperaRepo.findAll({
    where: { equipo_id: equipoId }, order: [['orden', 'ASC'], ['id', 'ASC']], transaction: t
  });
  for (const [i, x] of resto.entries()) {
    if (x.orden !== i + 1) await x.update({ orden: i + 1 }, { transaction: t });
  }
}

export async function turnoDeReserva(reservaId, t) {
  const w = await listaEsperaRepo.findOne({ where: { reserva_id: deId(reservaId) }, transaction: t });
  return w ? aTurno(w) : null;
}

// Estado de los turnos del estudiante (deuda <-> asignar) cuando cambia su deuda
export async function actualizarEstadoTurnos(usuarioId, desde, hacia, t) {
  await listaEsperaRepo.update(
    { estado: hacia },
    { where: { estudiante_id: deId(usuarioId), estado: desde }, transaction: t }
  );
}

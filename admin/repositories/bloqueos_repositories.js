// admin/repositories/bloqueos_repositories.js
// HU-7 · Acceso al historial de bloqueos y desbloqueos de cuentas.
// Formato del seed: { id: 'b1', usuarioId: 'u3', accion, motivo, detalle,
//   fecha, encargado: 'Elena Rivas' }
import { Bloqueo } from '../models/index.js';
import RepositoryBase from './RepositoryBase.js';
import { aId, deId, fechaHora } from '../../configs/ids.js';

// Un repositorio base por cada modelo que se consulta o modifica aquí
const bloqueoRepo = new RepositoryBase(Bloqueo);

// `nombres` = { idEncargado: 'Elena Rivas' } (usuarios_repositories.nombresEncargados)
export async function listar(usuarioId, nombres = {}) {
  const filas = await bloqueoRepo.findAll({
    where: { estudiante_id: deId(usuarioId) },
    order: [['fecha', 'DESC'], ['id', 'DESC']]
  });
  return filas.map((b) => ({
    id: aId('b', b.id),
    usuarioId: aId('u', b.estudiante_id),
    accion: b.accion,
    motivo: b.motivo,
    detalle: b.detalle,
    fecha: fechaHora(b.fecha),
    encargado: nombres[b.encargado_id] || 'Encargado'
  }));
}

// datos = { usuarioId, accion, motivo, detalle, fecha, encargadoId }
export async function crear(datos, t) {
  const b = await bloqueoRepo.create({
    estudiante_id: deId(datos.usuarioId),
    accion: datos.accion,
    motivo: datos.motivo,
    detalle: datos.detalle,
    fecha: datos.fecha,
    encargado_id: deId(datos.encargadoId)
  }, { transaction: t });
  return aId('b', b.id);
}

// admin/services/solicitudes_services.js
// HU-3 · Solicitud de préstamo del estudiante: restricción de la cuenta,
// creación con sus validaciones, "Mis solicitudes" y retiro.
import * as solicitudes from '../repositories/solicitudes_repositories.js';
import * as equipos from '../repositories/equipos_repositories.js';
import * as usuarios from '../repositories/usuarios_repositories.js';
import { transaccion } from '../repositories/transaccion.js';
import { ServiceError } from '../../configs/helpers.js';
import { ahora } from '../../configs/ids.js';
import { conResumen } from './usuarios_services.js';
import { HOY, diasEntre, esFechaValida, seSolapan } from './fechas.js';
import { datosDe, capacidadEnRango } from './disponibilidad.js';

// Restricción de la cuenta para solicitar: null si puede; si no,
// { bloqueada, deuda: 'S/ 60.00' | null, prestamo: 'PRE-2026-0303' | null }
export async function restriccionDe(usuarioId) {
  const u = await usuarios.buscarPorId(usuarioId);
  if (!u || u.rol !== 'estudiante') return null;
  if (u.estado !== 'bloqueado' && u.estado !== 'con_deuda' && !(u.deuda > 0)) return null;
  const r = await conResumen(u);
  return {
    bloqueada: u.estado === 'bloqueado',
    deuda: u.deuda > 0 ? 'S/ ' + u.deuda.toFixed(2) : null,
    prestamo: r.prestamoDeuda
  };
}

// datos = { equipoId, fechaInicio, fechaFin, curso, motivo, aceptaCondiciones }
export async function crear(usuarioId, datos) {
  const [equipo, restriccion] = await Promise.all([
    equipos.buscarPorId(datos.equipoId),
    restriccionDe(usuarioId)
  ]);
  if (!equipo || equipo.borrador) throw new ServiceError(404, 'Equipo no encontrado.');
  if (restriccion) throw new ServiceError(403, 'Tu cuenta tiene una restricción o deuda pendiente.');

  const { fechaInicio, fechaFin, curso, aceptaCondiciones } = datos;
  const motivo = String(datos.motivo || '').trim();

  if (!esFechaValida(fechaInicio) || !esFechaValida(fechaFin)) throw new ServiceError(400, 'Selecciona ambas fechas.');
  if (fechaInicio < HOY) throw new ServiceError(400, 'La fecha de inicio no puede estar en el pasado.');
  const dias = diasEntre(fechaInicio, fechaFin);
  if (dias <= 0) throw new ServiceError(400, 'La devolución debe ser posterior al inicio.');
  if (dias > equipo.condiciones.duracionMaxima) {
    throw new ServiceError(400, `La duración máxima es de ${equipo.condiciones.duracionMaxima} días.`);
  }
  if (!curso) throw new ServiceError(400, 'Selecciona un curso.');
  if (motivo.length < 20) throw new ServiceError(400, 'El motivo debe tener al menos 20 caracteres.');
  if (!aceptaCondiciones) throw new ServiceError(400, 'Debes aceptar las condiciones del préstamo.');

  // Solicitud propia del mismo equipo que se cruza con estas fechas
  const propias = await solicitudes.listar({ estudianteId: usuarioId, equipoId: equipo.id, estados: ['enviada', 'aprobada', 'entregada'] });
  if (propias.some((s) => seSolapan(fechaInicio, fechaFin, s.fechaInicio, s.fechaFin))) {
    throw new ServiceError(409, 'Ya tienes una solicitud activa de este equipo en esas fechas.');
  }

  // Disponibilidad en todo el rango (regla común, ver disponibilidad.js)
  const datosEquipo = await datosDe(equipo.id);
  if (!datosEquipo.unidades.some((u) => u.estado !== 'baja' && u.estado !== 'mantenimiento')) {
    throw new ServiceError(409, 'No hay unidades disponibles para solicitar.');
  }
  if (capacidadEnRango(fechaInicio, fechaFin, datosEquipo, { usuarioId }).capacidad === 0) {
    throw new ServiceError(409, 'No hay capacidad disponible en el rango elegido.');
  }

  const codigo = await transaccion(async (t) => {
    const nuevo = await solicitudes.siguienteCodigo(HOY.slice(0, 4), t);
    await solicitudes.crear({
      codigo: nuevo, estudianteId: usuarioId, equipoId: equipo.id,
      fechaInicio, fechaFin, curso: String(curso).slice(0, 100), motivo: motivo.slice(0, 300), fechaSolicitud: ahora()
    }, t);
    return nuevo;
  });
  return solicitudes.buscarPorCodigo(codigo);
}

// "Mis solicitudes" con el nombre del equipo de cada una
export async function misSolicitudes(usuarioId) {
  const [lista, todos] = await Promise.all([solicitudes.listar({ estudianteId: usuarioId }), equipos.listar()]);
  const nombre = Object.fromEntries(todos.map((e) => [e.id, e.nombre]));
  return lista.map((s) => ({ ...s, equipo: nombre[s.equipoId] || 'Equipo no encontrado' }));
}

// Retira una solicitud propia que aún no fue resuelta (queda en el historial)
export async function retirar(usuarioId, codigo) {
  const s = await solicitudes.buscarPorCodigo(codigo);
  if (!s || s.estudianteId !== usuarioId) throw new ServiceError(404, 'No se encontró la solicitud de tu cuenta.');
  if (s.estado !== 'enviada') throw new ServiceError(409, 'No puedes retirar una solicitud que ya fue resuelta.');
  await solicitudes.actualizar(codigo, { estado: 'retirada' });
  return solicitudes.buscarPorCodigo(codigo);
}

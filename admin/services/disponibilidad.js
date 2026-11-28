// admin/services/disponibilidad.js
// Regla común de disponibilidad para el catálogo (HU-3), la aprobación (HU-4)
// y las reservas (HU-6), para que todas las pantallas cuenten lo mismo.
//
// Una unidad está comprometida en un día si:
//  - tiene un préstamo entregado que cubre ese día (de la entrega a la fecha
//    pactada; si ya venció y no se devolvió, sigue ocupada hasta hoy), o
//  - tiene asignada una solicitud aprobada (aún no entregada) en esas fechas.
// Las unidades en mantenimiento o dadas de baja nunca están libres.
// Las reservas confirmadas no apartan una unidad concreta, pero sí ocupan
// capacidad del equipo en sus fechas.
import * as unidadesRepo from '../repositories/unidades_repositories.js';
import * as prestamosRepo from '../repositories/prestamos_repositories.js';
import * as solicitudesRepo from '../repositories/solicitudes_repositories.js';
import * as reservasRepo from '../repositories/reservas_repositories.js';
import { HOY, seSolapan, esDomingo, listarDias } from './fechas.js';

// Lee una sola vez todo lo que se necesita para un equipo
export async function datosDe(equipoId) {
  const [unidades, entregados, aprobadas, reservas] = await Promise.all([
    unidadesRepo.listar(equipoId),
    prestamosRepo.listar({ estado: 'entregada' }),
    solicitudesRepo.listar({ equipoId, estados: ['aprobada'] }),
    reservasRepo.listar({ equipoId })
  ]);
  const ids = new Set(unidades.map((u) => u.id));
  return {
    unidades,
    entregados: entregados.filter((p) => ids.has(p.unidadId)),
    aprobadas,
    reservas: reservas.filter((r) => r.estado === 'confirmada')
  };
}

// Fin real de un préstamo entregado: la fecha pactada o, si ya venció, hoy
const finPrestamo = (p) => (p.vence < HOY ? HOY : p.vence);

// ¿La unidad está libre en todo el rango? (excluirSolicitud: la que se está aprobando)
export function unidadLibre(unidad, desde, hasta, datos, excluirSolicitud = null) {
  if (unidad.estado === 'mantenimiento' || unidad.estado === 'baja') return false;
  const prestada = datos.entregados.some((p) =>
    p.unidadId === unidad.id && seSolapan(desde, hasta, p.entrega.slice(0, 10), finPrestamo(p)));
  const apartada = datos.aprobadas.some((s) =>
    s.codigo !== excluirSolicitud && s.unidadId === unidad.id && seSolapan(desde, hasta, s.fechaInicio, s.fechaFin));
  return !prestada && !apartada;
}

// Unidades que se pueden asignar en el rango, descontando las reservas
// confirmadas de otros estudiantes que se cruzan con él
export function capacidadEnRango(desde, hasta, datos, { usuarioId = null, excluirSolicitud = null } = {}) {
  const libres = datos.unidades.filter((u) => unidadLibre(u, desde, hasta, datos, excluirSolicitud));
  const reservadas = datos.reservas.filter((r) =>
    r.usuarioId !== usuarioId && seSolapan(desde, hasta, r.desde, r.hasta)).length;
  return { libres, capacidad: Math.max(0, libres.length - reservadas) };
}

// Ocupación de un día para el calendario (HU-6)
export function ocupacionDelDia(fecha, datos) {
  const activas = datos.unidades.filter((u) => u.estado !== 'baja');
  const total = activas.length;
  if (esDomingo(fecha)) return { cerrado: true, total, prestadas: 0, reservadas: 0, libres: 0 };

  const mantenimiento = activas.filter((u) => u.estado === 'mantenimiento').length;
  const prestadas = datos.entregados.filter((p) =>
    fecha >= p.entrega.slice(0, 10) && fecha <= finPrestamo(p)).length;
  const reservadas =
    datos.reservas.filter((r) => fecha >= r.desde && fecha <= r.hasta).length +
    datos.aprobadas.filter((s) => fecha >= s.fechaInicio && fecha <= s.fechaFin).length;
  const libres = Math.max(0, total - mantenimiento - prestadas - reservadas);

  const partes = [];
  if (prestadas) partes.push(prestadas + (prestadas === 1 ? ' prestada' : ' prestadas'));
  if (reservadas) partes.push(reservadas + (reservadas === 1 ? ' reservada' : ' reservadas'));
  const texto = libres === 0
    ? total + ' comprometidas'
    : partes.concat(libres + (libres === 1 ? ' libre' : ' libres')).join(' · ');
  const tipo = libres === 0 || reservadas > 0 ? 'full' : prestadas > 0 ? 'lent' : 'free';
  return { cerrado: false, total, prestadas, reservadas, libres, tipo, texto };
}

// Unidades libres en todo el rango = el mínimo de los días del rango (sin domingos)
export function libresEnRango(desde, hasta, datos) {
  const dias = listarDias(desde, hasta).filter((f) => !esDomingo(f));
  if (!dias.length) return 0;
  return Math.min(...dias.map((f) => ocupacionDelDia(f, datos).libres));
}

// Próxima fecha (desde hoy) en que se libera una unidad del equipo
export function proximaLiberacion(datos) {
  const fechas = datos.entregados.map((p) => p.vence).filter((v) => v >= HOY).sort();
  return fechas[0] || null;
}

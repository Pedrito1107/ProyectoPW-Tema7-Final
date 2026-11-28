// admin/services/reservas_services.js
// HU-6 · Reserva anticipada: calendario de ocupación, reserva con validación
// de solapamiento, lista de espera, cancelación, conversión en solicitud y
// asignación desde la cola. La ocupación se calcula con la regla común de
// disponibilidad.js (unidades, préstamos, solicitudes aprobadas y reservas).
import * as reservas from '../repositories/reservas_repositories.js';
import * as equipos from '../repositories/equipos_repositories.js';
import * as unidades from '../repositories/unidades_repositories.js';
import * as usuarios from '../repositories/usuarios_repositories.js';
import * as solicitudes from '../repositories/solicitudes_repositories.js';
import * as prestamos from '../repositories/prestamos_repositories.js';
import { transaccion } from '../repositories/transaccion.js';
import { ServiceError } from '../../configs/helpers.js';
import { ahora } from '../../configs/ids.js';
import { HOY, sumarDias, diasDelRango, seSolapan, esDomingo, esFechaValida } from './fechas.js';
import { datosDe, ocupacionDelDia, libresEnRango } from './disponibilidad.js';
import { DIAS_PARA_CONVERTIR, RESERVAS_ACTIVAS } from '../../src/shared/constants.js';
import { fullName, dateOnly } from '../../src/shared/format.js';

const pad = (n) => String(n).padStart(2, '0');

// "16/09 → 18/09/2026"
const rango = (desde, hasta) => dateOnly(desde).slice(0, 5) + ' → ' + dateOnly(hasta);

async function nombres() {
  const [listaEquipos, estudiantes] = await Promise.all([equipos.listar(), usuarios.listarEstudiantes()]);
  return {
    equipo: Object.fromEntries(listaEquipos.map((e) => [e.id, e.nombre])),
    usuario: Object.fromEntries(estudiantes.map((u) => [u.id, fullName(u)]))
  };
}

// ---------- 6.1 Calendario ----------

// Equipos publicados con al menos una unidad activa
export async function equiposReservables() {
  const [lista, todas] = await Promise.all([equipos.listar(), unidades.listar()]);
  const conUnidades = new Set(todas.filter((u) => u.estado !== 'baja').map((u) => u.equipoId));
  return lista.filter((e) => !e.borrador && conUnidades.has(e.id));
}

// Grilla de 6 semanas (lunes a domingo) del mes con la ocupación del equipo,
// más las unidades que hoy no están disponibles
export async function calendario(equipoId, anio, mes) {
  const a = Number(anio);
  const m = Number(mes);
  if (!Number.isInteger(a) || !Number.isInteger(m) || m < 1 || m > 12) throw new ServiceError(400, 'Mes no válido.');
  const equipo = await equipos.buscarPorId(equipoId);
  if (!equipo) throw new ServiceError(404, 'Equipo no encontrado.');
  const datos = await datosDe(equipo.id);

  const primero = new Date(a, m - 1, 1);
  const diasMes = new Date(a, m, 0).getDate();
  const antes = (primero.getDay() + 6) % 7;
  const finMesAnterior = new Date(a, m - 1, 0).getDate();

  const celdas = [];
  for (let i = antes; i > 0; i--) celdas.push({ num: finMesAnterior - i + 1, out: true });
  for (let d = 1; d <= diasMes; d++) {
    const fecha = a + '-' + pad(m) + '-' + pad(d);
    const o = ocupacionDelDia(fecha, datos);
    celdas.push({
      num: d,
      fecha,
      tipo: o.cerrado ? '' : o.tipo,
      texto: o.cerrado ? '' : o.texto,
      hoy: fecha === HOY,
      seleccionable: !o.cerrado && fecha >= HOY
    });
  }
  let siguiente = 1;
  while (celdas.length % 7 !== 0) celdas.push({ num: siguiente++, out: true });

  return {
    celdas,
    total: datos.unidades.filter((u) => u.estado !== 'baja').length,
    comprometidas: datos.unidades.filter((u) => u.estado !== 'disponible' && u.estado !== 'baja')
      .map((u) => ({ codigo: u.codigo, estado: u.estado }))
  };
}

// ---------- 6.2 Reservar ----------

// Valida el rango sin guardar nada (sirve para los mensajes en vivo del modal)
export async function validar({ equipoId, desde, hasta }, usuarioId) {
  const res = { errores: {}, solape: null, dias: 0, libres: 0, ok: false };
  const equipo = await equipos.buscarPorId(equipoId);
  if (!equipo) {
    res.errores.general = 'Equipo no encontrado.';
    return res;
  }
  if (!desde || !esFechaValida(desde)) res.errores.desde = 'Elige la fecha de inicio.';
  else if (desde <= HOY) res.errores.desde = 'La reserva debe ser a futuro: elige desde mañana.';
  else if (esDomingo(desde)) res.errores.desde = 'El almacén no atiende los domingos.';
  if (!hasta || !esFechaValida(hasta)) res.errores.hasta = 'Elige la fecha de fin.';
  else if (desde && hasta < desde) res.errores.hasta = 'La fecha final no puede ser anterior a la inicial.';
  if (res.errores.desde || res.errores.hasta) return res;

  res.dias = diasDelRango(desde, hasta);
  const max = equipo.condiciones.duracionMaxima;
  if (max && res.dias > max) {
    res.errores.hasta = 'La duración máxima de este equipo es de ' + max + ' días.';
    return res;
  }

  // Solapamiento con otra reserva propia del mismo equipo
  const propias = await reservas.listar({ usuarioId, equipoId: equipo.id });
  const choque = propias.find((r) => RESERVAS_ACTIVAS.includes(r.estado) && seSolapan(desde, hasta, r.desde, r.hasta));
  if (choque) {
    res.solape = 'Ya tienes una reserva de este equipo del ' + dateOnly(choque.desde) + ' al ' + dateOnly(choque.hasta) + '. Ajusta el rango para continuar.';
    return res;
  }

  res.libres = libresEnRango(desde, hasta, await datosDe(equipo.id));
  res.ok = true;
  return res;
}

// "puesto 2 de 4" si la reserva está en lista de espera
async function puestoEnEspera(reservaId, cola) {
  const w = cola.find((x) => x.reservaId === reservaId);
  if (!w) return null;
  return 'puesto ' + w.orden + ' de ' + cola.filter((x) => x.equipoId === w.equipoId).length;
}

// Confirmada si hay unidades libres en todo el rango; si no, en lista de espera
export async function crear(usuarioId, { equipoId, desde, hasta, motivo, curso }) {
  const usuario = await usuarios.buscarPorId(usuarioId);
  if (!usuario || usuario.rol !== 'estudiante') throw new ServiceError(403, 'Debes iniciar sesión como estudiante.');
  if (usuario.estado === 'bloqueado') throw new ServiceError(403, 'Tu cuenta está bloqueada y no puede reservar equipos.');

  const v = await validar({ equipoId, desde, hasta }, usuarioId);
  if (v.solape) throw new ServiceError(409, v.solape);
  if (!v.ok) throw new ServiceError(400, Object.values(v.errores)[0], v.errores);
  const texto = String(motivo || '').trim();
  if (texto.length < 10) {
    throw new ServiceError(400, 'El motivo debe tener al menos 10 caracteres.', { motivo: 'Escribe al menos 10 caracteres.' });
  }

  const enEspera = v.libres === 0;
  const reservaId = await transaccion(async (t) => {
    const id = await reservas.crear({
      usuarioId, equipoId, desde, hasta,
      estado: enEspera ? 'en_espera' : 'confirmada',
      motivo: texto.slice(0, 300), curso: String(curso || '').slice(0, 100), creadaEn: ahora()
    }, t);
    if (enEspera) {
      const cola = await reservas.listarCola({ equipoId }, t);
      await reservas.agregarTurno({
        equipoId, usuarioId, desde, hasta,
        orden: cola.length + 1,
        estado: usuario.deuda > 0 ? 'deuda' : 'asignar',
        reservaId: id
      }, t);
    }
    return id;
  });

  const reserva = await reservas.buscarPorId(reservaId);
  return {
    reserva,
    enEspera,
    puesto: enEspera ? await puestoEnEspera(reservaId, await reservas.listarCola({ equipoId })) : null
  };
}

// ---------- 6.3 Mis reservas ----------

// ¿La reserva confirmada ya está cerca de su fecha de inicio?
function puedeConvertir(r) {
  return r.estado === 'confirmada' && r.desde <= sumarDias(HOY, DIAS_PARA_CONVERTIR) && r.hasta >= HOY;
}

async function aFilas(lista) {
  const [n, cola, listaPrestamos] = await Promise.all([nombres(), reservas.listarCola(), prestamos.listar()]);
  const codigosPrestamo = new Set(listaPrestamos.map((p) => p.codigo));
  return Promise.all(lista.map(async (r) => ({
    id: r.id,
    estudiante: n.usuario[r.usuarioId] || '—',
    equipo: n.equipo[r.equipoId] || '—',
    equipoId: r.equipoId,
    desde: r.desde,
    hasta: r.hasta,
    rango: rango(r.desde, r.hasta),
    estado: r.estado,
    espera: r.estado === 'en_espera' ? await puestoEnEspera(r.id, cola) : null,
    prestamo: r.prestamo || undefined,
    // true si el código ya es un préstamo entregado (y no solo una solicitud)
    esPrestamo: !!r.prestamo && codigosPrestamo.has(r.prestamo),
    puedeConvertir: puedeConvertir(r)
  })));
}

export async function misReservas(usuarioId, estado = '') {
  const lista = (await reservas.listar({ usuarioId }))
    .filter((r) => !estado || r.estado === estado)
    .sort((a, b) => a.desde.localeCompare(b.desde) || a.id.localeCompare(b.id, 'es', { numeric: true }));
  return aFilas(lista);
}

async function reservaPropia(reservaId, usuarioId, accion) {
  const r = await reservas.buscarPorId(reservaId);
  if (!r) throw new ServiceError(404, 'Reserva no encontrada.');
  if (r.usuarioId !== usuarioId) throw new ServiceError(403, 'Solo puedes ' + accion + ' tus propias reservas.');
  return r;
}

// Cancela la reserva (solo la dueña); si estaba en espera, la cola se recorre
export async function cancelar(reservaId, usuarioId) {
  const r = await reservaPropia(reservaId, usuarioId, 'cancelar');
  if (!RESERVAS_ACTIVAS.includes(r.estado)) throw new ServiceError(409, 'Esta reserva ya no se puede cancelar.');
  await transaccion(async (t) => {
    await reservas.actualizar(r.id, { estado: 'cancelada' }, t);
    const turno = await reservas.turnoDeReserva(r.id, t);
    if (turno) await reservas.quitarTurno(turno.id, t);
  });
  return reservas.buscarPorId(r.id);
}

// Convierte la reserva confirmada en una solicitud de préstamo (HU-3 / HU-4)
export async function convertirEnSolicitud(reservaId, usuarioId) {
  const r = await reservaPropia(reservaId, usuarioId, 'convertir');
  if (r.estado !== 'confirmada') throw new ServiceError(409, 'Solo una reserva confirmada puede convertirse en solicitud.');
  if (!puedeConvertir(r)) {
    throw new ServiceError(409, 'Podrás convertirla desde ' + dateOnly(sumarDias(r.desde, -DIAS_PARA_CONVERTIR)) + '.');
  }

  const codigo = await transaccion(async (t) => {
    const nuevo = await solicitudes.siguienteCodigo(HOY.slice(0, 4), t);
    const motivo = r.motivo && r.motivo.length >= 20 ? r.motivo : 'Reserva anticipada convertida en solicitud' + (r.motivo ? ': ' + r.motivo : '');
    const creada = await solicitudes.crear({
      codigo: nuevo, estudianteId: usuarioId, equipoId: r.equipoId,
      fechaInicio: r.desde, fechaFin: r.hasta,
      curso: r.curso || 'Reserva anticipada',
      motivo: motivo.slice(0, 300),
      fechaSolicitud: ahora()
    }, t);
    await reservas.actualizar(r.id, { estado: 'cumplida', solicitudId: creada.id }, t);
    return nuevo;
  });
  return solicitudes.buscarPorCodigo(codigo);
}

// ---------- 6.4 Vista del encargado ----------

// Reservas que terminan desde hoy en adelante; primero por fecha de inicio y
// al final las que están en espera
export async function reservasAlmacen() {
  const lista = (await reservas.listar())
    .filter((r) => r.hasta >= HOY && r.estado !== 'cancelada')
    .sort((a, b) =>
      (a.estado === 'en_espera') - (b.estado === 'en_espera') ||
      a.desde.localeCompare(b.desde) ||
      a.id.localeCompare(b.id, 'es', { numeric: true }));
  return aFilas(lista);
}

// Colas agrupadas por equipo, cada una ordenada por puesto
export async function listaEspera() {
  const [todos, n] = await Promise.all([reservas.listarCola(), nombres()]);
  const grupos = [];
  todos.forEach((w) => {
    let g = grupos.find((x) => x.equipoId === w.equipoId);
    if (!g) {
      g = { equipoId: w.equipoId, equipo: n.equipo[w.equipoId] || '—', cola: [] };
      grupos.push(g);
    }
    if (w.motivoPausa && !g.aviso) g.aviso = w.motivoPausa;
    g.cola.push({ id: w.id, nombre: n.usuario[w.usuarioId] || '—', rango: rango(w.desde, w.hasta), estado: w.estado });
  });
  return grupos;
}

// «Asignar»: pasa a la persona de la cola a reserva confirmada si no tiene
// deuda, la cola no está en pausa, es la primera asignable (FIFO) y ya hay
// unidades libres en todo su rango.
export async function asignarDeLista(turnoId) {
  const w = await reservas.buscarTurno(turnoId);
  if (!w) throw new ServiceError(404, 'Ese puesto ya no está en la cola.');
  const n = await nombres();
  if (w.estado === 'deuda') throw new ServiceError(409, (n.usuario[w.usuarioId] || 'El estudiante') + ' tiene deuda pendiente: no se le puede asignar.');
  if (w.estado === 'pausa') throw new ServiceError(409, 'La cola está en pausa hasta que el equipo vuelva al inventario.');

  const cola = await reservas.listarCola({ equipoId: w.equipoId });
  const primero = cola.filter((x) => x.estado === 'asignar').sort((a, b) => a.orden - b.orden)[0];
  if (primero && primero.id !== w.id) {
    throw new ServiceError(409, 'Respeta el orden de la cola: primero corresponde asignar a ' + n.usuario[primero.usuarioId] + '.');
  }
  if (libresEnRango(w.desde, w.hasta, await datosDe(w.equipoId)) === 0) {
    throw new ServiceError(409, 'Todavía no hay unidades libres en ' + rango(w.desde, w.hasta) + '.');
  }

  await transaccion(async (t) => {
    const existente = w.reservaId ? await reservas.buscarPorId(w.reservaId, t) : null;
    if (existente) {
      await reservas.actualizar(existente.id, { estado: 'confirmada', creadaEn: existente.creadaEn || ahora() }, t);
    } else {
      await reservas.crear({
        usuarioId: w.usuarioId, equipoId: w.equipoId, desde: w.desde, hasta: w.hasta,
        estado: 'confirmada', motivo: 'Asignada desde la lista de espera', creadaEn: ahora()
      }, t);
    }
    await reservas.quitarTurno(w.id, t);
  });
  return w;
}

// admin/services/prestamos_services.js
// HU-4 · Aprobación y entrega: bandeja, aprobar (asignando una unidad libre en
// todo el rango), rechazar con motivo, registrar la entrega, constancia y
// préstamos vigentes.
// HU-5 · Devoluciones: registrar la devolución (retraso, penalidad, faltantes y
// derivación a mantenimiento) y renovar.
import * as solicitudes from '../repositories/solicitudes_repositories.js';
import * as prestamos from '../repositories/prestamos_repositories.js';
import * as equipos from '../repositories/equipos_repositories.js';
import * as unidades from '../repositories/unidades_repositories.js';
import * as usuarios from '../repositories/usuarios_repositories.js';
import * as reservas from '../repositories/reservas_repositories.js';
import { transaccion } from '../repositories/transaccion.js';
import { ServiceError } from '../../configs/helpers.js';
import { ahora } from '../../configs/ids.js';
import { HOY, diasEntre, sumarDias, esFechaValida } from './fechas.js';
import { datosDe, unidadLibre, capacidadEnRango, proximaLiberacion } from './disponibilidad.js';
import { money, fullName, dateOnly, shortCarrera } from '../../src/shared/format.js';

// Momento de referencia para la antigüedad de las solicitudes ("hace 2 h")
const AHORA = new Date(HOY + 'T08:05:00');

function antiguedad(iso) {
  const horas = Math.max(0, Math.round((AHORA - new Date(iso)) / 3600000));
  return horas < 24 ? 'hace ' + horas + ' h' : 'hace ' + Math.round(horas / 24) + ' d';
}

// Datos de apoyo (estudiantes, equipos y unidades) indexados por id
async function indices() {
  const [estudiantes, listaEquipos, listaUnidades] = await Promise.all([
    usuarios.listarEstudiantes(), equipos.listar(), unidades.listar()
  ]);
  const porId = (lista) => Object.fromEntries(lista.map((x) => [x.id, x]));
  return { usuario: porId(estudiantes), equipo: porId(listaEquipos), unidad: porId(listaUnidades) };
}

// ---------- 4.1 Bandeja de solicitudes ----------

function aFilaBandeja(s, ix) {
  const u = ix.usuario[s.estudianteId];
  const desde = dateOnly(s.fechaInicio);
  const hasta = dateOnly(s.fechaFin);
  return {
    id: s.codigo,
    estudiante: fullName(u),
    usuarioId: s.estudianteId,
    carrera: u?.carrera ? shortCarrera(u.carrera) + ' · ' + u.ciclo + '.º' : '',
    deuda: u?.deuda > 0 ? money(u.deuda) : null,
    deudaMonto: u?.deuda || 0,
    equipoId: s.equipoId,
    equipo: ix.equipo[s.equipoId]?.nombre || '—',
    categoria: ix.equipo[s.equipoId]?.categoria || '',
    desde,
    hasta,
    fechaInicio: s.fechaInicio,
    fechaFin: s.fechaFin,
    fechaSolicitud: s.fechaSolicitud,
    fechas: desde.slice(0, 5) + ' → ' + hasta,
    motivo: s.motivo,
    antiguedad: antiguedad(s.fechaSolicitud),
    estado: s.estado,
    unidadId: s.unidadId,
    unidad: s.unidad || null,
    curso: s.curso,
    motivoRechazo: s.motivoRechazo || null
  };
}

// Solicitudes que atiende el encargado (las entregadas ya figuran como
// préstamos), de la más reciente a la más antigua
export async function bandeja() {
  const [lista, ix] = await Promise.all([
    solicitudes.listar({ estados: ['enviada', 'aprobada', 'rechazada'] }),
    indices()
  ]);
  return lista.map((s) => aFilaBandeja(s, ix));
}

async function solicitudOError(codigo, t) {
  const s = await solicitudes.buscarPorCodigo(codigo, t);
  if (!s) throw new ServiceError(404, 'No existe la solicitud ' + codigo + '.');
  return s;
}

export async function obtenerSolicitud(codigo) {
  const [s, ix] = await Promise.all([solicitudOError(codigo), indices()]);
  return { ...aFilaBandeja(s, ix), accesorios: ix.equipo[s.equipoId]?.accesorios || [] };
}

// ---------- 4.2 Aprobar (asignar unidad) ----------

// Unidades del equipo con su disponibilidad en el rango de la solicitud
export async function opcionesDeAprobacion(codigo) {
  const s = await solicitudOError(codigo);
  const datos = await datosDe(s.equipoId);
  const { capacidad } = capacidadEnRango(s.fechaInicio, s.fechaFin, datos, {
    usuarioId: s.estudianteId, excluirSolicitud: s.codigo
  });
  return {
    unidades: datos.unidades
      .filter((u) => u.estado !== 'baja')
      .map((u) => ({
        id: u.id, codigo: u.codigo, ubicacion: u.ubicacion, estado: u.estado,
        libre: unidadLibre(u, s.fechaInicio, s.fechaFin, datos, s.codigo)
      })),
    capacidad,
    proximaLiberacion: proximaLiberacion(datos)
  };
}

export async function aprobar(codigo, { unidadId }) {
  const s = await solicitudOError(codigo);
  if (s.estado !== 'enviada') throw new ServiceError(409, 'Solo se aprueban solicitudes enviadas (esta está «' + s.estado + '»).');

  const datos = await datosDe(s.equipoId);
  const unidad = datos.unidades.find((u) => u.id === unidadId);
  if (!unidad) throw new ServiceError(400, 'Elige una unidad del equipo solicitado.', { unidad: 'Elige una unidad.' });
  if (!unidadLibre(unidad, s.fechaInicio, s.fechaFin, datos, s.codigo)) {
    throw new ServiceError(409, 'La unidad ' + unidad.codigo + ' no está libre en todo el rango solicitado.');
  }
  const { capacidad } = capacidadEnRango(s.fechaInicio, s.fechaFin, datos, {
    usuarioId: s.estudianteId, excluirSolicitud: s.codigo
  });
  if (capacidad === 0) {
    throw new ServiceError(409, 'Las unidades libres de ese rango ya están comprometidas por reservas confirmadas.');
  }
  await solicitudes.actualizar(codigo, { estado: 'aprobada', unidadId: unidad.id, motivoRechazo: null });
  return obtenerSolicitud(codigo);
}

// ---------- 4.3 Rechazar ----------

export const MOTIVOS_RECHAZO = [
  'Penalidad pendiente',
  'Sin unidades libres en el rango solicitado',
  'Solicitante con deuda pendiente',
  'Motivo insuficiente para el curso',
  'Otro'
];

export async function rechazar(codigo, { motivo, detalle }) {
  const errors = {};
  if (!MOTIVOS_RECHAZO.includes(motivo)) errors.motivo = 'Selecciona un motivo.';
  const texto = String(detalle || '').trim();
  if (motivo === 'Otro' && texto.length < 10) errors.detalle = 'Explica el motivo (mínimo 10 caracteres).';
  if (texto.length > 250) errors.detalle = 'Máximo 250 caracteres.';
  if (Object.keys(errors).length) throw new ServiceError(400, 'Revisa el motivo del rechazo.', errors);

  const s = await solicitudOError(codigo);
  if (s.estado !== 'enviada') throw new ServiceError(409, 'Solo se rechazan solicitudes enviadas (esta está «' + s.estado + '»).');
  await solicitudes.actualizar(codigo, {
    estado: 'rechazada',
    unidadId: null,
    motivoRechazo: texto ? motivo + '. ' + texto : motivo + '.'
  });
  return obtenerSolicitud(codigo);
}

// ---------- 4.4 Registrar la entrega ----------

// datos = { fechaEntrega: 'YYYY-MM-DDTHH:mm', accesorios: [entregados], observaciones }
export async function registrarEntrega(codigo, datos, encargadoId) {
  const s = await solicitudOError(codigo);
  if (s.estado !== 'aprobada') throw new ServiceError(409, 'Solo se entregan solicitudes aprobadas.');
  const equipo = await equipos.buscarPorId(s.equipoId);

  const errors = {};
  const entrega = String(datos.fechaEntrega || '').slice(0, 16);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(entrega) || !esFechaValida(entrega.slice(0, 10))) {
    errors.fechaEntrega = 'Indica la fecha y hora de la entrega.';
  } else if (entrega.slice(0, 10) > s.fechaFin) {
    errors.fechaEntrega = 'La entrega no puede ser posterior a la devolución pactada (' + dateOnly(s.fechaFin) + ').';
  }
  const observaciones = String(datos.observaciones || '').trim();
  if (observaciones.length > 300) errors.observaciones = 'Máximo 300 caracteres.';
  const entregados = Array.isArray(datos.accesorios) ? datos.accesorios : [];
  if (Object.keys(errors).length) throw new ServiceError(400, 'Revisa los datos de la entrega.', errors);

  const unidad = await unidades.buscarPorId(s.unidadId);
  if (!unidad || unidad.estado !== 'disponible') {
    throw new ServiceError(409, 'La unidad asignada (' + (s.unidad || '—') + ') no está disponible para entregarse.');
  }

  // El docente sale del curso elegido: "IN324 … · Ing. Elena Rivas"
  const docente = s.curso.includes(' · ') ? s.curso.split(' · ').pop() : null;

  await transaccion(async (t) => {
    await prestamos.crear({
      codigo: s.codigo,
      solicitudId: await solicitudes.idPorCodigo(s.codigo, t),
      unidadId: s.unidadId,
      usuarioId: s.estudianteId,
      encargadoId,
      curso: s.curso,
      docente,
      entrega: entrega + ':00',
      vence: s.fechaFin,
      observaciones,
      accesorios: equipo.accesorios.map((nombre) => ({ nombre, entregado: entregados.includes(nombre) }))
    }, t);
    await unidades.cambiarEstado(s.unidadId, 'prestada', {
      desde: unidad.estado, hacia: 'prestada', motivo: 'Entrega del préstamo ' + s.codigo, fecha: ahora(), encargadoId
    }, t);
    await solicitudes.actualizar(s.codigo, { estado: 'entregada' }, t);
  });
  return constancia(s.codigo);
}

// ---------- 4.6 Préstamos vigentes ----------

function aFilaPrestamo(p, ix) {
  const u = ix.usuario[p.usuarioId];
  const ciclo = u?.ciclo ? u.ciclo + '.º ciclo · ' : '';
  return {
    codigo: p.codigo,
    equipoId: p.equipoId,
    equipo: ix.equipo[p.equipoId]?.nombre || '—',
    unidadId: p.unidadId,
    unidad: ix.unidad[p.unidadId]?.codigo || '—',
    estudiante: fullName(u),
    usuarioId: p.usuarioId,
    info: shortCarrera(u?.carrera) + ' · ' + ciclo + 'código ' + (u?.codigo || '—'),
    curso: p.curso,
    entrega: dateOnly(p.entrega) + ' ' + p.entrega.slice(11, 16),
    venceIso: p.vence,
    vence: dateOnly(p.vence),
    dias: diasEntre(HOY, p.vence)
  };
}

// Préstamos entregados y aún no devueltos, del que vence antes al que vence después
export async function vigentes() {
  const [lista, ix] = await Promise.all([prestamos.listar({ estado: 'entregada' }), indices()]);
  return lista
    .sort((a, b) => a.vence.localeCompare(b.vence))
    .map((p) => aFilaPrestamo(p, ix));
}

async function vigenteOError(codigo) {
  const p = await prestamos.buscarPorCodigo(codigo);
  if (!p || p.estado !== 'entregada') throw new ServiceError(404, 'No hay un préstamo vigente con el código ' + codigo + '.');
  return p;
}

// ---------- 4.5 Constancia ----------

// soloDe: id del estudiante que la consulta (solo puede ver las suyas)
export async function constancia(codigo, { soloDe = null } = {}) {
  const [p, ix] = await Promise.all([prestamos.buscarPorCodigo(codigo), indices()]);
  if (!p || (soloDe && p.usuarioId !== soloDe)) {
    throw new ServiceError(404, 'No hay una constancia disponible para el código ' + codigo + '.');
  }
  const fila = aFilaPrestamo(p, ix);
  const equipo = ix.equipo[p.equipoId];
  return {
    codigo,
    usuarioId: p.usuarioId,
    estudiante: fila.estudiante,
    estudianteInfo: fila.info,
    curso: p.curso || '—',
    docente: p.docente,
    equipo: equipo.marca + ' · ' + equipo.nombre,
    unidad: fila.unidad + ' · ' + equipo.almacen,
    entrega: fila.entrega,
    devolucion: fila.vence + ' 19:00',
    observaciones: p.observacionesEntrega,
    accesorios: equipo.accesorios.map((a) => [a, p.accesoriosNoEntregados.includes(a) ? 'No' : 'Sí']),
    penalidad: money(equipo.condiciones.penalidadDia)
  };
}

// ---------- 5.1 / 5.2 Devolución ----------

// Lo que necesita el formulario de devolución
export async function datosDevolucion(codigo) {
  const [p, ix] = await Promise.all([vigenteOError(codigo), indices()]);
  const equipo = ix.equipo[p.equipoId];
  const datos = await datosDe(p.equipoId);
  const otrasLibres = datos.unidades.filter((u) => u.id !== p.unidadId && u.estado === 'disponible').length;
  const reserva = datos.reservas.find((r) => r.hasta >= HOY);
  return {
    prestamo: aFilaPrestamo(p, ix),
    accesorios: equipo.accesorios.filter((a) => !p.accesoriosNoEntregados.includes(a)),
    penalidadDia: equipo.condiciones.penalidadDia,
    otrasLibres,
    reserva: reserva
      ? { rango: dateOnly(reserva.desde).slice(0, 5) + ' → ' + dateOnly(reserva.hasta), estudiante: fullName(ix.usuario[reserva.usuarioId]) }
      : null
  };
}

const ESTADOS_RETORNO = { sin_novedades: 'conforme', danos: 'con_danos', faltantes: 'con_faltantes' };

// Penalidad que el seed ya había sumado a la deuda por un préstamo vencido
// aún no devuelto (días de retraso hasta hoy × penalidad diaria)
const penalidadYaContada = (p, penalidadDia) => Math.max(0, diasEntre(p.vence, HOY)) * penalidadDia;

// datos = { fecha: 'YYYY-MM-DD', estado: sin_novedades | danos | faltantes,
//           devueltos: [accesorios], descripcion, mantenimiento: bool }
export async function registrarDevolucion(codigo, datos, encargadoId) {
  const p = await vigenteOError(codigo);
  const equipo = await equipos.buscarPorId(p.equipoId);
  const entregados = equipo.accesorios.filter((a) => !p.accesoriosNoEntregados.includes(a));
  const devueltos = (Array.isArray(datos.devueltos) ? datos.devueltos : []).filter((a) => entregados.includes(a));

  const errors = {};
  if (!ESTADOS_RETORNO[datos.estado]) errors.estado = 'Elige el estado de retorno.';
  if (!esFechaValida(datos.fecha)) errors.fecha = 'Indica la fecha de retorno.';
  else if (datos.fecha < p.entrega.slice(0, 10)) errors.fecha = 'No puede ser anterior a la entrega (' + dateOnly(p.entrega) + ').';
  const descripcion = String(datos.descripcion || '').trim();
  if (datos.estado !== 'sin_novedades' && descripcion.length < 10) {
    errors.descripcion = 'Describe el daño o lo que falta (mínimo 10 caracteres).';
  }
  if (descripcion.length > 300) errors.descripcion = 'Máximo 300 caracteres.';
  if (datos.estado === 'faltantes' && devueltos.length === entregados.length) {
    errors.devueltos = 'Desmarca los accesorios que no se devolvieron.';
  }
  if (datos.estado === 'sin_novedades' && devueltos.length < entregados.length) {
    errors.estado = 'Faltan accesorios: elige «Faltantes».';
  }
  if (Object.keys(errors).length) throw new ServiceError(400, 'Revisa los datos de la devolución.', errors);

  const retrasoDias = Math.max(0, diasEntre(p.vence, datos.fecha));
  const penalidad = Math.round(retrasoDias * equipo.condiciones.penalidadDia * 100) / 100;
  const aMantenimiento = datos.estado !== 'sin_novedades' && datos.mantenimiento !== false;
  const estudiante = await usuarios.buscarPorId(p.usuarioId);
  const nuevaDeuda = Math.max(0, estudiante.deuda - penalidadYaContada(p, equipo.condiciones.penalidadDia) + penalidad);

  await transaccion(async (t) => {
    await prestamos.registrarDevolucion(codigo, {
      devolucion: datos.fecha + 'T' + ahora().slice(11),
      estadoRetorno: ESTADOS_RETORNO[datos.estado],
      observaciones: descripcion,
      retrasoDias,
      penalidad,
      devueltos
    }, t);
    const hacia = aMantenimiento ? 'mantenimiento' : 'disponible';
    await unidades.cambiarEstado(p.unidadId, hacia, {
      desde: 'prestada', hacia,
      motivo: aMantenimiento ? 'Devolución ' + codigo + ' con ' + (datos.estado === 'danos' ? 'daños' : 'faltantes') + ': ' + descripcion.slice(0, 150)
                             : 'Devolución del préstamo ' + codigo,
      fecha: ahora(), encargadoId
    }, t);
    const solicitud = await solicitudes.buscarPorCodigo(codigo, t);
    if (solicitud?.estado === 'entregada') await solicitudes.actualizar(codigo, { estado: 'devuelta' }, t);
    if (nuevaDeuda !== estudiante.deuda) {
      await usuarios.cambiarDeuda(p.usuarioId, nuevaDeuda, t);
      // Con deuda no puede solicitar: pasa a «con deuda» (salvo que esté bloqueado)
      if (nuevaDeuda > 0 && estudiante.estado === 'habilitado') await usuarios.cambiarEstado(p.usuarioId, 'con_deuda', t);
      if (nuevaDeuda > 0) await reservas.actualizarEstadoTurnos(p.usuarioId, 'asignar', 'deuda', t);
    }
  });

  return { codigo, retrasoDias, penalidad, unidadEstado: aMantenimiento ? 'mantenimiento' : 'disponible', deuda: nuevaDeuda };
}

// ---------- Contadores del menú lateral del encargado ----------

export async function contadoresPanel() {
  const [pendientes, entregados, listaReservas, cola] = await Promise.all([
    solicitudes.listar({ estados: ['enviada'] }),
    prestamos.listar({ estado: 'entregada' }),
    reservas.listar(),
    reservas.listarCola()
  ]);
  return {
    solicitudesPendientes: pendientes.length,
    prestamos: entregados.length,
    vencidos: entregados.filter((p) => p.vence < HOY).length,
    reservas: listaReservas.filter((r) => r.hasta >= HOY && r.estado !== 'cancelada').length,
    enEspera: cola.length
  };
}

// ---------- 5.3 Renovación ----------

// No se renueva si el equipo no lo admite o si alguien espera ese equipo
export async function infoRenovacion(codigo) {
  const p = await vigenteOError(codigo);
  const [equipo, cola] = await Promise.all([equipos.buscarPorId(p.equipoId), reservas.listarCola({ equipoId: p.equipoId })]);
  const max = equipo.condiciones.duracionMaxima;
  return {
    codigo,
    vence: p.vence,
    admite: equipo.condiciones.admiteRenovacion,
    enEspera: cola.length,
    vencido: p.vence < HOY,
    duracionMaxima: max,
    sugerida: sumarDias(p.vence, Math.min(max, 5)),
    maxima: sumarDias(p.vence, max)
  };
}

export async function renovar(codigo, { nuevaFecha }) {
  const info = await infoRenovacion(codigo);
  if (!info.admite) throw new ServiceError(409, 'Las condiciones de este equipo no admiten renovación.');
  if (info.enEspera > 0) throw new ServiceError(409, 'Hay ' + info.enEspera + ' estudiantes en lista de espera por este equipo.');
  if (info.vencido) throw new ServiceError(409, 'El préstamo ya venció: registra primero la devolución.');
  if (!esFechaValida(nuevaFecha) || nuevaFecha <= info.vence) {
    throw new ServiceError(400, 'La nueva fecha debe ser posterior al ' + dateOnly(info.vence) + '.', { nuevaFecha: 'Elige una fecha posterior al vencimiento actual.' });
  }
  if (nuevaFecha > info.maxima) {
    throw new ServiceError(400, 'Máximo ' + info.duracionMaxima + ' días más (hasta el ' + dateOnly(info.maxima) + ').', { nuevaFecha: 'Supera la duración máxima.' });
  }

  // La unidad no puede estar apartada para otra solicitud en los días que se agregan
  const p = await vigenteOError(codigo);
  const datos = await datosDe(p.equipoId);
  const choque = datos.aprobadas.find((s) => s.unidadId === p.unidadId && s.fechaInicio <= nuevaFecha && s.fechaFin > p.vence);
  if (choque) throw new ServiceError(409, 'La unidad ya está asignada a la solicitud ' + choque.codigo + ' desde el ' + dateOnly(choque.fechaInicio) + '.');

  await prestamos.renovar(codigo, nuevaFecha);
  return { codigo, vence: nuevaFecha };
}

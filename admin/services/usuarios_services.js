// admin/services/usuarios_services.js
// HU-7 · Gestión de usuarios: listado de estudiantes con filtros, ficha con su
// historial de préstamos y bloqueo / desbloqueo de cuentas con motivo
// (se guardan en la base de datos con su registro en `bloqueos`).
import * as usuarios from '../repositories/usuarios_repositories.js';
import * as prestamos from '../repositories/prestamos_repositories.js';
import * as equipos from '../repositories/equipos_repositories.js';
import * as unidades from '../repositories/unidades_repositories.js';
import * as bloqueos from '../repositories/bloqueos_repositories.js';
import * as reservas from '../repositories/reservas_repositories.js';
import { transaccion } from '../repositories/transaccion.js';
import { ServiceError } from '../../configs/helpers.js';
import { ahora } from '../../configs/ids.js';
import { HOY, diasEntre } from './fechas.js';
import { MOTIVOS_BLOQUEO, MOTIVOS_DESBLOQUEO, ESTADOS_USUARIO } from '../../src/shared/constants.js';
import { validateBloqueo, hasErrors } from '../../src/shared/validators.js';
import { fullName } from '../../src/shared/format.js';

export const PAGE_SIZE = 9;

// Sin tildes ni mayúsculas, para la búsqueda
function normalizar(texto) {
  return String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

// ---------- Resumen de préstamos del estudiante ----------
// prestamos, retrasos, préstamo que genera la deuda y sus días de retraso
// (los mismos campos que traía el seed), calculados con sus préstamos.
export function resumenEstudiante(u, suyos) {
  const vigentes = suyos.filter((p) => p.estado === 'entregada');
  const vencidos = vigentes.filter((p) => p.vence < HOY).sort((a, b) => a.vence.localeCompare(b.vence));
  const impago = suyos.find((p) => p.penalidad > 0 && !p.penalidadPagada);
  const conDeuda = vencidos[0] || impago || null;
  return {
    ...u,
    nombre: fullName(u),
    prestamos: suyos.length,
    retrasos: suyos.filter((p) => p.retrasoDias > 0).length + vencidos.length,
    prestamoDeuda: u.deuda > 0 && conDeuda ? conDeuda.codigo : null,
    diasRetraso: vencidos[0] ? diasEntre(vencidos[0].vence, HOY) : 0,
    prestamosVigentes: vigentes.length,
    vencidos: vencidos.length
  };
}

export async function conResumen(u) {
  return resumenEstudiante(u, await prestamos.listar({ usuarioId: u.id }));
}

// ---------- 7.3 Listado ----------

export async function listarEstudiantes({ carrera = '', estado = '', q = '', page = 1, pageSize = PAGE_SIZE } = {}) {
  const [todos, todosPrestamos] = await Promise.all([usuarios.listarEstudiantes(), prestamos.listar()]);
  const term = normalizar(q);
  const tam = Math.min(Math.max(1, Number(pageSize) || PAGE_SIZE), 100);

  const filtrados = todos
    .filter((u) => !carrera || u.carrera === carrera)
    .filter((u) => !estado || u.estado === estado)
    .filter((u) => !term || [fullName(u), u.codigo, u.correo].some((v) => normalizar(v).includes(term)))
    .sort((a, b) => fullName(a).localeCompare(fullName(b), 'es'));

  const pages = Math.max(1, Math.ceil(filtrados.length / tam));
  const actual = Math.min(Math.max(1, Number(page) || 1), pages);

  return {
    items: filtrados
      .slice((actual - 1) * tam, actual * tam)
      .map((u) => resumenEstudiante(u, todosPrestamos.filter((p) => p.usuarioId === u.id))),
    total: filtrados.length,
    page: actual,
    pageSize: tam,
    // Resumen de todos los estudiantes (no depende de los filtros)
    resumen: {
      total: todos.length,
      conDeuda: todos.filter((u) => u.deuda > 0).length,
      bloqueados: todos.filter((u) => u.estado === 'bloqueado').length
    }
  };
}

// ---------- Ficha del estudiante con su historial (7.3 / HU-5 5.4) ----------

async function buscarEstudiante(id) {
  const u = await usuarios.buscarPorId(id);
  if (!u || u.rol !== 'estudiante') throw new ServiceError(404, 'El estudiante no existe.');
  return u;
}

export async function obtenerEstudiante(id) {
  const u = await buscarEstudiante(id);
  const [suyos, listaEquipos, listaUnidades, nombres] = await Promise.all([
    prestamos.listar({ usuarioId: u.id }),
    equipos.listar(),
    unidades.listar(),
    usuarios.nombresEncargados()
  ]);

  const historial = [...suyos]
    .sort((a, b) => b.entrega.localeCompare(a.entrega))
    .map((p) => {
      const vencido = p.estado === 'entregada' && p.vence < HOY;
      return {
        ...p,
        equipo: listaEquipos.find((e) => e.id === p.equipoId)?.nombre || '—',
        unidad: listaUnidades.find((x) => x.id === p.unidadId)?.codigo || '—',
        vencido,
        retraso: p.estado === 'devuelta' ? p.retrasoDias : (vencido ? diasEntre(p.vence, HOY) : 0)
      };
    });

  return { ...resumenEstudiante(u, suyos), historial, bloqueos: await bloqueos.listar(u.id, nombres) };
}

// ---------- Bloqueo y desbloqueo ----------

export async function bloquearCuenta(id, { motivo, detalle }, encargadoId) {
  const errors = validateBloqueo({ motivo, detalle }, MOTIVOS_BLOQUEO);
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa los datos del bloqueo.', errors);

  const u = await buscarEstudiante(id);
  if (u.estado === 'bloqueado') {
    throw new ServiceError(409, 'La cuenta de ' + fullName(u) + ' ya está bloqueada.');
  }
  const enCurso = (await prestamos.listar({ usuarioId: u.id, estado: 'entregada' }))[0];
  if (enCurso) {
    throw new ServiceError(409,
      'No pudimos bloquear la cuenta: tiene el préstamo ' + enCurso.codigo +
      ' entregado sin devolver. Registra primero la devolución.');
  }

  await transaccion(async (t) => {
    await usuarios.cambiarEstado(u.id, 'bloqueado', t);
    await bloqueos.crear({
      usuarioId: u.id, accion: 'bloqueo', motivo, detalle: String(detalle).trim(), fecha: ahora(), encargadoId
    }, t);
  });
  return conResumen(await usuarios.buscarPorId(u.id));
}

export async function desbloquearCuenta(id, { motivo, detalle }, encargadoId) {
  const errors = validateBloqueo({ motivo, detalle }, MOTIVOS_DESBLOQUEO);
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa los datos del desbloqueo.', errors);

  const u = await buscarEstudiante(id);
  if (u.estado !== 'bloqueado') {
    throw new ServiceError(409, 'La cuenta de ' + fullName(u) + ' no está bloqueada.');
  }

  // Si aún tiene deuda vuelve a «con deuda»; si no, queda habilitado
  const nuevoEstado = u.deuda > 0 ? 'con_deuda' : 'habilitado';
  await transaccion(async (t) => {
    await usuarios.cambiarEstado(u.id, nuevoEstado, t);
    await bloqueos.crear({
      usuarioId: u.id, accion: 'desbloqueo', motivo, detalle: String(detalle).trim(), fecha: ahora(), encargadoId
    }, t);
  });
  const fila = await conResumen(await usuarios.buscarPorId(u.id));
  return { ...fila, estadoLabel: ESTADOS_USUARIO[nuevoEstado] };
}

// ---------- Pago de penalidades (HU-5 5.5) ----------
// Registra que el estudiante pagó en caja (el cobro en línea está fuera del
// alcance): la deuda queda en 0, sus penalidades como pagadas y, si no está
// bloqueado, vuelve a «habilitado». Sus turnos en lista de espera dejan de
// estar detenidos por deuda.
export async function registrarPago(id) {
  const u = await buscarEstudiante(id);
  if (!(u.deuda > 0)) throw new ServiceError(409, fullName(u) + ' no tiene deuda pendiente.');

  await transaccion(async (t) => {
    await usuarios.cambiarDeuda(u.id, 0, t);
    await prestamos.marcarPenalidadesPagadas(u.id, t);
    if (u.estado === 'con_deuda') await usuarios.cambiarEstado(u.id, 'habilitado', t);
    await reservas.actualizarEstadoTurnos(u.id, 'deuda', 'asignar', t);
  });
  return conResumen(await usuarios.buscarPorId(u.id));
}

// admin/services/inventario_services.js
// HU-2 · Inventario: equipos, unidades, estados y condiciones del préstamo.
// Repite en el servidor las validaciones del formulario (no se confía en el cliente).
import * as equipos from '../repositories/equipos_repositories.js';
import * as unidades from '../repositories/unidades_repositories.js';
import * as solicitudes from '../repositories/solicitudes_repositories.js';
import * as prestamos from '../repositories/prestamos_repositories.js';
import { nombresEncargados } from '../repositories/usuarios_repositories.js';
import { transaccion } from '../repositories/transaccion.js';
import { ServiceError } from '../../configs/helpers.js';
import { ahora } from '../../configs/ids.js';
import { CATEGORIAS, ESTADOS_UNIDAD, TRANSICIONES_UNIDAD, MAX_DESCRIPCION } from '../../src/shared/constants.js';
import { isEmpty, isInventoryCode, hasErrors, validateEquipoData } from '../../src/shared/validators.js';

// Condiciones con las que nace un equipo nuevo (se editan en su ficha)
const CONDICIONES_INICIALES = { duracionMaxima: 7, requiereAutorizacion: false, admiteRenovacion: true, penalidadDia: 10 };

// ---------- Lecturas ----------

export function contarPorEstado(lista) {
  const resumen = { total: lista.length, disponible: 0, prestada: 0, mantenimiento: 0, baja: 0 };
  lista.forEach((u) => { resumen[u.estado]++; });
  return resumen;
}

export async function listarEquipos() {
  const [lista, todas] = await Promise.all([equipos.listar(), unidades.listar()]);
  return lista.map((e) => ({ ...e, resumen: contarPorEstado(todas.filter((u) => u.equipoId === e.id)) }));
}

export async function listarUnidades() {
  return unidades.listar();
}

export async function obtenerEquipo(id) {
  const equipo = await equipos.buscarPorId(id);
  if (!equipo) throw new ServiceError(404, 'El equipo no existe.');
  const propias = await unidades.listar(equipo.id);
  const codigos = Object.fromEntries(propias.map((u) => [u.id, u.codigo]));
  const historial = propias.length
    ? (await unidades.historialDe(propias.map((u) => u.id), await nombresEncargados()))
        .map((h) => ({ ...h, codigo: codigos[h.unidadId] }))
    : [];
  return { ...equipo, resumen: contarPorEstado(propias), unidades: propias, historial };
}

// Ficha pública: solo equipos publicados con al menos una unidad activa
export async function fichaPublica(id) {
  const data = await obtenerEquipo(id);
  const activas = data.unidades.filter((u) => u.estado !== 'baja');
  if (data.borrador || activas.length === 0) {
    throw new ServiceError(404, 'La ficha del equipo no está publicada.');
  }
  const { historial, ...ficha } = data;
  return { ...ficha, unidades: activas };
}

export async function buscarUnidadPorCodigo(codigo) {
  return unidades.buscarPorCodigo(String(codigo || '').trim().toUpperCase());
}

// ---------- Equipos ----------

function limpiarEquipo(data) {
  return {
    nombre: String(data.nombre || '').trim(),
    marca: String(data.marca || '').trim(),
    modelo: String(data.modelo || '').trim(),
    categoria: data.categoria || '',
    descripcion: String(data.descripcion || '').trim(),
    accesorios: (data.accesorios || []).map((a) => String(a).trim()).filter(Boolean),
    fotos: (data.fotos || []).map((f) => String(f).trim()).filter(Boolean)
  };
}

// Validaciones del formulario y además que no se repita marca + modelo
async function validarEquipo(datos, borrador, excluirId) {
  const errors = validateEquipoData(datos, borrador, { categorias: CATEGORIAS, maxDescripcion: MAX_DESCRIPCION });
  if (!errors.marca && !errors.modelo && datos.marca && datos.modelo &&
      await equipos.existeMarcaModelo(datos.marca, datos.modelo, excluirId)) {
    errors.modelo = 'Ya existe un equipo con esta marca y modelo.';
  }
  return errors;
}

export async function crearEquipo(data, { borrador = false, almacen }) {
  const datos = limpiarEquipo(data);
  const errors = await validarEquipo(datos, borrador);
  if (hasErrors(errors)) throw new ServiceError(400, 'No se pudo guardar.', errors);

  const id = await transaccion((t) => equipos.crear(datos, {
    borrador,
    almacen: almacen || 'Almacén H-102',
    condiciones: CONDICIONES_INICIALES
  }, t));
  return equipos.buscarPorId(id);
}

export async function actualizarEquipo(id, data, { borrador = false }) {
  if (!(await equipos.buscarPorId(id))) throw new ServiceError(404, 'El equipo no existe.');
  const datos = limpiarEquipo(data);
  const errors = await validarEquipo(datos, borrador, id);
  if (hasErrors(errors)) throw new ServiceError(400, 'No se pudo guardar.', errors);
  await transaccion((t) => equipos.actualizar(id, datos, { borrador }, t));
  return equipos.buscarPorId(id);
}

export async function eliminarEquipo(id) {
  const equipo = await equipos.buscarPorId(id);
  if (!equipo) throw new ServiceError(404, 'El equipo no existe.');

  const propias = await unidades.listar(id);
  const prestadas = propias.filter((u) => u.estado === 'prestada');
  if (prestadas.length) {
    throw new ServiceError(409,
      'No se puede eliminar: ' + prestadas.length + ' unidad(es) están prestadas. Registra primero la devolución.');
  }
  // Con historial de préstamos o solicitudes no se borra (se perdería la
  // trazabilidad): se puede pasar a borrador o dar de baja sus unidades.
  const ids = new Set(propias.map((u) => u.id));
  const [conSolicitudes, todosPrestamos] = await Promise.all([
    solicitudes.listar({ equipoId: id }),
    prestamos.listar()
  ]);
  if (conSolicitudes.length || todosPrestamos.some((p) => ids.has(p.unidadId))) {
    throw new ServiceError(409,
      'No se puede eliminar: el equipo tiene préstamos o solicitudes registrados. Guárdalo como borrador o da de baja sus unidades.');
  }
  await transaccion((t) => equipos.eliminar(id, t));
}

export async function actualizarCondiciones(id, data) {
  const errors = {};
  const duracion = Number(data.duracionMaxima);
  const penalidad = Number(data.penalidadDia);
  if (!Number.isInteger(duracion) || duracion < 1 || duracion > 60) {
    errors.duracionMaxima = 'Ingresa un número entero de días entre 1 y 60.';
  }
  if (isEmpty(data.penalidadDia) || Number.isNaN(penalidad) || penalidad < 0) {
    errors.penalidadDia = 'Ingresa un monto mayor o igual a 0.';
  }
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa las condiciones.', errors);
  if (!(await equipos.buscarPorId(id))) throw new ServiceError(404, 'El equipo no existe.');

  await equipos.actualizarCondiciones(id, {
    duracionMaxima: duracion,
    requiereAutorizacion: Boolean(data.requiereAutorizacion),
    admiteRenovacion: Boolean(data.admiteRenovacion),
    penalidadDia: Math.round(penalidad * 100) / 100
  });
  return equipos.buscarPorId(id);
}

// ---------- Unidades ----------

export async function crearUnidad(equipoId, data) {
  const codigo = String(data.codigo || '').trim().toUpperCase();
  const errors = {};
  if (!isInventoryCode(codigo)) errors.codigo = 'Usa el formato INV-XXX-0000.';
  else if (await unidades.existeCodigo(codigo)) errors.codigo = 'Ese código ya está registrado.';
  if (isEmpty(data.ubicacion)) errors.ubicacion = 'Indica la ubicación.';
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa los datos de la unidad.', errors);
  if (!(await equipos.buscarPorId(equipoId))) throw new ServiceError(404, 'El equipo no existe.');

  return unidades.crear(equipoId, {
    codigo,
    ubicacion: String(data.ubicacion).trim(),
    observaciones: String(data.observaciones || '').trim()
  });
}

export async function actualizarUnidad(id, data) {
  const errors = {};
  if (isEmpty(data.ubicacion)) errors.ubicacion = 'Indica la ubicación.';
  if (hasErrors(errors)) throw new ServiceError(400, 'Revisa los datos de la unidad.', errors);
  if (!(await unidades.buscarPorId(id))) throw new ServiceError(404, 'La unidad no existe.');
  return unidades.actualizar(id, {
    ubicacion: String(data.ubicacion).trim(),
    observaciones: String(data.observaciones || '').trim()
  });
}

// Cambio manual de estado (disponible / mantenimiento / baja) con su motivo
export async function cambiarEstadoUnidad(id, { hacia, motivo }, encargadoId) {
  const unidad = await unidades.buscarPorId(id);
  if (!unidad) throw new ServiceError(404, 'La unidad no existe.');

  const errors = {};
  if (!(TRANSICIONES_UNIDAD[unidad.estado] || []).includes(hacia)) {
    errors.hacia = 'No se puede pasar de «' + ESTADOS_UNIDAD[unidad.estado] + '» a «' + (ESTADOS_UNIDAD[hacia] || hacia) + '».';
  }
  if (String(motivo || '').trim().length < 10) errors.motivo = 'Describe el motivo (mínimo 10 caracteres).';
  if (hasErrors(errors)) throw new ServiceError(400, 'No se pudo cambiar el estado.', errors);

  await transaccion((t) => unidades.cambiarEstado(id, hacia, {
    desde: unidad.estado, hacia, motivo: motivo.trim(), fecha: ahora(), encargadoId
  }, t));
  return unidades.buscarPorId(id);
}

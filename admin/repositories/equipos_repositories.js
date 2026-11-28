// admin/repositories/equipos_repositories.js
// HU-2 · Acceso a equipos (con sus fotos, accesorios y condiciones).
// Formato del seed: { id: 'e1', nombre, marca, modelo, categoria, descripcion,
//   fotos: [], accesorios: [], condiciones: {…}, almacen, borrador }
import {
  Equipo, EquipoFoto, Accesorio, Categoria, Almacen
} from '../models/index.js';
import { aId, deId } from '../../configs/ids.js';

const INCLUIR = [
  { model: Categoria, as: 'categoria' },
  { model: Almacen, as: 'almacen' },
  { model: EquipoFoto, as: 'fotos' },
  { model: Accesorio, as: 'accesorios' }
];

export function aEquipo(e) {
  if (!e) return null;
  return {
    id: aId('e', e.id),
    nombre: e.nombre,
    marca: e.marca || '',
    modelo: e.modelo || '',
    categoria: e.categoria?.nombre || '',
    descripcion: e.descripcion || '',
    fotos: [...(e.fotos || [])].sort((a, b) => a.orden - b.orden).map((f) => f.url),
    accesorios: [...(e.accesorios || [])].sort((a, b) => a.id - b.id).map((a) => a.nombre),
    condiciones: {
      duracionMaxima: e.duracion_maxima,
      requiereAutorizacion: e.requiere_autorizacion,
      admiteRenovacion: e.admite_renovacion,
      penalidadDia: Number(e.penalidad_dia)
    },
    almacen: e.almacen?.nombre || '',
    borrador: e.borrador
  };
}

export async function listar() {
  const filas = await Equipo.findAll({ include: INCLUIR, order: [['id', 'ASC']] });
  return filas.map(aEquipo);
}

export async function buscarPorId(id) {
  const n = deId(id);
  return n ? aEquipo(await Equipo.findByPk(n, { include: INCLUIR })) : null;
}

// ¿Otro equipo con la misma marca y modelo? (sin distinguir mayúsculas)
export async function existeMarcaModelo(marca, modelo, excluirId = null) {
  const filas = await Equipo.findAll({ attributes: ['id', 'marca', 'modelo'] });
  return filas.some((e) =>
    e.id !== deId(excluirId) && e.marca && e.modelo &&
    e.marca.toLowerCase() === marca.toLowerCase() &&
    e.modelo.toLowerCase() === modelo.toLowerCase());
}

// Un borrador puede no tener categoría todavía
async function idCategoria(nombre, t) {
  if (!nombre) return null;
  const [c] = await Categoria.findOrCreate({ where: { nombre }, transaction: t });
  return c.id;
}

async function idAlmacen(nombre, t) {
  const [a] = await Almacen.findOrCreate({ where: { nombre }, transaction: t });
  return a.id;
}

// Reemplaza las fotos y los accesorios del equipo por los de la lista
async function guardarListas(equipoId, { fotos, accesorios }, t) {
  await EquipoFoto.destroy({ where: { equipo_id: equipoId }, transaction: t });
  await Accesorio.destroy({ where: { equipo_id: equipoId }, transaction: t });
  if (fotos.length) {
    await EquipoFoto.bulkCreate(fotos.map((url, i) => ({ equipo_id: equipoId, url, orden: i + 1 })), { transaction: t });
  }
  if (accesorios.length) {
    await Accesorio.bulkCreate(accesorios.map((nombre) => ({ equipo_id: equipoId, nombre })), { transaction: t });
  }
}

// datos = { nombre, marca, modelo, categoria, descripcion, fotos, accesorios }
export async function crear(datos, { borrador, almacen, condiciones }, t) {
  const e = await Equipo.create({
    nombre: datos.nombre,
    marca: datos.marca || null,
    modelo: datos.modelo || null,
    descripcion: datos.descripcion || null,
    duracion_maxima: condiciones.duracionMaxima,
    requiere_autorizacion: condiciones.requiereAutorizacion,
    admite_renovacion: condiciones.admiteRenovacion,
    penalidad_dia: condiciones.penalidadDia,
    borrador,
    categoria_id: await idCategoria(datos.categoria, t),
    almacen_id: await idAlmacen(almacen, t)
  }, { transaction: t });
  await guardarListas(e.id, datos, t);
  return aId('e', e.id);
}

export async function actualizar(id, datos, { borrador }, t) {
  const n = deId(id);
  await Equipo.update({
    nombre: datos.nombre,
    marca: datos.marca || null,
    modelo: datos.modelo || null,
    descripcion: datos.descripcion || null,
    borrador,
    categoria_id: await idCategoria(datos.categoria, t)
  }, { where: { id: n }, transaction: t });
  await guardarListas(n, datos, t);
}

export async function actualizarCondiciones(id, c) {
  await Equipo.update({
    duracion_maxima: c.duracionMaxima,
    requiere_autorizacion: c.requiereAutorizacion,
    admite_renovacion: c.admiteRenovacion,
    penalidad_dia: c.penalidadDia
  }, { where: { id: deId(id) } });
}

// Borra el equipo y, en cascada (ver la migración), sus unidades, fotos,
// accesorios e historial
export async function eliminar(id, t) {
  await Equipo.destroy({ where: { id: deId(id) }, transaction: t });
}

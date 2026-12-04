// admin/repositories/usuarios_repositories.js
// HU-1 / HU-7 · Acceso a usuarios, estudiantes y encargados.
// Devuelve los usuarios con el mismo formato que tenían en el seed (sin la
// contraseña): { id: 'u3', rol, nombres, apellidos, correo, estado, … }
import {
  Usuario, Perfil, Estudiante, Encargado, Carrera, Almacen
} from '../models/index.js';
import RepositoryBase from './RepositoryBase.js';
import { aId, deId } from '../../configs/ids.js';

// Un repositorio base por cada modelo que se consulta o modifica aquí
const almacenRepo = new RepositoryBase(Almacen);
const carreraRepo = new RepositoryBase(Carrera);
const encargadoRepo = new RepositoryBase(Encargado);
const estudianteRepo = new RepositoryBase(Estudiante);
const perfilRepo = new RepositoryBase(Perfil);
const usuarioRepo = new RepositoryBase(Usuario);

const INCLUIR = [
  { model: Perfil, as: 'perfil' },
  { model: Estudiante, as: 'estudiante', include: [{ model: Carrera, as: 'carrera' }] },
  { model: Encargado, as: 'encargado', include: [{ model: Almacen, as: 'almacen' }] }
];

// Fila de usuarios (con su estudiante o encargado) -> formato del seed
export function aUsuario(u) {
  if (!u) return null;
  const base = { id: aId('u', u.id), rol: u.perfil.nombre, correo: u.correo, estado: u.estado };
  if (u.estudiante) {
    const e = u.estudiante;
    return {
      ...base,
      nombres: e.nombres,
      apellidos: e.apellidos,
      carrera: e.carrera?.nombre || '',
      ciclo: e.ciclo,
      codigo: e.codigo || '',
      celular: e.celular || '',
      deuda: Number(e.deuda) || 0
    };
  }
  const m = u.encargado;
  return {
    ...base,
    nombres: m?.nombres || '',
    apellidos: m?.apellidos || '',
    almacen: m?.almacen?.nombre || '',
    anexo: m?.anexo || ''
  };
}

// ---------- Lecturas ----------

export async function buscarPorId(id) {
  return aUsuario(await usuarioRepo.findById(deId(id), { include: INCLUIR }));
}

// Con la contraseña cifrada: solo para el login y el cambio de contraseña
export async function buscarConPassword(correo) {
  const u = await usuarioRepo.findOne({ where: { correo }, include: INCLUIR });
  return u ? { usuario: aUsuario(u), password: u.password } : null;
}

export async function existeCorreo(correo) {
  return (await usuarioRepo.count({ where: { correo } })) > 0;
}

export async function listarEstudiantes() {
  const filas = await usuarioRepo.findAll({
    include: [
      { model: Perfil, as: 'perfil', where: { nombre: 'estudiante' } },
      { model: Estudiante, as: 'estudiante', required: true, include: [{ model: Carrera, as: 'carrera' }] }
    ],
    order: [['id', 'ASC']]
  });
  return filas.map(aUsuario);
}

// Nombre corto de los encargados ("Elena Rivas") por id de encargado
export async function nombresEncargados() {
  const filas = await encargadoRepo.findAll({ attributes: ['id', 'nombres', 'apellidos'] });
  return Object.fromEntries(filas.map((m) => [m.id, m.nombres.split(' ')[0] + ' ' + m.apellidos.split(' ')[0]]));
}

// ---------- Escrituras ----------

// cuenta = { correo, passwordCifrada, rol, estado, nombres, apellidos,
//            carrera, ciclo  (estudiante) | almacen, anexo (encargado) }
// El estudiante o encargado se guarda con el mismo id que su usuario.
export async function crear(cuenta, t) {
  const perfil = await perfilRepo.findOne({ where: { nombre: cuenta.rol }, transaction: t });
  const u = await usuarioRepo.create({
    correo: cuenta.correo,
    password: cuenta.passwordCifrada,
    estado: cuenta.estado,
    perfil_id: perfil.id
  }, { transaction: t });

  if (cuenta.rol === 'estudiante') {
    const [carrera] = await carreraRepo.findOrCreate({ where: { nombre: cuenta.carrera }, transaction: t });
    await estudianteRepo.create({
      id: u.id,
      nombres: cuenta.nombres,
      apellidos: cuenta.apellidos,
      ciclo: cuenta.ciclo,
      carrera_id: carrera.id,
      usuario_id: u.id
    }, { transaction: t });
  } else {
    const [almacen] = await almacenRepo.findOrCreate({ where: { nombre: cuenta.almacen }, transaction: t });
    await encargadoRepo.create({
      id: u.id,
      nombres: cuenta.nombres,
      apellidos: cuenta.apellidos,
      anexo: cuenta.anexo || null,
      almacen_id: almacen.id,
      usuario_id: u.id
    }, { transaction: t });
  }
  return u.id;
}

// Datos editables de "Mi cuenta" (el correo no se edita)
export async function actualizarPerfil(id, datos, t) {
  const n = deId(id);
  const u = await usuarioRepo.findById(n, { include: INCLUIR, transaction: t });
  if (u.estudiante) {
    const [carrera] = await carreraRepo.findOrCreate({ where: { nombre: datos.carrera }, transaction: t });
    await u.estudiante.update({
      nombres: datos.nombres,
      apellidos: datos.apellidos,
      carrera_id: carrera.id,
      ciclo: datos.ciclo,
      celular: datos.celular || null
    }, { transaction: t });
  } else {
    await u.encargado.update({
      nombres: datos.nombres,
      apellidos: datos.apellidos,
      anexo: datos.anexo || null
    }, { transaction: t });
  }
  return buscarPorId(n);
}

export async function actualizarPassword(id, passwordCifrada) {
  await usuarioRepo.update(
    { password: passwordCifrada, reset_token: null, reset_expira: null },
    { where: { id: deId(id) } }
  );
}

export async function guardarResetToken(id, token, expira) {
  await usuarioRepo.update({ reset_token: token, reset_expira: expira }, { where: { id: deId(id) } });
}

export async function buscarPorResetToken(token) {
  const u = await usuarioRepo.findOne({ where: { reset_token: token } });
  return u ? { id: aId('u', u.id), expira: u.reset_expira } : null;
}

export async function cambiarEstado(id, estado, t) {
  await usuarioRepo.update({ estado }, { where: { id: deId(id) }, transaction: t });
}

// Deuda del estudiante (HU-5 la aumenta con las penalidades y la baja con los pagos)
export async function cambiarDeuda(id, deuda, t) {
  await estudianteRepo.update({ deuda }, { where: { id: deId(id) }, transaction: t });
}

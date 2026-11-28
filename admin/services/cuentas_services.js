// admin/services/cuentas_services.js
// HU-1 · Mi cuenta: datos personales, cambio y recuperación de contraseña.
// (El inicio de sesión y el registro están en website/services.js.)
import { randomBytes } from 'crypto';
import * as usuarios from '../repositories/usuarios_repositories.js';
import { cifrarPassword, verificarPassword } from '../../configs/password.js';
import { ServiceError } from '../../configs/helpers.js';
import { ahora } from '../../configs/ids.js';
import {
  hasErrors, isEmpty, isCellphone, isAnexo, isStrongPassword, PASSWORD_RULE
} from '../../src/shared/validators.js';
import { CARRERAS, CICLOS } from '../../src/shared/constants.js';

const MINUTOS_ENLACE = 60;

export async function obtenerPerfil(userId) {
  const u = await usuarios.buscarPorId(userId);
  if (!u) throw new ServiceError(404, 'Usuario no encontrado.');
  return u;
}

export async function actualizarPerfil(userId, data) {
  const actual = await obtenerPerfil(userId);
  const errors = {};
  if (isEmpty(data.nombres)) errors.nombres = 'Ingresa tus nombres.';
  if (isEmpty(data.apellidos)) errors.apellidos = 'Ingresa tus apellidos.';

  const cambios = { nombres: String(data.nombres || '').trim(), apellidos: String(data.apellidos || '').trim() };

  if (actual.rol === 'estudiante') {
    if (!CARRERAS.includes(data.carrera)) errors.carrera = 'Selecciona tu carrera.';
    if (!CICLOS.includes(Number(data.ciclo))) errors.ciclo = 'Selecciona tu ciclo.';
    const celular = String(data.celular || '').replace(/\s/g, '');
    if (celular && !isCellphone(celular)) errors.celular = 'El celular debe tener 9 dígitos y empezar con 9.';
    Object.assign(cambios, { carrera: data.carrera, ciclo: Number(data.ciclo), celular });
  } else {
    if (!isAnexo(data.anexo)) errors.anexo = 'Ingresa un anexo válido de 4 dígitos.';
    cambios.anexo = String(data.anexo || '').trim();
  }

  if (hasErrors(errors)) throw new ServiceError(400, 'Datos inválidos.', errors);
  return usuarios.actualizarPerfil(userId, cambios);
}

export async function cambiarPassword(userId, { actual, nueva, confirmar }) {
  const errors = {};
  if (isEmpty(actual)) errors.actual = 'Ingresa tu contraseña actual.';
  if (!isStrongPassword(nueva)) errors.nueva = PASSWORD_RULE;
  if (isEmpty(confirmar) || nueva !== confirmar) errors.confirmar = 'Las contraseñas no coinciden.';
  if (hasErrors(errors)) throw new ServiceError(400, 'Datos inválidos.', errors);

  const u = await obtenerPerfil(userId);
  const guardado = await usuarios.buscarConPassword(u.correo);
  if (!verificarPassword(actual, guardado.password)) {
    throw new ServiceError(401, 'La contraseña actual es incorrecta.', { actual: 'La contraseña actual es incorrecta.' });
  }
  if (actual === nueva) {
    throw new ServiceError(400, 'La nueva contraseña debe ser distinta de la actual.', { nueva: 'Debe ser distinta de la actual.' });
  }
  await usuarios.actualizarPassword(userId, cifrarPassword(nueva));
}

// ---------- Recuperación de contraseña ----------
// El envío real de correos está fuera del alcance del Tema 7: el servidor
// genera el token del enlace (válido 60 minutos) y lo devuelve para que la
// interfaz simule que el estudiante abrió el enlace del correo.

export async function solicitarRecuperacion(correo) {
  const email = String(correo || '').trim().toLowerCase();
  const encontrado = email ? await usuarios.buscarConPassword(email) : null;
  if (!encontrado) throw new ServiceError(404, 'No encontramos una cuenta asociada a ese correo.');

  const token = randomBytes(24).toString('hex');
  const expira = new Date(Date.now() + MINUTOS_ENLACE * 60000);
  await usuarios.guardarResetToken(encontrado.usuario.id, token, expira);
  return { correo: encontrado.usuario.correo, token };
}

export async function restablecerPassword({ token, nueva, confirmar }) {
  const errors = {};
  if (!isStrongPassword(nueva)) errors.nueva = PASSWORD_RULE;
  if (isEmpty(confirmar) || nueva !== confirmar) errors.confirmar = 'Las contraseñas no coinciden.';
  if (hasErrors(errors)) throw new ServiceError(400, 'Datos inválidos.', errors);

  const registro = token ? await usuarios.buscarPorResetToken(String(token)) : null;
  if (!registro || String(registro.expira).replace(' ', 'T') < ahora()) {
    throw new ServiceError(410, 'El enlace expiró. Solicita uno nuevo.');
  }
  await usuarios.actualizarPassword(registro.id, cifrarPassword(nueva));
}

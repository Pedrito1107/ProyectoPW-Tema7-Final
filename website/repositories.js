// website/repositories.js
// Acceso a datos de las cuentas para el inicio de sesión y el registro (HU-1).
// Usa el repositorio de usuarios (admin/repositories/usuarios_repositories.js);
// las contraseñas están cifradas (configs/password.js).
//
// Cada cuenta tiene:
//  - username / role / blocked: lo que usa el login
//  - user: los datos del perfil que reciben las vistas en window.USER (sin contraseña)

import * as usuarios from '../admin/repositories/usuarios_repositories.js';
import { transaccion } from '../admin/repositories/transaccion.js';
import { cifrarPassword, verificarPassword } from '../configs/password.js';

function aCuenta(user) {
  return {
    username: user.correo,
    role: user.rol === 'encargado' ? 'manager' : 'student',
    blocked: user.estado === 'bloqueado',
    user
  };
}

export async function buscarPorCredenciales(username, password) {
  const correo = String(username || '').trim().toLowerCase();
  const encontrado = await usuarios.buscarConPassword(correo);
  if (!encontrado || !verificarPassword(password, encontrado.password)) return null;
  return aCuenta(encontrado.usuario);
}

export async function existeCorreo(correo) {
  return usuarios.existeCorreo(correo);
}

// cuenta = { username, password, user: { rol, nombres, apellidos, estado,
//   carrera, ciclo (estudiante) | almacen, anexo (encargado) } }
// El usuario y su estudiante o encargado se guardan juntos (transacción).
export async function agregar(cuenta) {
  const { user } = cuenta;
  const id = await transaccion((t) => usuarios.crear({
    ...user,
    correo: cuenta.username,
    passwordCifrada: cifrarPassword(cuenta.password)
  }, t));
  return aCuenta(await usuarios.buscarPorId(id));
}

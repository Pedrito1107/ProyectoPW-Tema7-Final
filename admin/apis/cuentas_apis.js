// admin/apis/cuentas_apis.js
// HU-1 · Mi cuenta y recuperación de contraseña.
import * as servicio from '../services/cuentas_services.js';
import { restriccionDe } from '../services/solicitudes_services.js';
import { conResumen } from '../services/usuarios_services.js';
import { api } from '../../configs/helpers.js';

// GET /api/v1/cuenta
export const perfil = api((req) => servicio.obtenerPerfil(req.session.user.id));

// PUT /api/v1/cuenta · también actualiza el usuario de la sesión (window.USER)
export const actualizar = api(async (req) => {
  let user = await servicio.actualizarPerfil(req.session.user.id, req.body || {});
  if (user.rol === 'estudiante') user = await conResumen(user);
  req.session.user = user;
  return user;
}, { message: 'Datos actualizados correctamente.' });

// PUT /api/v1/cuenta/password
export const cambiarPassword = api(
  (req) => servicio.cambiarPassword(req.session.user.id, req.body || {}),
  { message: 'Contraseña actualizada correctamente.' }
);

// GET /api/v1/cuenta/restriccion · ¿el estudiante puede solicitar? (HU-3)
export const restriccion = api((req) => restriccionDe(req.session.user.id));

// POST /api/v1/recuperacion
export const solicitarRecuperacion = api((req) => servicio.solicitarRecuperacion(req.body?.correo));

// POST /api/v1/recuperacion/restablecer
export const restablecer = api(
  (req) => servicio.restablecerPassword(req.body || {}),
  { message: 'Contraseña restablecida.' }
);

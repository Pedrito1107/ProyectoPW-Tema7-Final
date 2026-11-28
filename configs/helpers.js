// configs/helpers.js

// ---------- APIs ----------

// Error de negocio con su código HTTP (400 datos inválidos, 404 no existe,
// 409 conflicto…). `fields` lleva los errores por campo del formulario.
export class ServiceError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

// Respuesta correcta con el formato de las APIs de la plantilla
export function responder(res, data, message = 'OK', status = 200) {
  return res.status(status).json({ success: true, message, data, error: null });
}

// Respuesta de error: ServiceError con su código; cualquier otro error, 500
export function responderError(res, error) {
  if (error instanceof ServiceError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      data: null,
      error: error.message,
      errors: error.fields
    });
  }
  console.error(error);
  return res.status(500).json({
    success: false,
    message: 'Ocurrió un error en el servidor. Inténtalo de nuevo.',
    data: null,
    error: process.env.NODE_ENV === 'production' ? null : error.message,
    errors: {}
  });
}

// Envuelve un manejador async: lo que devuelve es la respuesta (200) y si lanza
// un error se responde con responderError. Ejemplo:
//   export const listar = api(async (req) => servicio.listar(req.query));
export function api(fn, { status = 200, message = 'OK' } = {}) {
  return async (req, res) => {
    try {
      const data = await fn(req, res);
      return responder(res, data, message, status);
    } catch (error) {
      return responderError(res, error);
    }
  };
}

// Usuario de la sesión listo para escribirse en la vista como window.USER.
// Nunca incluye la contraseña, y escapa "<" para que el JSON no pueda
// cerrar la etiqueta <script> donde se inserta.
export function usuarioParaVista(session) {
  const usuario = session?.user && session.user.rol ? session.user : null;
  let publico = null;
  if (usuario) {
    const { password, ...resto } = usuario;
    publico = resto;
  }
  return JSON.stringify(publico).replace(/</g, '\\u003c');
}

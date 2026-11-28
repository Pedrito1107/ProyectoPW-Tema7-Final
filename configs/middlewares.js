// configs/middlewares.js
// Filtros que se ejecutan antes de cada ruta: 404, sesión para las vistas,
// protección por rol de las vistas (soloStudent / soloManager) y de las APIs
// (apiEstudiante / apiEncargado / apiLogueado) y base de datos (requiereDb).
import { dbConfigurada } from './database.js'

/**
 * Middleware para manejar errores 404
 * Si es una petición API (empieza con /api) devuelve JSON
 * Si es una petición web normal devuelve la vista 404
 */
export function notFoundHandler(req, res) {
  // Verificar si es una petición a la API
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      message: 'Recurso no encontrado',
      data: null,
      error: 'Error 404'
    });
  }
  
  // Para peticiones no-API (y solo GET) renderizar vista 404
  if (req.method === 'GET') {
    return res.status(404).render('404', {
      title: 'Página no encontrada',
      message: 'La página que buscas no existe.'
    });
  }
  
  // Para otros métodos HTTP en rutas no-API
  return res.status(404).json({
    success: false,
    message: 'Recurso no encontrado',
    data: null,
    error: 'Error 404'
  });
}

export function viewSession(req, res, next) {
  res.locals.session = req.session;
  res.locals.user = req.session?.user || null;
  res.locals.isAuthenticated = !!req.session?.user?.id;

  next();
}

// ========================================
// PROYECTO · PRÉSTAMO DE EQUIPOS
// ========================================


// Sesión del proyecto completa: con usuario del seed (tiene "rol").
// Las sesiones creadas por el login anterior no lo tienen y se tratan
// como "sin sesión" (hay que volver a iniciar sesión).
function tieneSesion(req) {
  return Boolean(req.session?.username && req.session?.user?.rol)
}

// CON SESIÓN -> A SU PANEL (login, registro y recuperación)
export function redirigirSiLogueado(req, res, next) {
  const role = req.session?.role
  if (tieneSesion(req) && (role === 'student' || role === 'manager')) {
    return res.redirect('/' + role)
  }
  next()
}

// SOLO ESTUDIANTE
export function soloStudent(req, res, next) {
  const role = req.session?.role
  // No ha iniciado sesión -> al inicio de sesión (y luego vuelve aquí)
  if (!tieneSesion(req)) {
    return res.redirect('/public/login?next=' + encodeURIComponent(req.originalUrl))
  }
  // Sí inició sesión, pero no es estudiante
  if (role != 'student') {
    return res.status(403).render('403', {
      title: 'Acceso no autorizado',
      message: 'No tienes permiso para acceder al área de estudiantes.',
      statusCode: 403
    })

  }
  next()
}

// ---------- APIs (responden JSON en lugar de redirigir) ----------

function jsonError(res, status, message) {
  return res.status(status).json({ success: false, message, data: null, error: message, errors: {} })
}

// Sin base de datos configurada (.env) las APIs no pueden responder
export function requiereDb(req, res, next) {
  if (!dbConfigurada) {
    return jsonError(res, 503, 'La base de datos no está configurada: completa el archivo .env (ver docs/supabase.md).')
  }
  next()
}

export function apiLogueado(req, res, next) {
  if (!tieneSesion(req)) return jsonError(res, 401, 'Tu sesión terminó. Vuelve a iniciar sesión.')
  next()
}

export function apiEstudiante(req, res, next) {
  if (!tieneSesion(req)) return jsonError(res, 401, 'Tu sesión terminó. Vuelve a iniciar sesión.')
  if (req.session.role !== 'student') return jsonError(res, 403, 'Esta acción es solo para estudiantes.')
  next()
}

export function apiEncargado(req, res, next) {
  if (!tieneSesion(req)) return jsonError(res, 401, 'Tu sesión terminó. Vuelve a iniciar sesión.')
  if (req.session.role !== 'manager') return jsonError(res, 403, 'Esta acción es solo para el encargado del almacén.')
  next()
}

// SOLO ENCARGADO
export function soloManager(req, res, next) {
  const role = req.session?.role
  // No ha iniciado sesión -> al inicio de sesión (y luego vuelve aquí)
  if (!tieneSesion(req)) {
    return res.redirect('/public/login?next=' + encodeURIComponent(req.originalUrl))
  }
  // Sí inició sesión, pero no es encargado
  if (role != 'manager') {
    return res.status(403).render('403', {
      title: 'Acceso no autorizado',
      message: 'No tienes permiso para acceder al área de encargados.',
      statusCode: 403
    })
  }
  next()
}
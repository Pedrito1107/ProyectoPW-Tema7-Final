// src/services/authService.js
// HU-1 · Cuenta y acceso. La sesión, el registro, "Mi cuenta" y la
// recuperación de contraseña se resuelven en el servidor (API REST).
// Aquí se valida el formulario antes de enviarlo (el servidor lo vuelve a validar).

import { apiGet, apiPost, apiPut, ServiceError } from './api.js'
import {
  validateStudentRegistration,
  validateManagerRegistration,
  hasErrors,
  isEmpty
} from '../shared/validators.js'

// ---------- Sesión ----------

// La sesión la maneja el servidor (POST /login): cada página la recibe en
// window.USER (null si no hay sesión).
export function getSessionUser() {
  if (typeof window !== 'undefined' && window.USER) return window.USER
  return null
}

// Inicio de sesión: lo valida el servidor (POST /login, website/services.js),
// que crea la sesión y cuenta los intentos fallidos.
// Devuelve { redirect, aviso } · lanza ServiceError 400 / 401 / 429 / 503;
// en 401 y 429 el error trae `intentosRestantes` y `minutos`.
export async function login(correo, password, next = '', remember = false) {
  const fields = {}
  if (isEmpty(correo)) fields.correo = 'Ingresa tu correo institucional.'
  if (isEmpty(password)) fields.password = 'Ingresa tu contraseña.'
  if (hasErrors(fields)) throw new ServiceError(400, 'Completa todos los campos.', fields)

  let res
  try {
    res = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: correo, password, next, remember })
    })
  } catch {
    throw new ServiceError(503, 'No pudimos conectar con el servidor. Inténtalo de nuevo.')
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new ServiceError(res.status, body.message || 'No se pudo iniciar sesión.')
    err.intentosRestantes = body.data?.intentosRestantes ?? null
    err.minutos = body.data?.minutos ?? 0
    throw err
  }
  return body.data
}

// La sesión vive en el servidor: /logout-project la destruye
export async function logout() {}

// ---------- Registro ----------

export async function registerStudent(data) {
  const errors = validateStudentRegistration(data)
  if (hasErrors(errors)) throw new ServiceError(400, 'Datos inválidos.', errors)
  return apiPost('/api/v1/usuarios', { ...data, rol: 'estudiante' })
}

export async function registerManager(data) {
  const errors = validateManagerRegistration(data)
  if (hasErrors(errors)) throw new ServiceError(400, 'Datos inválidos.', errors)
  return apiPost('/api/v1/usuarios', { ...data, rol: 'encargado' })
}

// ---------- Mi cuenta ----------
// El usuario es siempre el de la sesión (el servidor no acepta otro id).

export async function updateProfile(_userId, data) {
  const user = await apiPut('/api/v1/cuenta', data)
  if (typeof window !== 'undefined') window.USER = user
  return user
}

export async function changePassword(_userId, actual, nueva, confirmar) {
  await apiPut('/api/v1/cuenta/password', { actual, nueva, confirmar })
}

// ---------- Recuperación de contraseña ----------
// No se envían correos reales (fuera de alcance): el servidor genera el token
// del enlace y la interfaz simula que el estudiante lo abrió.

const RESET_KEY = 'almacen.resetToken'

export async function requestPasswordReset(correo) {
  const { correo: email, token } = await apiPost('/api/v1/recuperacion', { correo })
  try {
    sessionStorage.setItem(RESET_KEY, token)
  } catch {
    // sin almacenamiento: el paso siguiente pedirá solicitar otro enlace
  }
  return { correo: email }
}

export async function resetPassword(nueva, confirmar) {
  let token = null
  try {
    token = sessionStorage.getItem(RESET_KEY)
  } catch {
    token = null
  }
  if (!token) throw new ServiceError(410, 'El enlace expiró. Solicita uno nuevo.')
  await apiPost('/api/v1/recuperacion/restablecer', { token, nueva, confirmar })
  try {
    sessionStorage.removeItem(RESET_KEY)
  } catch {
    // nada que limpiar
  }
}

// ---------- Restricción para solicitar (HU-3) ----------

// null si el estudiante puede solicitar; si no, { bloqueada, deuda, prestamo }
export async function restriccion() {
  return apiGet('/api/v1/cuenta/restriccion')
}

// src/services/api.js
// Llamadas a la API REST del servidor (Entrega 2). Reemplaza a db.js, que en
// la Entrega 1 guardaba los datos en localStorage.
// Las respuestas tienen la forma { success, message, data, errors }: estas
// funciones devuelven `data` o lanzan ServiceError con el código HTTP, el
// mensaje y los errores por campo, igual que hacían los servicios antes.

export class ServiceError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

// { carrera: '', page: 2 } -> "?page=2" (sin los valores vacíos)
function query(params = {}) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') q.set(k, v)
  })
  const texto = q.toString()
  return texto ? '?' + texto : ''
}

async function pedir(metodo, url, body) {
  let res
  try {
    res = await fetch(url, {
      method: metodo,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin'
    })
  } catch {
    throw new ServiceError(503, 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.')
  }
  const json = await res.json().catch(() => null)
  if (!res.ok || !json?.success) {
    throw new ServiceError(res.status, json?.message || 'Ocurrió un error en el servidor.', json?.errors || {})
  }
  // Después de guardar algo se avisa a la página (p. ej. los contadores del
  // menú del encargado se vuelven a pedir)
  if (metodo !== 'GET' && typeof window !== 'undefined') {
    window.dispatchEvent(new Event(DATOS_ACTUALIZADOS))
  }
  return json.data
}

export const DATOS_ACTUALIZADOS = 'almacen:datos-actualizados'

export const apiGet = (url, params) => pedir('GET', url + query(params))
export const apiPost = (url, body = {}) => pedir('POST', url, body)
export const apiPut = (url, body = {}) => pedir('PUT', url, body)
export const apiDelete = (url) => pedir('DELETE', url)

// Para las URL: "PRE-2026-0331", "e1"…
export const seg = (valor) => encodeURIComponent(String(valor))

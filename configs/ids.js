// configs/ids.js
// Conversión entre los ids de la base de datos (enteros) y los ids que usa la
// interfaz desde la Entrega 1 (texto con prefijo, como en el seed): el
// estudiante 3 es 'u3', el equipo 1 es 'e1', la unidad 30 es 'n30'.
// Así las URL (/student/equipos/e1) y el front no cambian.
//
// Prefijos: u usuario · e equipo · n unidad · h historial · c curso
//           r reserva · w lista de espera · b bloqueo

export const aId = (prefijo, n) => (n === null || n === undefined ? null : prefijo + n);

// 'e1' -> 1 · 1 -> 1 · 'abc' / null -> null
export function deId(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(String(valor).replace(/^[a-z]+/i, ''));
  return Number.isInteger(n) && n > 0 ? n : null;
}

// ---------- Fechas ----------
// Las columnas TIMESTAMP no tienen zona horaria y guardan la hora de Lima;
// se leen como texto "YYYY-MM-DD HH:mm:ss" (ver configs/database.js).

// Fecha y hora actual en Lima: "2026-09-14T08:05:00"
export function ahora() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Lima',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).format(new Date()).replace(' ', 'T');
}

// Valor leído de la base -> "YYYY-MM-DDTHH:mm:ss" (o null)
export function fechaHora(valor) {
  if (!valor) return null;
  return String(valor).replace(' ', 'T').slice(0, 19);
}

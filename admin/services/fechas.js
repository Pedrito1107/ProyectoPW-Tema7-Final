// admin/services/fechas.js
// Fechas YYYY-MM-DD usadas por los servicios. "Hoy" en el proyecto es
// FECHA_CORTE (src/shared/constants.js): los datos de prueba están fechados
// alrededor de ese día y todas las historias lo usan como referencia.
import { FECHA_CORTE } from '../../src/shared/constants.js';

export const HOY = FECHA_CORTE;

const pad = (n) => String(n).padStart(2, '0');

export function aFecha(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function aIso(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

export function sumarDias(iso, n) {
  const d = aFecha(iso);
  d.setDate(d.getDate() + n);
  return aIso(d);
}

// Días de diferencia: 14 -> 16 = 2 (negativo si hasta es anterior)
export function diasEntre(desde, hasta) {
  return Math.round((aFecha(hasta) - aFecha(desde)) / 86400000);
}

// Días contando ambos extremos: 16 -> 18 = 3
export function diasDelRango(desde, hasta) {
  return diasEntre(desde, hasta) + 1;
}

export function seSolapan(aDesde, aHasta, bDesde, bHasta) {
  return aDesde <= bHasta && bDesde <= aHasta;
}

export function esDomingo(iso) {
  return aFecha(iso).getDay() === 0;
}

export function esFechaValida(iso) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(iso || '')) && aIso(aFecha(iso)) === iso;
}

export function listarDias(desde, hasta) {
  const dias = [];
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) dias.push(f);
  return dias;
}

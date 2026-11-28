// configs/password.js
// Contraseñas cifradas (requerimiento no funcional del Tema 7).
// Se usa scrypt, que viene con Node (crypto), así no hace falta otra
// dependencia. Formato guardado en usuarios.password:  scrypt$<sal>$<hash>
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';

const LARGO = 64;

export function cifrarPassword(password) {
  const sal = randomBytes(16).toString('hex');
  const hash = scryptSync(String(password), sal, LARGO).toString('hex');
  return `scrypt$${sal}$${hash}`;
}

export function verificarPassword(password, guardado) {
  const [algoritmo, sal, hash] = String(guardado || '').split('$');
  if (algoritmo !== 'scrypt' || !sal || !hash) return false;
  const esperado = Buffer.from(hash, 'hex');
  const calculado = scryptSync(String(password), sal, esperado.length);
  return timingSafeEqual(esperado, calculado);
}

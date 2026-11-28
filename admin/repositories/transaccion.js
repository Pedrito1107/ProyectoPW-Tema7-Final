// admin/repositories/transaccion.js
// Ejecuta varias escrituras como una sola: o se guardan todas o ninguna.
// Ejemplo (registrar una entrega): crear el préstamo, marcar la unidad como
// prestada y la solicitud como entregada. Los repositorios reciben `t` y lo
// pasan a Sequelize ({ transaction: t }).
import sequelize from '../../configs/database.js';

export function transaccion(fn) {
  return sequelize.transaction((t) => fn(t));
}

// admin/repositories/RepositoryBase.js
// Clase base de los repositorios, como en el patrón de clase.
// Cada repositorio crea una instancia por modelo de Sequelize
//   (const equipoRepo = new RepositoryBase(Equipo))
// y usa estas operaciones comunes (CRUD) en lugar de llamar al modelo
// directamente. Así todo el acceso a la base de datos pasa por un solo lugar.
// Las opciones son las mismas de Sequelize: where, include, order,
// attributes y transaction (para las escrituras en una transacción).

export default class RepositoryBase {
  constructor(model) {
    this.model = model;
  }

  // ---------- Lecturas ----------

  findAll(options = {}) {
    return this.model.findAll(options);
  }

  findById(id, options = {}) {
    if (id === null || id === undefined) return Promise.resolve(null);
    return this.model.findByPk(id, options);
  }

  findOne(options = {}) {
    return this.model.findOne(options);
  }

  count(options = {}) {
    return this.model.count(options);
  }

  // ---------- Escrituras ----------

  create(data, options = {}) {
    return this.model.create(data, options);
  }

  bulkCreate(rows, options = {}) {
    return this.model.bulkCreate(rows, options);
  }

  // Devuelve [fila, creada]: busca por `where` y, si no existe, la crea
  findOrCreate(options) {
    return this.model.findOrCreate(options);
  }

  // options.where indica qué filas se actualizan
  update(data, options) {
    return this.model.update(data, options);
  }

  // options.where indica qué filas se eliminan
  delete(options) {
    return this.model.destroy(options);
  }
}

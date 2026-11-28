// admin/models/categoria.js · tabla categorias (HU-2)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Categoria = sequelize.define('Categoria', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  nombre: {
    type: DataTypes.STRING(40),
    allowNull: false,
    unique: true
  }
}, {
  tableName: 'categorias',
  timestamps: false
});

export default Categoria;

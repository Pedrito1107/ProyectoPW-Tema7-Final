// admin/models/almacen.js · tabla almacenes (HU-1 / HU-2)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Almacen = sequelize.define('Almacen', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  nombre: {
    type: DataTypes.STRING(60),
    allowNull: false,
    unique: true
  }
}, {
  tableName: 'almacenes',
  timestamps: false
});

export default Almacen;

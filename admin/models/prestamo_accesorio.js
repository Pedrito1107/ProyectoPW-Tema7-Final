// admin/models/prestamo_accesorio.js · tabla prestamos_accesorios (HU-4 / HU-5)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const PrestamoAccesorio = sequelize.define('PrestamoAccesorio', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  accesorio: {
    type: DataTypes.STRING(60),
    allowNull: false
  },
  entregado: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  devuelto: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  },
  prestamo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'prestamos_accesorios',
  timestamps: false
});

export default PrestamoAccesorio;

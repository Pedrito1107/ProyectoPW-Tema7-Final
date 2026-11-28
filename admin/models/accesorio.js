// admin/models/accesorio.js · tabla accesorios (HU-2)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Accesorio = sequelize.define('Accesorio', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  nombre: {
    type: DataTypes.STRING(60),
    allowNull: false
  },
  equipo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'accesorios',
  timestamps: false
});

export default Accesorio;

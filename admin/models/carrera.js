// admin/models/carrera.js · tabla carreras (HU-1)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Carrera = sequelize.define('Carrera', {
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
  tableName: 'carreras',
  timestamps: false
});

export default Carrera;

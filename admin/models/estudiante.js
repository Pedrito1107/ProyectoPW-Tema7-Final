// admin/models/estudiante.js · tabla estudiantes (HU-1)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Estudiante = sequelize.define('Estudiante', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  nombres: {
    type: DataTypes.STRING(60),
    allowNull: false
  },
  apellidos: {
    type: DataTypes.STRING(60),
    allowNull: false
  },
  codigo: {
    type: DataTypes.STRING(8),
    allowNull: true,
    unique: true
  },
  celular: {
    type: DataTypes.STRING(9),
    allowNull: true
  },
  ciclo: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  deuda: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  carrera_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  }
}, {
  tableName: 'estudiantes',
  timestamps: true,
  createdAt: 'created',
  updatedAt: 'updated'
});

export default Estudiante;

// admin/models/bloqueo.js · tabla bloqueos (HU-7)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Bloqueo = sequelize.define('Bloqueo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  accion: {
    type: DataTypes.STRING(12),
    allowNull: false
  },
  motivo: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  detalle: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  estudiante_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  encargado_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'bloqueos',
  timestamps: false
});

export default Bloqueo;

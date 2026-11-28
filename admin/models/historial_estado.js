// admin/models/historial_estado.js · tabla historial_estados (HU-2)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const HistorialEstado = sequelize.define('HistorialEstado', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  desde: {
    type: DataTypes.STRING(15),
    allowNull: false
  },
  hacia: {
    type: DataTypes.STRING(15),
    allowNull: false
  },
  motivo: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  unidad_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  encargado_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'historial_estados',
  timestamps: false
});

export default HistorialEstado;

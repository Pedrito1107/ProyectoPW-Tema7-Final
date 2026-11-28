// admin/models/solicitud.js · tabla solicitudes (HU-3 / HU-4)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Solicitud = sequelize.define('Solicitud', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  codigo: {
    type: DataTypes.STRING(15),
    allowNull: false,
    unique: true
  },
  fecha_inicio: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  fecha_fin: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  curso: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  motivo: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  estado: {
    type: DataTypes.STRING(15),
    allowNull: false,
    defaultValue: 'enviada'
  },
  motivo_rechazo: {
    type: DataTypes.STRING(300),
    allowNull: true
  },
  fecha_solicitud: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  estudiante_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  equipo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  unidad_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'solicitudes',
  timestamps: false
});

export default Solicitud;

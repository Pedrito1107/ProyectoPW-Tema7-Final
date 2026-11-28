// admin/models/reserva.js · tabla reservas (HU-6)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Reserva = sequelize.define('Reserva', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  desde: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  hasta: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  estado: {
    type: DataTypes.STRING(15),
    allowNull: false,
    defaultValue: 'confirmada'
  },
  motivo: {
    type: DataTypes.STRING(300),
    allowNull: true
  },
  curso: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  creada_en: {
    type: DataTypes.DATE,
    allowNull: true,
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
  solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  prestamo_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'reservas',
  timestamps: false
});

export default Reserva;

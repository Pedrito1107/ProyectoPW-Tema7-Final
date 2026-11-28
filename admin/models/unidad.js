// admin/models/unidad.js · tabla unidades (HU-2)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Unidad = sequelize.define('Unidad', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  codigo: {
    type: DataTypes.STRING(12),
    allowNull: false,
    unique: true
  },
  ubicacion: {
    type: DataTypes.STRING(80),
    allowNull: false
  },
  observaciones: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(15),
    allowNull: false,
    defaultValue: 'disponible'
  },
  equipo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'unidades',
  timestamps: true,
  createdAt: 'created',
  updatedAt: 'updated'
});

export default Unidad;

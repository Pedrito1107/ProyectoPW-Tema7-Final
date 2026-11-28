// admin/models/equipo.js · tabla equipos (HU-2)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Equipo = sequelize.define('Equipo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  nombre: {
    type: DataTypes.STRING(80),
    allowNull: false
  },
  marca: {
    type: DataTypes.STRING(40),
    allowNull: true
  },
  modelo: {
    type: DataTypes.STRING(40),
    allowNull: true
  },
  descripcion: {
    type: DataTypes.STRING(400),
    allowNull: true
  },
  duracion_maxima: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  requiere_autorizacion: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  admite_renovacion: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  penalidad_dia: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  borrador: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  categoria_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  almacen_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'equipos',
  timestamps: true,
  createdAt: 'created',
  updatedAt: 'updated'
});

export default Equipo;

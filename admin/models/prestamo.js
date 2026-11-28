// admin/models/prestamo.js · tabla prestamos (HU-4 / HU-5)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Prestamo = sequelize.define('Prestamo', {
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
  curso: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  docente: {
    type: DataTypes.STRING(60),
    allowNull: true
  },
  fecha_entrega: {
    type: DataTypes.DATE,
    allowNull: false
  },
  fecha_vence: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  observaciones_entrega: {
    type: DataTypes.STRING(300),
    allowNull: true
  },
  fecha_devolucion: {
    type: DataTypes.DATE,
    allowNull: true
  },
  estado_retorno: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  observaciones_devolucion: {
    type: DataTypes.STRING(300),
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(15),
    allowNull: false,
    defaultValue: 'entregada'
  },
  retraso_dias: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  penalidad: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  penalidad_pagada: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  solicitud_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    unique: true
  },
  unidad_id: {
    type: DataTypes.INTEGER,
    allowNull: false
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
  tableName: 'prestamos',
  timestamps: false
});

export default Prestamo;

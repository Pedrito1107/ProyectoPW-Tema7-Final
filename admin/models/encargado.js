// admin/models/encargado.js · tabla encargados (HU-1)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Encargado = sequelize.define('Encargado', {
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
  anexo: {
    type: DataTypes.STRING(4),
    allowNull: true
  },
  almacen_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  }
}, {
  tableName: 'encargados',
  timestamps: true,
  createdAt: 'created',
  updatedAt: 'updated'
});

export default Encargado;

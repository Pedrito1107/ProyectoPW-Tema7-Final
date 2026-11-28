// admin/models/perfil.js · tabla perfiles (HU-1)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Perfil = sequelize.define('Perfil', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  nombre: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true
  }
}, {
  tableName: 'perfiles',
  timestamps: true,
  createdAt: 'created',
  updatedAt: 'updated'
});

export default Perfil;

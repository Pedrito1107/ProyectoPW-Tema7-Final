// admin/models/usuario.js · tabla usuarios (HU-1)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Usuario = sequelize.define('Usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  correo: {
    type: DataTypes.STRING(60),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  reset_token: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  reset_expira: {
    type: DataTypes.DATE,
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(15),
    allowNull: false,
    defaultValue: 'habilitado'
  },
  perfil_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'usuarios',
  timestamps: true,
  createdAt: 'created',
  updatedAt: 'updated'
});

export default Usuario;

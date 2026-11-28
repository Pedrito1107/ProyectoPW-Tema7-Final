// admin/models/equipo_foto.js · tabla equipos_fotos (HU-2)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const EquipoFoto = sequelize.define('EquipoFoto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  url: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  orden: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  equipo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'equipos_fotos',
  timestamps: false
});

export default EquipoFoto;

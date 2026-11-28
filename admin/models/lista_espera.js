// admin/models/lista_espera.js · tabla lista_espera (HU-6)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const ListaEspera = sequelize.define('ListaEspera', {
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
  orden: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  estado: {
    type: DataTypes.STRING(15),
    allowNull: false,
    defaultValue: 'asignar'
  },
  motivo_pausa: {
    type: DataTypes.STRING(300),
    allowNull: true
  },
  estudiante_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  equipo_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  reserva_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'lista_espera',
  timestamps: true,
  createdAt: 'created',
  updatedAt: false
});

export default ListaEspera;

// admin/models/curso.js · tabla cursos (HU-3)
import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Curso = sequelize.define('Curso', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true, // SERIAL de PostgreSQL
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  docente: {
    type: DataTypes.STRING(60),
    allowNull: false
  }
}, {
  tableName: 'cursos',
  timestamps: false
});

export default Curso;

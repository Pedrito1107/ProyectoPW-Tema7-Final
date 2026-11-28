// configs/database.js
// Conexión a PostgreSQL (Supabase) con Sequelize, como en la plantilla del curso.
// Los datos de conexión vienen de .env (DB_HOST, DB_USER, DB_PASS…); el
// repositorio nunca contiene credenciales. Ver .env.example y docs/supabase.md.
import { Sequelize } from 'sequelize';
import pg from 'pg'; // <-- Forzar la inclusión del paquete en el build de Vercel
import dotenv from 'dotenv';

dotenv.config();

// El almacén está en Lima: las fechas y horas se guardan con esa hora, tanto
// en local como en Vercel (cuyo servidor está en UTC).
process.env.TZ = 'America/Lima';

// Sin DB_HOST en .env las APIs responden 503 (ver requiereDb en middlewares.js)
export const dbConfigurada = Boolean(process.env.DB_HOST);

// TIMESTAMP (sin zona horaria, OID 1114) y DATE (OID 1082) se leen como texto,
// tal como están guardados, para que la hora no se corra según la zona horaria
// del servidor (Lima en local, UTC en Vercel).
pg.types.setTypeParser(1114, (valor) => valor);
pg.types.setTypeParser(1082, (valor) => valor);

const isSSL = process.env.DB_SSL === 'true';

const sequelize = new Sequelize(
  process.env.DB_NAME || 'postgres',
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    dialectModule: pg, // <-- Asignar directamente el conector
    timezone: '-05:00', // hora de Lima al escribir fechas
    // DB_LOGGING=true muestra en consola cada consulta SQL
    logging: process.env.DB_LOGGING === 'true' ? console.log : false,
    pool: {
      max: 2, // Se reduce para entornos Serverless para no agotar el pool de Supabase
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    dialectOptions: isSSL ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    } : {}
  }
);

export default sequelize;
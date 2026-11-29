// configs/bootstrap.js
import path from 'path';
import morgan from 'morgan';
import express from 'express';
import session from 'express-session';
import { fileURLToPath } from 'url';
import engine from 'ejs-mate';
import dotenv from 'dotenv';
import FileStore from 'session-file-store';
import connectPgSimple from 'connect-pg-simple';
import pg from 'pg';
import fs from 'fs';
import crypto from 'crypto';
import { dbConfigurada } from './database.js';

// Dos grupos de rutas, como en la plantilla del curso:
//   website/ -> público general (sin sesión)
//   admin/   -> áreas privadas: estudiante (/student) y encargado (/manager)
import websiteRoutes from '../website/routes.js';
import adminRoutes from '../admin/configs/routes.js';
import { notFoundHandler, viewSession, requiereDb } from './middlewares.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FileStoreSession = FileStore(session);
const PgSession = connectPgSimple(session);

dotenv.config();

// Detectar si estamos en Vercel
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true';

export default function bootstrap(app) {
  // Logs - solo en desarrollo o si está activado
  if (process.env.NODE_ENV !== 'production' || process.env.LOGGING === 'true') {
    app.use(morgan('dev'));
  }

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS middleware - Configurar para Vercel
  app.use((req, res, next) => {
    const allowedOrigins = process.env.CORS_ORIGIN 
      ? process.env.CORS_ORIGIN.split(',') 
      : ['https://*.vercel.app', 'http://localhost:4000', 'http://localhost:3000'];
    
    const origin = req.headers.origin;
    if (allowedOrigins.includes('*') || (origin && allowedOrigins.some(allowed => origin.includes(allowed.replace('*', ''))))) {
      res.header('Access-Control-Allow-Origin', origin || '*');
    }
    
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
    
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Configuración de sesiones - Adaptada para Vercel
  const sessionPath = isVercel 
    ? '/tmp/sessions' 
    : path.join(__dirname, '../../sessions');

  // Crear directorio de sesiones (solo en local)
  if (!isVercel && !fs.existsSync(sessionPath)) {
    fs.mkdirSync(sessionPath, { recursive: true });
  }

  // Configuración de la sesión
  const sessionConfig = {
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
      sameSite: 'lax'
    }
  };

  // Con base de datos, las sesiones se guardan en la tabla `sesiones`
  // (migración create_sesiones): en Vercel todas las instancias del servidor
  // las comparten. Con archivos en /tmp cada instancia tenía las suyas y el
  // usuario perdía la sesión al pasar de una a otra.
  if (dbConfigurada) {
    sessionConfig.store = new PgSession({
      pool: new pg.Pool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME || 'postgres',
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
        max: 2
      }),
      tableName: 'sesiones',
      createTableIfMissing: false,
      ttl: 60 * 60 * 24 * 30,           // la más larga («Recordarme»: 30 días)
      pruneSessionInterval: 60 * 60     // borra las vencidas cada hora
    });
  } else if (isVercel) {
    // Crear directorio temporal si no existe
    if (!fs.existsSync('/tmp/sessions')) {
      fs.mkdirSync('/tmp/sessions', { recursive: true });
    }
    
    sessionConfig.store = new FileStoreSession({
      path: '/tmp/sessions',
      retries: 0,
      ttl: 60 * 60 * 24,
      reapInterval: 60 * 60 // Limpiar cada hora
    });
  } else {
    // En local, usar el path normal
    sessionConfig.store = new FileStoreSession({
      path: sessionPath,
      retries: 0,
      ttl: 60 * 60 * 24
    });
  }

  app.use(session(sessionConfig));

  // La sesión queda disponible en las vistas EJS (403, 404 y su cabecera)
  app.use(viewSession);

  // Vistas - Configurar rutas absolutas para Vercel
  const viewsPath = path.join(__dirname, '../views');
  app.engine('ejs', engine);
  app.set('view engine', 'ejs');
  app.set('views', [viewsPath]);

  // Archivos estáticos - Orden importante para Vercel
  const distPath = path.join(__dirname, '../public/dist');
  if (fs.existsSync(distPath)) {
    app.use('/dist', express.static(distPath));
  }
  
  const publicPath = path.join(__dirname, '../public');
  if (fs.existsSync(publicPath)) {
    app.use(express.static(publicPath));
  }

  // Las APIs necesitan la base de datos (salvo las de diagnóstico)
  app.use('/api/v1', (req, res, next) =>
    ['/salud/db', '/sessions'].includes(req.path) ? next() : requiereDb(req, res, next));

  // Rutas Web
  app.use('/', websiteRoutes);
  app.use('/', adminRoutes);

  // Middleware 404
  app.use(notFoundHandler);
}
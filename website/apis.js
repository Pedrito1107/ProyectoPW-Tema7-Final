// website/apis.js
import sequelize, { dbConfigurada } from '../configs/database.js';
import { Usuario, Equipo, Unidad, Prestamo } from '../admin/models/index.js';
import RepositoryBase from '../admin/repositories/RepositoryBase.js';

const conteos = [Usuario, Equipo, Unidad, Prestamo].map((m) => new RepositoryBase(m));

// GET /api/v1/salud/db · comprueba la conexión con la base de datos (Supabase)
// 200 conectada (con algunos conteos) · 200 sin configurar · 503 error
export async function estadoBaseDatos(req, res) {
  if (!dbConfigurada) {
    return res.json({
      success: true,
      message: 'Base de datos sin configurar: completa el archivo .env (ver docs/supabase.md).',
      data: { conectada: false },
      error: null
    });
  }
  try {
    await sequelize.authenticate();
    const [usuarios, equipos, unidades, prestamos] = await Promise.all([
      ...conteos.map((repo) => repo.count())
    ]);
    return res.json({
      success: true,
      message: 'Conectado a la base de datos.',
      data: { conectada: true, usuarios, equipos, unidades, prestamos },
      error: null
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      message: 'No se pudo conectar con la base de datos.',
      data: { conectada: false },
      // El detalle (usuario, host…) solo se muestra en desarrollo
      error: process.env.NODE_ENV === 'production' ? null : error.message
    });
  }
}

export const sessionInfo = (req, res) => {
  // No hay sesión o no está autenticado
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      message: 'No active session',
      data: null,
      error: 'SESSION_NOT_FOUND'
    });
  }

  // Hay sesión
  return res.json({
    success: true,
    message: 'Active session',
    data: {
      user: req.session.user
    }
  });
}

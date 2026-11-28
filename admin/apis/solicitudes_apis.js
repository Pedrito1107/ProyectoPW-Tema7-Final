// admin/apis/solicitudes_apis.js
// HU-3 · Catálogo (público) y solicitudes del estudiante.
import * as catalogo from '../services/catalogo_services.js';
import * as servicio from '../services/solicitudes_services.js';
import { api } from '../../configs/helpers.js';

// GET /api/v1/catalogo
export const listarCatalogo = api(() => catalogo.catalogo());

// GET /api/v1/catalogo/categorias
export const categorias = api(() => catalogo.categorias());

// GET /api/v1/catalogo/:id · ficha de detalle con la próxima liberación
export const detalle = api((req) => catalogo.detalle(req.params.id));

// GET /api/v1/cursos
export const cursos = api(() => catalogo.cursos());

// GET /api/v1/mis-solicitudes
export const misSolicitudes = api((req) => servicio.misSolicitudes(req.session.user.id));

// POST /api/v1/solicitudes
export const crear = api(
  (req) => servicio.crear(req.session.user.id, req.body || {}),
  { status: 201, message: 'Solicitud enviada.' }
);

// POST /api/v1/mis-solicitudes/:codigo/retiro
export const retirar = api(
  (req) => servicio.retirar(req.session.user.id, req.params.codigo),
  { message: 'Solicitud retirada correctamente.' }
);

// admin/configs/routes.js
// Rutas de las áreas privadas, como en la plantilla del curso:
//   /student/* -> solo rol estudiante (soloStudent)
//   /manager/* -> solo rol encargado de almacén (soloManager)
// Sin sesión -> login; con otro rol -> 403.
// Cada ruta de las apps React se registra una por una; todas responden con la
// vista de su área (controller.home) y React Router dibuja la página que
// corresponde. Una ruta que no esté en la lista da el 404 del servidor.
import { Router } from 'express';
import * as students from '../controllers/student_controllers.js';
import * as managers from '../controllers/manager_controllers.js';
import * as cuentaApis from '../apis/cuentas_apis.js';
import * as inventarioApis from '../apis/inventario_apis.js';
import * as solicitudApis from '../apis/solicitudes_apis.js';
import * as prestamoApis from '../apis/prestamos_apis.js';
import * as reservaApis from '../apis/reservas_apis.js';
import * as metricaApis from '../apis/metricas_apis.js';
import {
  soloStudent, soloManager, apiEstudiante, apiEncargado, apiLogueado
} from '../../configs/middlewares.js';

const router = Router();

// ---------- ESTUDIANTE · react views ----------

// Inicio del estudiante (React lo lleva al catálogo)
router.get('/student', soloStudent, students.home);

// HU-1 · Mi cuenta (1.6)
router.get('/student/cuenta', soloStudent, students.home);

// HU-3 · Catálogo y solicitud (3.1 – 3.4)
router.get('/student/catalogo', soloStudent, students.home);
router.get('/student/equipos/:id', soloStudent, students.home);
router.get('/student/solicitar/:id', soloStudent, students.home);
router.get('/student/solicitudes', soloStudent, students.home);

// HU-4 · Constancia de entrega vista por el estudiante (4.5)
router.get('/student/prestamos/:codigo/constancia', soloStudent, students.home);

// HU-6 · Reserva anticipada (6.1 – 6.2)
router.get('/student/calendario', soloStudent, students.home);
router.get('/student/reservas', soloStudent, students.home);

// ---------- ENCARGADO · react views ----------

// Inicio del encargado (React lo lleva al inventario)
router.get('/manager', soloManager, managers.home);

// HU-1 · Mi cuenta (1.6)
router.get('/manager/cuenta', soloManager, managers.home);

// HU-2 · Inventario (2.1 – 2.5)
router.get('/manager/inventario', soloManager, managers.home);
router.get('/manager/inventario/nuevo', soloManager, managers.home);
router.get('/manager/inventario/:id', soloManager, managers.home);
router.get('/manager/inventario/:id/editar', soloManager, managers.home);

// HU-4 · Aprobación y entrega (4.1 – 4.6)
router.get('/manager/solicitudes', soloManager, managers.home);
router.get('/manager/solicitudes/:codigo/entrega', soloManager, managers.home);
router.get('/manager/prestamos', soloManager, managers.home);
router.get('/manager/prestamos/:codigo/constancia', soloManager, managers.home);
router.get('/manager/vencidos', soloManager, managers.home);

// HU-5 · Devoluciones (5.1 – 5.5)
router.get('/manager/devoluciones', soloManager, managers.home);
router.get('/manager/devoluciones/:codigo', soloManager, managers.home);

// HU-6 · Reserva anticipada (6.3 – 6.4)
router.get('/manager/reservas', soloManager, managers.home);
router.get('/manager/lista-espera', soloManager, managers.home);

// HU-7 · Métricas y usuarios (7.1 – 7.3) · /manager/usuarios/:id es la
// ficha del estudiante (compartida con HU-5)
router.get('/manager/tablero', soloManager, managers.home);
router.get('/manager/ranking', soloManager, managers.home);
router.get('/manager/usuarios', soloManager, managers.home);
router.get('/manager/usuarios/:id', soloManager, managers.home);

// ---------- APIs (Entrega 2) ----------
// Una entidad por archivo, como en la plantilla:
// admin/apis/<x>_apis.js -> admin/services/<x>_services.js ->
// admin/repositories/<x>_repositories.js -> admin/models/<x>.js
// Responden JSON { success, message, data, error }; sin sesión 401, con otro
// rol 403 (apiEstudiante / apiEncargado / apiLogueado).

// HU-1 · Mi cuenta y recuperación de contraseña
router.get('/api/v1/cuenta', apiLogueado, cuentaApis.perfil);
router.put('/api/v1/cuenta', apiLogueado, cuentaApis.actualizar);
router.put('/api/v1/cuenta/password', apiLogueado, cuentaApis.cambiarPassword);
router.get('/api/v1/cuenta/restriccion', apiEstudiante, cuentaApis.restriccion);
router.post('/api/v1/recuperacion', cuentaApis.solicitarRecuperacion);
router.post('/api/v1/recuperacion/restablecer', cuentaApis.restablecer);

// HU-2 · Inventario
router.get('/api/v1/equipos', apiEncargado, inventarioApis.listarEquipos);
router.post('/api/v1/equipos', apiEncargado, inventarioApis.crearEquipo);
router.get('/api/v1/equipos/:id/ficha', inventarioApis.fichaPublica);
router.get('/api/v1/equipos/:id', apiEncargado, inventarioApis.obtenerEquipo);
router.put('/api/v1/equipos/:id', apiEncargado, inventarioApis.actualizarEquipo);
router.delete('/api/v1/equipos/:id', apiEncargado, inventarioApis.eliminarEquipo);
router.put('/api/v1/equipos/:id/condiciones', apiEncargado, inventarioApis.actualizarCondiciones);
router.post('/api/v1/equipos/:id/unidades', apiEncargado, inventarioApis.crearUnidad);
router.get('/api/v1/unidades', apiEncargado, inventarioApis.listarUnidades);
router.get('/api/v1/unidades/codigo/:codigo', apiEncargado, inventarioApis.buscarUnidad);
router.put('/api/v1/unidades/:id', apiEncargado, inventarioApis.actualizarUnidad);
router.put('/api/v1/unidades/:id/estado', apiEncargado, inventarioApis.cambiarEstadoUnidad);

// HU-3 · Catálogo (público) y solicitudes del estudiante
router.get('/api/v1/catalogo', solicitudApis.listarCatalogo);
router.get('/api/v1/catalogo/categorias', solicitudApis.categorias);
router.get('/api/v1/catalogo/:id', solicitudApis.detalle);
router.get('/api/v1/cursos', solicitudApis.cursos);
router.get('/api/v1/mis-solicitudes', apiEstudiante, solicitudApis.misSolicitudes);
router.post('/api/v1/solicitudes', apiEstudiante, solicitudApis.crear);
router.post('/api/v1/mis-solicitudes/:codigo/retiro', apiEstudiante, solicitudApis.retirar);

// HU-4 · Aprobación y entrega
router.get('/api/v1/panel/contadores', apiEncargado, prestamoApis.contadores);
router.get('/api/v1/solicitudes', apiEncargado, prestamoApis.bandeja);
router.get('/api/v1/solicitudes/:codigo', apiEncargado, prestamoApis.obtenerSolicitud);
router.get('/api/v1/solicitudes/:codigo/unidades', apiEncargado, prestamoApis.opcionesDeAprobacion);
router.post('/api/v1/solicitudes/:codigo/aprobacion', apiEncargado, prestamoApis.aprobar);
router.post('/api/v1/solicitudes/:codigo/rechazo', apiEncargado, prestamoApis.rechazar);
router.post('/api/v1/solicitudes/:codigo/entrega', apiEncargado, prestamoApis.registrarEntrega);
router.get('/api/v1/prestamos', apiEncargado, prestamoApis.vigentes);
router.get('/api/v1/prestamos/:codigo/constancia', apiLogueado, prestamoApis.constancia);

// HU-5 · Devoluciones, renovación y pago de penalidades
router.get('/api/v1/prestamos/:codigo/devolucion', apiEncargado, prestamoApis.datosDevolucion);
router.post('/api/v1/prestamos/:codigo/devolucion', apiEncargado, prestamoApis.registrarDevolucion);
router.get('/api/v1/prestamos/:codigo/renovacion', apiEncargado, prestamoApis.infoRenovacion);
router.post('/api/v1/prestamos/:codigo/renovacion', apiEncargado, prestamoApis.renovar);
router.post('/api/v1/estudiantes/:id/pago', apiEncargado, prestamoApis.registrarPago);

// HU-6 · Reserva anticipada y lista de espera
router.get('/api/v1/reservas/equipos', apiEstudiante, reservaApis.equipos);
router.get('/api/v1/reservas/calendario', apiEstudiante, reservaApis.calendario);
router.post('/api/v1/reservas/validacion', apiEstudiante, reservaApis.validar);
router.post('/api/v1/reservas', apiEstudiante, reservaApis.crear);
router.get('/api/v1/mis-reservas', apiEstudiante, reservaApis.misReservas);
router.post('/api/v1/mis-reservas/:id/cancelacion', apiEstudiante, reservaApis.cancelar);
router.post('/api/v1/mis-reservas/:id/conversion', apiEstudiante, reservaApis.convertir);
router.get('/api/v1/reservas', apiEncargado, reservaApis.almacen);
router.get('/api/v1/lista-espera', apiEncargado, reservaApis.listaEspera);
router.post('/api/v1/lista-espera/:id/asignacion', apiEncargado, reservaApis.asignar);

// HU-7 · Métricas y usuarios
router.get('/api/v1/metricas/tablero', apiEncargado, metricaApis.tablero);
router.get('/api/v1/metricas/ranking', apiEncargado, metricaApis.ranking);
router.get('/api/v1/metricas/exportacion', apiEncargado, metricaApis.exportar);
router.get('/api/v1/estudiantes', apiEncargado, metricaApis.listarEstudiantes);
router.get('/api/v1/estudiantes/:id', apiEncargado, metricaApis.obtenerEstudiante);
router.post('/api/v1/estudiantes/:id/bloqueo', apiEncargado, metricaApis.bloquear);
router.post('/api/v1/estudiantes/:id/desbloqueo', apiEncargado, metricaApis.desbloquear);

export default router;

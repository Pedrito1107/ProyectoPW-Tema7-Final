# Base de datos — Supabase (Entrega 2)

Todo lo de la base de datos ya está en el proyecto; solo falta crear el
proyecto de Supabase y poner sus datos en `.env`. **La app necesita la base
de datos**: sin `.env` las páginas cargan, pero el inicio de sesión y las APIs
responden «La base de datos no está configurada» (503).

## Qué hay en el proyecto

| Archivo | Qué es |
|---|---|
| `db/migrations/20261128120000_create_schema.sql` | Crea las 19 tablas con sus claves, restricciones (`CHECK`, `UNIQUE`) e índices. |
| `db/migrations/2026112812xx00_fill_*.sql` | Los datos de prueba, en 6 migraciones como en la plantilla del profesor: `fill_catalogos`, `fill_usuarios` (contraseñas cifradas), `fill_inventario`, `fill_prestamos`, `fill_reservas` y `fill_bloqueos`. Se generan desde `src/data/seed.json` con `npm run db:seed-sql`. |
| `db/migrations/20261129120000_create_sesiones.sql` | Tabla `sesiones`: las sesiones de inicio de sesión se guardan en la base (connect-pg-simple) para que en Vercel todas las instancias las compartan. |
| `src/data/seed.json` | Datos semilla en JSON (los de la Entrega 1), fuente de los fills. |
| `scripts/generar_seed_sql.js` | Convierte el seed en los fills. |
| `db/migrations_old/` | Migraciones del ejemplo de fútbol de la plantilla (ya no se ejecutan). |
| `docs/esquema_tema7.erdplus` | Esquema relacional para ERDPlus. |
| `docs/esquema_tema7_erdplus_consola.js` | El mismo esquema, listo para pegar en ERDPlus (ver abajo). |
| `docs/db_diagram.puml` | El mismo esquema en PlantUML, con el formato del diagrama del profesor. |
| `configs/database.js` | Conexión de Sequelize (lee `.env`). |
| `configs/password.js` | Cifrado de contraseñas (scrypt). |
| `configs/ids.js` | Ids de la base (enteros) ↔ ids de la interfaz (`e1`, `u3`…) y fechas. |
| `admin/models/*.js` | Un modelo de Sequelize por tabla; `index.js` define las relaciones. |
| `admin/repositories/*.js` | Consultas y escrituras con Sequelize (una entidad por archivo). |
| `admin/services/*.js` | Reglas y validaciones de cada historia (en el servidor). |
| `admin/apis/*.js` | Endpoints REST; las rutas están en `admin/configs/routes.js`. |
| `website/repositories.js` | Login y registro (usa el repositorio de usuarios). |
| `src/services/*.js` | El front llama a la API con `fetch` (`src/services/api.js`). |
| `.env.example` | Plantilla de variables de entorno (sin credenciales). |

## Paso a paso

### 1. Crear el proyecto en Supabase

1. Entra a <https://supabase.com> e inicia sesión con GitHub.
2. **New project**:
   - Name: `tema7-prestamos` (o el que quieran).
   - Database Password: crea una y **guárdala** (no la pongas en documentos ni PDFs).
   - Region: la más cercana (por ejemplo *South America (São Paulo)*).
   - En la configuración avanzada / de seguridad, **desactiva "Enable Data API"**
     (como en la guía del profesor: la app se conecta desde el servidor, no desde el navegador).
3. **Create new project** y espera a que termine de crearse.

### 2. Copiar la cadena de conexión

1. Botón **Connect** (arriba) → **Session pooler**.
2. Copia la URI. Se ve así:
   `postgresql://postgres.abcdxyz:[YOUR-PASSWORD]@aws-0-sa-east-1.pooler.supabase.com:5432/postgres`

### 3. Crear el archivo `.env`

1. En la carpeta del proyecto, copia `.env.example` y renómbralo como `.env`.
2. Completa los valores con los de **tu** URI:

   | Variable | De dónde sale | Ejemplo |
   |---|---|---|
   | `DB` | la URI completa + `?sslmode=require`, con tu password en lugar de `[YOUR-PASSWORD]` | `postgresql://postgres.abcdxyz:MiClave@aws-0-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require` |
   | `DB_HOST` | lo que va después de `@` y antes de `:5432` | `aws-0-sa-east-1.pooler.supabase.com` |
   | `DB_PORT` | | `5432` |
   | `DB_NAME` | | `postgres` |
   | `DB_USER` | lo que va después de `postgresql://` y antes de `:` | `postgres.abcdxyz` |
   | `DB_PASS` | tu password | |
   | `DB_SSL` | | `true` |
   | `SESSION_SECRET` | un texto al azar (ver abajo) | |

   Para generar `SESSION_SECRET`:

       node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

   Si tu password tiene símbolos como `@ # / ?`, en la variable `DB` (solo ahí)
   hay que escribirlos codificados: `@` → `%40`, `#` → `%23`, `/` → `%2F`, `?` → `%3F`.

### 4. Crear las tablas y cargar los datos

    npm run db:up

Debe mostrar:

    Applied: 20261128120000_create_schema.sql
    Applied: 20261128120100_fill_catalogos.sql
    Applied: 20261128120200_fill_usuarios.sql
    …
    Applied: 20261128120600_fill_bloqueos.sql

Para revisar qué migraciones están aplicadas: `npm run db:status`.

En Supabase → **Table Editor** deben aparecer las 19 tablas (más
`schema_migrations`, que es de dbmate) con los datos de prueba.

### 5. Probar la app con la base de datos

1. Reinicia el servidor (`npm run dev` o `node server.js`).
2. Abre <http://localhost:3000/api/v1/salud/db>. Debe responder
   `"conectada": true` con 17 usuarios, 11 equipos, 41 unidades y 126 préstamos.
3. Inicia sesión con cualquier cuenta de prueba (contraseña `123`, ver el README) o crea una
   cuenta nueva: ahora se guarda en Supabase con la contraseña cifrada.

### 6. Despliegue en Vercel

En el proyecto de Vercel → **Settings → Environment Variables**, agrega
`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL=true` y
`SESSION_SECRET` (los mismos valores de `.env`; `DB` no hace falta en Vercel).
Luego **Redeploy**.

## Si algo falla

| Mensaje | Causa probable |
|---|---|
| `password authentication failed` | `DB_USER` o `DB_PASS` mal escritos (el usuario incluye el `.ref`: `postgres.abcdxyz`). |
| `getaddrinfo ENOTFOUND` | `DB_HOST` mal copiado. |
| `timeout` / `ENETUNREACH` | Se copió la "Direct connection" en lugar del **Session pooler**. |
| `npm run db:up` dice `no migrations to apply` pero no hay tablas | Se ejecutó contra otra base: revisa `DB` en `.env`. |
| `/api/v1/salud/db` dice "sin configurar" o el login dice «La base de datos no está configurada» | Falta `DB_HOST` en `.env` o no se reinició el servidor. |

`npm run db:rollback` deshace la última migración (un fill por vez, en orden
inverso); `npm run db:up` vuelve a aplicar las que falten. Para volver a los
datos iniciales de una tabla, se deshacen los fills hasta el suyo y se aplican
de nuevo. Para agregar datos de prueba se edita `src/data/seed.json` y se
regeneran los fills con `npm run db:seed-sql` (antes de aplicarlos en Supabase;
si ya están aplicados, primero `npm run db:rollback` hasta ellos).

## ERDPlus

ERDPlus no tiene un botón para abrir archivos en su versión de prueba, pero
su botón **Restore** carga el diagrama guardado en el navegador:

1. Abre <https://erdplus.com/trial> → menú (☰) → **New Relational Schema**.
2. Pulsa **F12** → pestaña **Console**. Si Chrome lo pide, escribe `allow pasting` y Enter.
3. Abre `docs/esquema_tema7_erdplus_consola.js`, copia **todo** y pégalo en la consola. Enter.
4. Pulsa **Restore**. Con **Download image** obtienes el PNG para el informe.

El diagrama también está en `docs/db_diagram.puml` (formato del profesor); se
ve con la extensión PlantUML de VS Code o en <https://www.plantuml.com/plantuml>.

## Decisiones del modelo

- **Usuario, estudiante y encargado** están separados, como `users` y
  `students` en la plantilla: `usuarios` tiene el correo, la contraseña y el
  estado; `estudiantes` y `encargados` tienen los datos de cada perfil (1:1).
- **Catálogos** (`perfiles`, `carreras`, `almacenes`, `categorias`, `cursos`)
  en tablas propias, referenciadas por id.
- **Fotos y accesorios** del equipo son tablas hijas (en la Entrega 1 eran listas dentro del equipo).
- **`prestamos_accesorios`** guarda qué accesorios se entregaron y cuáles se
  devolvieron (HU-4 y HU-5). Guarda el nombre del accesorio, no su id, para que
  el historial no cambie si después se edita la ficha del equipo.
- **Estados** (`unidades.estado`, `solicitudes.estado`…) son texto con `CHECK`
  que solo admite los valores del contrato de datos.
- La base protege las reglas importantes aunque el código falle:
  códigos `INV-XXX-0000`, motivo de 20+ caracteres, fechas en orden,
  marca+modelo únicos y **una sola entrega vigente por unidad**.
- No se guardan datos que se pueden calcular: cantidad de préstamos y retrasos
  del estudiante, préstamo vigente de la unidad y ocupación del calendario.
  La `deuda` sí se guarda porque incluye penalidades de préstamos aún no devueltos.
- Los ids de la Entrega 1 pasan a enteros (`u3` → 3, `e1` → 1). La API los entrega
  con su letra (`'u3'`, `'e1'`, `configs/ids.js`) para que las URL y la
  interfaz de la Entrega 1 no cambien. El estudiante y el encargado tienen el
  mismo id que su usuario.
- "Hoy" sigue siendo `FECHA_CORTE` (14/09/2026) en todas las historias, porque
  los datos de prueba están fechados alrededor de ese día.
- Las horas se guardan en hora de Lima (`TIMESTAMP` sin zona; `configs/database.js`).

## APIs (Entrega 2)

Cada historia sigue el esquema de la plantilla:

    admin/apis/<x>_apis.js -> admin/services/<x>_services.js
      -> admin/repositories/<x>_repositories.js -> admin/models/<x>.js

Las rutas están en `admin/configs/routes.js`. Responden
`{ success, message, data, error }`, con 401 sin sesión, 403 con otro rol,
400 con datos inválidos (y `errors` por campo), 404, 409 y 503 sin base de datos.

| Historia | Servicio del servidor | Endpoints principales |
|---|---|---|
| HU-1 | `cuentas_services.js`, `website/services.js` | `POST /login` · `POST /api/v1/usuarios` · `GET/PUT /api/v1/cuenta` · `PUT /api/v1/cuenta/password` · `POST /api/v1/recuperacion` |
| HU-2 | `inventario_services.js` | `/api/v1/equipos` (CRUD) · `/api/v1/equipos/:id/condiciones` · `/api/v1/equipos/:id/unidades` · `PUT /api/v1/unidades/:id/estado` |
| HU-3 | `catalogo_services.js`, `solicitudes_services.js` | `GET /api/v1/catalogo` · `POST /api/v1/solicitudes` · `GET /api/v1/mis-solicitudes` · `POST /api/v1/mis-solicitudes/:codigo/retiro` |
| HU-4 | `prestamos_services.js` | `GET /api/v1/solicitudes` · `POST …/:codigo/aprobacion` · `…/rechazo` · `…/entrega` · `GET /api/v1/prestamos` · `…/:codigo/constancia` |
| HU-5 | `prestamos_services.js`, `usuarios_services.js` | `POST /api/v1/prestamos/:codigo/devolucion` · `…/renovacion` · `POST /api/v1/estudiantes/:id/pago` |
| HU-6 | `reservas_services.js` | `GET /api/v1/reservas/calendario` · `POST /api/v1/reservas` · `GET /api/v1/mis-reservas` · `/api/v1/lista-espera` |
| HU-7 | `metricas_services.js`, `usuarios_services.js` | `GET /api/v1/metricas/tablero` · `…/ranking` · `…/exportacion` · `GET /api/v1/estudiantes` · `POST …/:id/bloqueo` · `…/desbloqueo` |

`admin/services/disponibilidad.js` es la regla común de disponibilidad que usan
HU-3, HU-4 y HU-6 (unidades, préstamos entregados, solicitudes aprobadas y
reservas confirmadas), para que todas las pantallas muestren lo mismo.

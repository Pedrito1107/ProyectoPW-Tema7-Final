-- migrate:up

-- Tema 7 · Préstamo de equipos de laboratorio
-- Esquema relacional (PostgreSQL / Supabase). Diagrama: docs/esquema_tema7.erdplus
-- y docs/db_diagram.puml. Los datos iniciales están en la migración fill_seed.

-- HU-1
CREATE TABLE perfiles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE,
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- HU-1
CREATE TABLE carreras (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL UNIQUE
);

-- HU-1 / HU-2
CREATE TABLE almacenes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL UNIQUE
);

-- HU-2
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL UNIQUE
);

-- HU-3
CREATE TABLE cursos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    docente VARCHAR(60) NOT NULL
);

-- HU-1
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    correo VARCHAR(60) NOT NULL UNIQUE,
    password VARCHAR(200) NOT NULL,
    reset_token VARCHAR(100),
    reset_expira TIMESTAMP,
    estado VARCHAR(15) NOT NULL DEFAULT 'habilitado' CHECK (estado IN ('habilitado', 'con_deuda', 'bloqueado', 'pendiente')),
    perfil_id INT NOT NULL REFERENCES perfiles(id) ON DELETE RESTRICT,
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- HU-1
CREATE TABLE estudiantes (
    id SERIAL PRIMARY KEY,
    nombres VARCHAR(60) NOT NULL,
    apellidos VARCHAR(60) NOT NULL,
    codigo VARCHAR(8) UNIQUE,
    celular VARCHAR(9) CHECK (celular ~ '^9[0-9]{8}$'),
    ciclo INT NOT NULL CHECK (ciclo BETWEEN 1 AND 10),
    deuda NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (deuda >= 0),
    carrera_id INT NOT NULL REFERENCES carreras(id) ON DELETE RESTRICT,
    usuario_id INT NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- HU-1
CREATE TABLE encargados (
    id SERIAL PRIMARY KEY,
    nombres VARCHAR(60) NOT NULL,
    apellidos VARCHAR(60) NOT NULL,
    anexo VARCHAR(4) CHECK (anexo ~ '^[0-9]{4}$'),
    almacen_id INT NOT NULL REFERENCES almacenes(id) ON DELETE RESTRICT,
    usuario_id INT NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- HU-2
CREATE TABLE equipos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    marca VARCHAR(40),
    modelo VARCHAR(40),
    descripcion VARCHAR(400),
    duracion_maxima INT NOT NULL CHECK (duracion_maxima BETWEEN 1 AND 60),
    requiere_autorizacion BOOLEAN NOT NULL DEFAULT FALSE,
    admite_renovacion BOOLEAN NOT NULL DEFAULT FALSE,
    penalidad_dia NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (penalidad_dia >= 0),
    borrador BOOLEAN NOT NULL DEFAULT FALSE,
    categoria_id INT REFERENCES categorias(id) ON DELETE RESTRICT,
    almacen_id INT NOT NULL REFERENCES almacenes(id) ON DELETE RESTRICT,
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (marca, modelo),
    CHECK (borrador OR (marca IS NOT NULL AND modelo IS NOT NULL AND categoria_id IS NOT NULL))
);

-- HU-2
CREATE TABLE equipos_fotos (
    id SERIAL PRIMARY KEY,
    url VARCHAR(255) NOT NULL CHECK (url ~ '^(https?://|/assets/img/)'),
    orden INT NOT NULL DEFAULT 1 CHECK (orden >= 1),
    equipo_id INT NOT NULL REFERENCES equipos(id) ON DELETE CASCADE
);

-- HU-2
CREATE TABLE accesorios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    equipo_id INT NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
    UNIQUE (equipo_id, nombre)
);

-- HU-2
CREATE TABLE unidades (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(12) NOT NULL UNIQUE CHECK (codigo ~ '^INV-[A-Z]{3}-[0-9]{4}$'),
    ubicacion VARCHAR(80) NOT NULL,
    observaciones VARCHAR(200),
    estado VARCHAR(15) NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible', 'prestada', 'mantenimiento', 'baja')),
    equipo_id INT NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- HU-2
CREATE TABLE historial_estados (
    id SERIAL PRIMARY KEY,
    desde VARCHAR(15) NOT NULL,
    hacia VARCHAR(15) NOT NULL,
    motivo VARCHAR(200) NOT NULL CHECK (char_length(motivo) >= 10),
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    unidad_id INT NOT NULL REFERENCES unidades(id) ON DELETE CASCADE,
    encargado_id INT REFERENCES encargados(id) ON DELETE SET NULL
);

-- HU-3 / HU-4
CREATE TABLE solicitudes (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(15) NOT NULL UNIQUE,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    curso VARCHAR(100) NOT NULL,
    motivo VARCHAR(300) NOT NULL CHECK (char_length(motivo) >= 20),
    estado VARCHAR(15) NOT NULL DEFAULT 'enviada' CHECK (estado IN ('enviada', 'aprobada', 'rechazada', 'retirada', 'entregada', 'devuelta')),
    motivo_rechazo VARCHAR(300),
    fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estudiante_id INT NOT NULL REFERENCES estudiantes(id) ON DELETE RESTRICT,
    equipo_id INT NOT NULL REFERENCES equipos(id) ON DELETE RESTRICT,
    unidad_id INT REFERENCES unidades(id) ON DELETE SET NULL,
    CHECK (fecha_fin >= fecha_inicio),
    CHECK (estado <> 'rechazada' OR motivo_rechazo IS NOT NULL)
);

-- HU-4 / HU-5
CREATE TABLE prestamos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(15) NOT NULL UNIQUE,
    curso VARCHAR(100) NOT NULL,
    docente VARCHAR(60),
    fecha_entrega TIMESTAMP NOT NULL,
    fecha_vence DATE NOT NULL,
    observaciones_entrega VARCHAR(300),
    fecha_devolucion TIMESTAMP,
    estado_retorno VARCHAR(15) CHECK (estado_retorno IN ('conforme', 'con_faltantes', 'con_danos')),
    observaciones_devolucion VARCHAR(300),
    estado VARCHAR(15) NOT NULL DEFAULT 'entregada' CHECK (estado IN ('entregada', 'devuelta')),
    retraso_dias INT NOT NULL DEFAULT 0 CHECK (retraso_dias >= 0),
    penalidad NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (penalidad >= 0),
    penalidad_pagada BOOLEAN NOT NULL DEFAULT FALSE,
    solicitud_id INT UNIQUE REFERENCES solicitudes(id) ON DELETE SET NULL,
    unidad_id INT NOT NULL REFERENCES unidades(id) ON DELETE RESTRICT,
    estudiante_id INT NOT NULL REFERENCES estudiantes(id) ON DELETE RESTRICT,
    encargado_id INT REFERENCES encargados(id) ON DELETE SET NULL,
    CHECK ((estado = 'entregada') = (fecha_devolucion IS NULL))
);

-- HU-4 / HU-5
CREATE TABLE prestamos_accesorios (
    id SERIAL PRIMARY KEY,
    accesorio VARCHAR(60) NOT NULL,
    entregado BOOLEAN NOT NULL DEFAULT TRUE,
    devuelto BOOLEAN,
    prestamo_id INT NOT NULL REFERENCES prestamos(id) ON DELETE CASCADE,
    UNIQUE (prestamo_id, accesorio)
);

-- HU-6
CREATE TABLE reservas (
    id SERIAL PRIMARY KEY,
    desde DATE NOT NULL,
    hasta DATE NOT NULL,
    estado VARCHAR(15) NOT NULL DEFAULT 'confirmada' CHECK (estado IN ('confirmada', 'en_espera', 'cumplida', 'cancelada')),
    motivo VARCHAR(300),
    curso VARCHAR(100),
    creada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estudiante_id INT NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    equipo_id INT NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
    solicitud_id INT REFERENCES solicitudes(id) ON DELETE SET NULL,
    prestamo_id INT REFERENCES prestamos(id) ON DELETE SET NULL,
    CHECK (hasta >= desde)
);

-- HU-6
CREATE TABLE lista_espera (
    id SERIAL PRIMARY KEY,
    desde DATE NOT NULL,
    hasta DATE NOT NULL,
    orden INT NOT NULL CHECK (orden >= 1),
    estado VARCHAR(15) NOT NULL DEFAULT 'asignar' CHECK (estado IN ('asignar', 'deuda', 'pausa')),
    motivo_pausa VARCHAR(300),
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estudiante_id INT NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    equipo_id INT NOT NULL REFERENCES equipos(id) ON DELETE CASCADE,
    reserva_id INT REFERENCES reservas(id) ON DELETE SET NULL,
    CHECK (hasta >= desde)
);

-- HU-7
CREATE TABLE bloqueos (
    id SERIAL PRIMARY KEY,
    accion VARCHAR(12) NOT NULL CHECK (accion IN ('bloqueo', 'desbloqueo')),
    motivo VARCHAR(100) NOT NULL,
    detalle VARCHAR(300) NOT NULL CHECK (char_length(detalle) >= 10),
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estudiante_id INT NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    encargado_id INT REFERENCES encargados(id) ON DELETE SET NULL
);

-- Una unidad solo puede tener un préstamo entregado (sin devolver) a la vez
CREATE UNIQUE INDEX prestamos_unidad_entregada_uq ON prestamos (unidad_id) WHERE estado = 'entregada';

-- Índices para las consultas frecuentes (bandeja, historial y tablero)
CREATE INDEX usuarios_perfil_id_idx ON usuarios (perfil_id);
CREATE INDEX estudiantes_carrera_id_idx ON estudiantes (carrera_id);
CREATE INDEX equipos_categoria_id_idx ON equipos (categoria_id);
CREATE INDEX unidades_equipo_id_idx ON unidades (equipo_id);
CREATE INDEX unidades_estado_idx ON unidades (estado);
CREATE INDEX solicitudes_estudiante_id_idx ON solicitudes (estudiante_id);
CREATE INDEX solicitudes_equipo_id_idx ON solicitudes (equipo_id);
CREATE INDEX solicitudes_estado_idx ON solicitudes (estado);
CREATE INDEX prestamos_estudiante_id_idx ON prestamos (estudiante_id);
CREATE INDEX prestamos_unidad_id_idx ON prestamos (unidad_id);
CREATE INDEX prestamos_fecha_entrega_idx ON prestamos (fecha_entrega);
CREATE INDEX reservas_equipo_id_idx ON reservas (equipo_id);
CREATE INDEX lista_espera_equipo_id_idx ON lista_espera (equipo_id);
CREATE INDEX bloqueos_estudiante_id_idx ON bloqueos (estudiante_id);

-- migrate:down

DROP TABLE IF EXISTS bloqueos;
DROP TABLE IF EXISTS lista_espera;
DROP TABLE IF EXISTS reservas;
DROP TABLE IF EXISTS prestamos_accesorios;
DROP TABLE IF EXISTS prestamos;
DROP TABLE IF EXISTS solicitudes;
DROP TABLE IF EXISTS historial_estados;
DROP TABLE IF EXISTS unidades;
DROP TABLE IF EXISTS accesorios;
DROP TABLE IF EXISTS equipos_fotos;
DROP TABLE IF EXISTS equipos;
DROP TABLE IF EXISTS encargados;
DROP TABLE IF EXISTS estudiantes;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS cursos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS almacenes;
DROP TABLE IF EXISTS carreras;
DROP TABLE IF EXISTS perfiles;

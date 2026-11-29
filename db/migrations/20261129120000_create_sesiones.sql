-- migrate:up

-- Sesiones de inicio de sesión (express-session + connect-pg-simple).
-- En Vercel cada instancia del servidor tiene su propio /tmp: si las sesiones
-- se guardan como archivos, al cambiar de instancia el usuario pierde la
-- sesión. Guardadas aquí, todas las instancias las comparten.
CREATE TABLE sesiones (
    sid VARCHAR NOT NULL PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);

CREATE INDEX sesiones_expire_idx ON sesiones (expire);

-- migrate:down

DROP TABLE IF EXISTS sesiones;

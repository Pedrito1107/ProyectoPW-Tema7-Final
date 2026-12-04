-- migrate:up

-- Fotos de los equipos guardadas en el proyecto (public/assets/img/equipos).
-- Se sirven como /assets/img/equipos/e1.jpg, así que la URL ya no tiene que
-- empezar con http: se permite también una ruta /assets/img/.
-- En una base nueva fill_inventario ya inserta estas fotos; aquí solo se
-- agregan si faltan (para la base que ya tenía las migraciones aplicadas).
ALTER TABLE equipos_fotos DROP CONSTRAINT IF EXISTS equipos_fotos_url_check;
ALTER TABLE equipos_fotos ADD CONSTRAINT equipos_fotos_url_check
    CHECK (url ~ '^(https?://|/assets/img/)');

INSERT INTO equipos_fotos (equipo_id, url, orden)
SELECT e.id, '/assets/img/equipos/e' || e.id || '.jpg', 1
FROM equipos e
WHERE e.id BETWEEN 1 AND 11
  AND NOT EXISTS (SELECT 1 FROM equipos_fotos f WHERE f.equipo_id = e.id);

-- migrate:down

DELETE FROM equipos_fotos WHERE url LIKE '/assets/img/%';
ALTER TABLE equipos_fotos DROP CONSTRAINT IF EXISTS equipos_fotos_url_check;
ALTER TABLE equipos_fotos ADD CONSTRAINT equipos_fotos_url_check
    CHECK (url ~ '^https?://');

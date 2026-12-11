-- Ejecutar en MySQL Workbench sobre la misma base de datos del login.
-- Ajusta el nombre de la tabla de usuarios si no se llama "usuarios".

ALTER TABLE usuarios
  ADD COLUMN correo VARCHAR(150) NULL,
  ADD UNIQUE KEY uq_usuarios_correo (correo);

CREATE TABLE IF NOT EXISTS tokens_recuperacion (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  usuario_id   BIGINT       NOT NULL,
  token_hash   CHAR(64)     NOT NULL,            -- SHA-256 del token (el token real solo viaja por correo)
  expira_en    DATETIME     NOT NULL,
  usado        TINYINT(1)   NOT NULL DEFAULT 0,
  creado_en    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_token_hash (token_hash),
  CONSTRAINT fk_token_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

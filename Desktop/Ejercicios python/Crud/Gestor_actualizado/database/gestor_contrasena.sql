CREATE DATABASE IF NOT EXISTS gestor_contrasena
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE gestor_contrasena;


DROP TABLE IF EXISTS baul;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id_usuario INT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(80) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    clave_hash VARCHAR(100) NOT NULL,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario),
    UNIQUE KEY uq_usuarios_correo (correo)
) ENGINE=InnoDB;


CREATE TABLE baul (
    id_baul INT NOT NULL AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    Plataforma VARCHAR(80) NOT NULL,
    usuario VARCHAR(80) NOT NULL,
    clave VARCHAR(255) NOT NULL,
    PRIMARY KEY (id_baul),
    UNIQUE KEY uq_baul_plataforma_usuario (id_usuario, Plataforma, usuario),
    CONSTRAINT fk_baul_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios (id_usuario)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;


INSERT INTO usuarios (nombre, correo, clave_hash) VALUES
('Administrador', 'admin@sena.edu.co',
'$2b$10$3k6ZmnRr1G0YEL8mdpbfh.4r8IE/gmkecy9dfoj2x41mAQVgc2Uaq');

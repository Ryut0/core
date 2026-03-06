DROP DATABASE IF EXISTS core;
CREATE DATABASE core CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE core;

-- =========================
-- Tablas base
-- =========================
CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rol_id INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_roles FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
);

CREATE TABLE prioridades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE,
  nivel INT NOT NULL UNIQUE
);

CREATE TABLE estados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE,
  orden INT NOT NULL UNIQUE,
  es_final TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE equipos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  hostname VARCHAR(80),
  marca VARCHAR(80),
  modelo VARCHAR(80),
  serial_number VARCHAR(100) UNIQUE,
  sistema_operativo VARCHAR(120),
  ip_local VARCHAR(45),
  ubicacion VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_equipos_usuarios FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(24) NOT NULL UNIQUE,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT NOT NULL,
  usuario_id INT NOT NULL,
  categoria_id INT NOT NULL,
  prioridad_id INT NOT NULL,
  estado_id INT NOT NULL,
  equipo_id INT NULL,
  asignado_a INT NULL,
  diagnostico TEXT NULL,
  solucion TEXT NULL,
  fecha_cierre DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tickets_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_tickets_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  CONSTRAINT fk_tickets_prioridad FOREIGN KEY (prioridad_id) REFERENCES prioridades(id),
  CONSTRAINT fk_tickets_estado FOREIGN KEY (estado_id) REFERENCES estados(id),
  CONSTRAINT fk_tickets_equipo FOREIGN KEY (equipo_id) REFERENCES equipos(id),
  CONSTRAINT fk_tickets_asignado FOREIGN KEY (asignado_a) REFERENCES usuarios(id)
);

CREATE TABLE comentarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  usuario_id INT NOT NULL,
  mensaje TEXT NOT NULL,
  es_interno TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comentarios_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  CONSTRAINT fk_comentarios_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- =========================
-- OTP 2FA
-- =========================
CREATE TABLE login_otp_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  request_id CHAR(36) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  otp_hash CHAR(64) NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  resend_count INT NOT NULL DEFAULT 0,
  last_sent_at DATETIME NULL,
  lock_until DATETIME NULL,
  expires_at DATETIME NOT NULL,
  consumed_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_login_otp_user FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- =========================
-- Indices
-- =========================
CREATE INDEX idx_tickets_estado ON tickets(estado_id);
CREATE INDEX idx_tickets_prioridad ON tickets(prioridad_id);
CREATE INDEX idx_tickets_asignado ON tickets(asignado_a);
CREATE INDEX idx_tickets_usuario ON tickets(usuario_id);
CREATE INDEX idx_login_otp_request_id ON login_otp_requests(request_id);
CREATE INDEX idx_login_otp_user_id ON login_otp_requests(user_id);

-- =========================
-- Datos iniciales
-- =========================
INSERT INTO roles (nombre) VALUES
('Administrador'),
('Soporte'),
('Empleado');

INSERT INTO categorias (nombre, descripcion) VALUES
('Hardware', 'Problemas fisicos de equipos o perifericos'),
('Software', 'Aplicaciones y programas'),
('Red', 'Conectividad LAN/WiFi/VPN'),
('Sistema operativo', 'Errores de Windows/Linux/Mac');

INSERT INTO prioridades (nombre, nivel) VALUES
('Baja', 1),
('Media', 2),
('Alta', 3),
('Critica', 4);

INSERT INTO estados (nombre, orden, es_final) VALUES
('Abierto', 1, 0),
('En proceso', 2, 0),
('Resuelto', 3, 0),
('Cerrado', 4, 1);

-- Passwords:
-- Admin123* / Soporte123* / Empleado123*
INSERT INTO usuarios (rol_id, nombre, email, password_hash) VALUES
(1, 'Admin Core', 'admin@core.local', '$2a$10$YvZ1.RRLjasrPfQwSGNPjOgpKUd9C5Hyx8e6IQUXj.L6pNq7K36j6'),
(2, 'Ana Soporte', 'ana.soporte@core.local', '$2a$10$pxKZ9L0VtKRWG1pkj3e.iO6eHxOKtpKGWinlN8aBjMMu.F6iR2Vcy'),
(2, 'Luis Soporte', 'luis.soporte@core.local', '$2a$10$pxKZ9L0VtKRWG1pkj3e.iO6eHxOKtpKGWinlN8aBjMMu.F6iR2Vcy'),
(3, 'Carlos Empleado', 'carlos@core.local', '$2a$10$0KEKsDveY7HRk0AZ5vIwr.KRa9vYtl7yE8fxqx3ViaFF2hrvjG1cy'),
(3, 'Maria Empleada', 'maria@core.local', '$2a$10$0KEKsDveY7HRk0AZ5vIwr.KRa9vYtl7yE8fxqx3ViaFF2hrvjG1cy');

INSERT INTO equipos (usuario_id, hostname, marca, modelo, serial_number, sistema_operativo, ip_local, ubicacion) VALUES
(4, 'PC-CARLOS-01', 'Dell', 'OptiPlex 7090', 'SN-CARLOS-001', 'Windows 11 Pro', '192.168.1.25', 'Oficina A'),
(5, 'LAP-MARIA-02', 'Lenovo', 'ThinkPad T14', 'SN-MARIA-002', 'Windows 10 Pro', '192.168.1.38', 'Oficina B');

INSERT INTO tickets (codigo, titulo, descripcion, usuario_id, categoria_id, prioridad_id, estado_id, equipo_id, asignado_a) VALUES
('TCK-0001', 'No enciende el PC', 'El equipo no responde al presionar encendido', 4, 1, 4, 1, 1, 2),
('TCK-0002', 'Error al abrir ERP', 'La app ERP cierra inesperadamente', 5, 2, 3, 2, 2, 3),
('TCK-0003', 'Sin acceso a internet', 'No hay conexion en el puesto de trabajo', 4, 3, 3, 1, 1, 2);

INSERT INTO comentarios (ticket_id, usuario_id, mensaje, es_interno) VALUES
(1, 2, 'Se revisara fuente de poder y cableado.', 1),
(1, 4, 'Quedo atento a la visita tecnica.', 0),
(2, 3, 'Se detecta conflicto con actualizacion reciente del cliente ERP.', 1),
(3, 2, 'Se solicita reinicio de switch del segmento B.', 1);

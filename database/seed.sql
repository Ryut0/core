USE core;

INSERT INTO roles (nombre) VALUES
('Administrador'),
('Soporte'),
('Empleado');

INSERT INTO categorias (nombre, descripcion) VALUES
('Hardware', 'Problemas físicos de equipos o periféricos'),
('Software', 'Aplicaciones y programas'),
('Red', 'Conectividad LAN/WiFi/VPN'),
('Sistema operativo', 'Errores de Windows/Linux/Mac');

INSERT INTO prioridades (nombre, nivel) VALUES
('Baja', 1),
('Media', 2),
('Alta', 3),
('Crítica', 4);

INSERT INTO estados (nombre, orden, es_final) VALUES
('Abierto', 1, 0),
('En proceso', 2, 0),
('Resuelto', 3, 0),
('Cerrado', 4, 1);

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
('TCK-0003', 'Sin acceso a internet', 'No hay conexión en el puesto de trabajo', 4, 3, 3, 1, 1, 2);

INSERT INTO comentarios (ticket_id, usuario_id, mensaje, es_interno) VALUES
(1, 2, 'Se revisará fuente de poder y cableado.', 1),
(1, 4, 'Quedo atento a la visita técnica.', 0),
(2, 3, 'Se detecta conflicto con actualización reciente del cliente ERP.', 1),
(3, 2, 'Se solicita reinicio de switch del segmento B.', 1);

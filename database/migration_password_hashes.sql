USE core;

-- Hash bcrypt de: Admin123*
UPDATE usuarios
SET password_hash = '$2a$10$YvZ1.RRLjasrPfQwSGNPjOgpKUd9C5Hyx8e6IQUXj.L6pNq7K36j6'
WHERE email = 'admin@core.local' OR (nombre = 'Admin Core' AND rol_id = 1);

-- Hash bcrypt de: Soporte123*
UPDATE usuarios
SET password_hash = '$2a$10$pxKZ9L0VtKRWG1pkj3e.iO6eHxOKtpKGWinlN8aBjMMu.F6iR2Vcy'
WHERE email IN ('ana.soporte@core.local', 'luis.soporte@core.local')
   OR (nombre IN ('Ana Soporte', 'Luis Soporte') AND rol_id = 2);

-- Hash bcrypt de: Empleado123*
UPDATE usuarios
SET password_hash = '$2a$10$0KEKsDveY7HRk0AZ5vIwr.KRa9vYtl7yE8fxqx3ViaFF2hrvjG1cy'
WHERE email IN ('carlos@core.local', 'maria@core.local')
   OR (nombre IN ('Carlos Empleado', 'Maria Empleada') AND rol_id = 3);

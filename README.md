# Core Help Desk MVP

Sistema web interno para reportes y gestion de problemas TI.

## Stack

- Frontend: React + TailwindCSS + React Router
- Backend: Node.js + Express + JWT
- Base de datos: MySQL (XAMPP), base `core`

## Estructura

```txt
backend/
frontend/
database/
```

## Base de datos

1. Ejecuta:

```sql
SOURCE C:/ruta/a/core/database/schema.sql;
SOURCE C:/ruta/a/core/database/seed.sql;
SOURCE C:/ruta/a/core/database/migration_2fa.sql;
```

2. Si tu base tenia contrasenas antiguas en texto plano:

```sql
SOURCE C:/ruta/a/core/database/migration_password_hashes.sql;
```

## Backend

1. Copia env:

```bash
cd backend
copy .env.example .env
```

2. Configura `.env` (minimo):

```env
PORT=4001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=core
JWT_SECRET=super_secret_key_change_me
JWT_EXPIRES_IN=8h
GOOGLE_CLIENT_ID=tu_google_client_id.apps.googleusercontent.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=tu_correo_real@gmail.com
SMTP_PASS=tu_app_password
MAIL_FROM=Core Help Desk <tu_correo_real@gmail.com>
OTP_EXPIRES_MINUTES=10
```

3. Instala y ejecuta:

```bash
npm install
npm run dev
```

API base: `http://localhost:4001/api`

## Frontend

1. Configura `frontend/.env`:

```env
VITE_API_URL=http://localhost:4001/api
VITE_GOOGLE_CLIENT_ID=tu_google_client_id.apps.googleusercontent.com
```

2. Instala y ejecuta:

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173`

## Ejecucion desde raiz

```bash
npm install
npm run install:all
npm run dev
```

## Usuarios seed

- Admin: `admin@core.local` / `Admin123*`
- Soporte: `ana.soporte@core.local` / `Soporte123*`
- Empleado: `carlos@core.local` / `Empleado123*`

Las contrasenas de `seed.sql` estan en hash bcrypt.

## Endpoints auth

- `POST /api/auth/login`
- `POST /api/auth/google`
- `POST /api/auth/verify-2fa`
- `POST /api/auth/resend-2fa`
- `POST /api/auth/register`
- `POST /api/auth/logout`

## Seguridad aplicada

- Validacion de payloads en rutas criticas.
- Rate limiting en endpoints de autenticacion.
- Errores internos no se exponen al cliente (solo mensajes seguros).
- Login por password solo acepta hash bcrypt (sin fallback en texto plano).
- OTP con expiracion, reenvio con cooldown y bloqueo temporal por intentos.

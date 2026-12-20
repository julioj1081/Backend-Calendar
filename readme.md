# Calendar Backend

API REST para una aplicación de calendario. Permite registrar/iniciar sesión usuarios y gestionar eventos (crear, listar, obtener por id, actualizar y eliminar) asociados al usuario autenticado.

## ¿Cómo funciona?

1. **Inicio del servidor** (`index.js`)
   - Carga variables de entorno con `dotenv`.
   - Conecta a MongoDB mediante `dbConnection()`.
   - Habilita CORS y parseo de JSON/urlencoded.
   - Monta las rutas:
     - `/api/auth` → autenticación
     - `/api/events` → eventos del calendario
   - Sirve contenido estático desde `public/`.
   - Escucha en el puerto definido por `PORT`.

2. **Autenticación**
   - El usuario se registra con nombre, email y contraseña.
   - La contraseña se encripta con `bcryptjs` antes de guardarse.
   - Al registrarse o iniciar sesión se genera un **JWT** (expira en 2 horas) con `uid` y `name`.
   - Para rutas protegidas se envía el token en el header `x-token`.
   - El middleware `validarJWT` verifica el token y agrega `req._id` y `req.name` al request.

3. **Eventos**
   - Todas las rutas de eventos requieren JWT (`router.use(validarJWT)`).
   - Los eventos se guardan en MongoDB y quedan vinculados al usuario creador (`user`).
   - Solo el usuario dueño puede actualizar o eliminar su evento.

## Estructura del proyecto

```text
index.js                    # Punto de entrada: Express, middlewares globales y rutas
src/
  database/config.js        # Conexión a MongoDB con Mongoose
  routes/
    auth.js                 # Rutas de autenticación
    events.js               # Rutas CRUD de eventos
  controllers/
    auth.js                 # Lógica de registro, login y renovación de token
    events.js               # Lógica CRUD de eventos
  middlewares/
    validar-campos.js       # Responde 400 si hay errores de express-validator
    validar-jwt.js          # Valida token JWT (header x-token)
  models/
    Users/UsuarioModel.js   # Esquema Mongoose de Usuario
    Eventos/EventosModel.js # Esquema Mongoose de Evento
  helpers/
    jwt.js                  # Generación de JWT
    isDate.js               # Validación de fechas con moment
public/                     # Archivos estáticos
```

## Componentes / módulos principales

- **Express (`express`)**: framework HTTP para definir servidor, rutas y middlewares.
- **Mongoose (`mongoose`)**: ODM para modelar y consultar MongoDB.
- **express-validator**: validación de campos en rutas (`check`, `validationResult`).
- **bcryptjs**: hash y comparación de contraseñas.
- **jsonwebtoken**: creación y verificación de tokens JWT.
- **cors**: permite peticiones desde otros orígenes (frontend).
- **dotenv**: carga variables de entorno desde `.env`.
- **moment**: validación de fechas recibidas en eventos.
- **nodemon** (desarrollo): reinicia el servidor al detectar cambios.

## Esquemas de base de datos (Mongoose)

### Usuario (`Usuario`)

| Campo      | Tipo   | Reglas |
|------------|--------|--------|
| `name`     | String | requerido |
| `email`    | String | requerido, único |
| `password` | String | requerido (se almacena hasheado) |

### Evento (`Eventos`)

| Campo   | Tipo     | Reglas |
|---------|----------|--------|
| `title` | String   | requerido |
| `note`  | String   | requerido |
| `start` | Date     | requerido |
| `end`   | Date     | requerido |
| `user`  | ObjectId | requerido, referencia a `Usuario` |

Relación: cada evento pertenece a un usuario (`user` → `Usuario`).

## Endpoints

Base URL local: `http://localhost:3001`

### Auth (`/api/auth`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/api/auth/Register` | No | Registra usuario (`name`, `email`, `password`) |
| POST | `/api/auth/Login` | No | Inicia sesión (`email`, `password`) y devuelve JWT |
| GET | `/api/auth/RenovateToken` | Sí (`x-token`) | Genera un nuevo JWT |

### Events (`/api/events`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/events/` | Sí | Lista todos los eventos (incluye `name` y `email` del usuario) |
| POST | `/api/events/` | Sí | Crea un evento (`title`, `note`, `start`, `end`) |
| GET | `/api/events/GetEvent/:id` | Sí | Obtiene un evento por ID |
| PUT | `/api/events/:id` | Sí | Actualiza un evento (solo el dueño) |
| DELETE | `/api/events/:id` | Sí | Elimina un evento (solo el dueño) |

## Variables de entorno

Crear un archivo `.env` en la raíz con:

```env
PORT=3001
DB_CNN=<tu_cadena_conexion_mongodb>
SECRET_JWT_SEED=<tu_semilla_secreta_jwt>
```

## Instalación y ejecución

```bash
npm install
npm run dev
```

- `npm run dev`: inicia con nodemon (`index.js`).
- `npm start`: inicia con Node (`node index.js`).

## Notas

- El token JWT debe enviarse en el header `x-token`.
- Las fechas de eventos se validan con `moment`.
- Las respuestas siguen el formato JSON con `ok` y `msg` (y datos según el endpoint).

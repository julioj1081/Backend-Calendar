# Calendar Backend

API REST para una aplicación de calendario. Permite registrar/iniciar sesión usuarios y gestionar eventos (crear, listar, obtener por id, actualizar y eliminar) asociados al usuario autenticado.

## Librerías instaladas

Dependencias definidas en `package.json`:

- **express**: framework HTTP para crear el servidor, rutas y middlewares.
- **mongoose**: ODM para modelar y consultar MongoDB.
- **dotenv**: carga variables de entorno desde `.env`.
- **cors**: habilita peticiones desde otros orígenes (por ejemplo, un frontend).
- **bcryptjs**: encripta y compara contraseñas de usuarios.
- **jsonwebtoken**: genera y verifica tokens JWT para autenticación.
- **express-validator**: valida y sanitiza datos de entrada en las rutas.
- **moment**: valida/parsea fechas de los eventos.
- **nodemon**: reinicia el servidor automáticamente en desarrollo (`npm run dev`).

## Cómo funciona

1. **Arranque (`index.js`)**
   - Carga variables de entorno con `dotenv/config`.
   - Conecta a MongoDB con `dbConnection()` (`src/database/config.js`, usa `DB_CNN`).
   - Habilita CORS y parseo de JSON/urlencoded.
   - Monta rutas:
     - `/api/auth` → autenticación (`src/routes/auth.js`)
     - `/api/events` → eventos (`src/routes/events.js`)
   - Sirve archivos estáticos desde `public/`.
   - Escucha en `process.env.PORT`.

2. **Autenticación (`/api/auth`)**
   - **Registro** (`POST /Register`): valida `name`, `email`, `password`; verifica que el correo no exista; hashea la contraseña con `bcryptjs`; guarda el usuario en MongoDB y devuelve un JWT.
   - **Login** (`POST /Login`): valida credenciales y compara el hash con `bcrypt.compareSync`; si son correctas, devuelve un JWT.
   - **Renovar token** (`GET /RenovateToken`): ruta protegida; genera un nuevo JWT.
   - El JWT se genera en `src/helpers/jwt.js` con `uid` y `name`, firmado con `SECRET_JWT_SEED` y expiración de 2 horas.

3. **Protección de rutas**
   - El middleware `validarJWT` (`src/middlewares/validar-jwt.js`) lee el token del header `x-token`, lo verifica y agrega `req._id` y `req.name` al request.
   - El middleware `validarCampos` devuelve errores 400 cuando falla `express-validator`.

4. **Eventos (`/api/events`)**
   - Todas las rutas usan `validarJWT` (el router aplica `router.use(validarJWT)`).
   - **GET /**: lista eventos y hace `populate` del usuario (`name`, `email`).
   - **POST /**: crea un evento asociado al usuario autenticado (`req._id`).
   - **GET /GetEvent/:id**: obtiene un evento por ID.
   - **PUT /:id**: actualiza un evento solo si pertenece al usuario autenticado.
   - **DELETE /:id**: elimina un evento solo si pertenece al usuario autenticado.

## Modelos de datos (MongoDB/Mongoose)

- **Usuario** (`src/models/Users/UsuarioModel.js`): `name` (String), `email` (String, único), `password` (String, hasheado).
- **Evento** (`src/models/Eventos/EventosModel.js`): `title` (String), `note` (String), `start` (Date), `end` (Date), `user` (ObjectId ref `Usuario`).

## Endpoints

Base URL local: `http://localhost:3001`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/api/auth/Register` | No | Registra usuario (`name`, `email`, `password`) |
| POST | `/api/auth/Login` | No | Login (`email`, `password`) y retorna JWT |
| GET | `/api/auth/RenovateToken` | Sí (`x-token`) | Renueva el JWT |
| GET | `/api/events/` | Sí | Lista eventos |
| POST | `/api/events/` | Sí | Crea evento (`title`, `note`, `start`, `end`) |
| GET | `/api/events/GetEvent/:id` | Sí | Obtiene evento por ID |
| PUT | `/api/events/:id` | Sí | Actualiza evento (solo dueño) |
| DELETE | `/api/events/:id` | Sí | Elimina evento (solo dueño) |

## Variables de entorno

Crear un archivo `.env` en la raíz (ver `.env.template`):

```env
PORT=3001
DB_CNN=mongodb://127.0.0.1:27017/CalendarNotes
SECRET_JWT_SEED=<tu_semilla_secreta>
```

## Instalación y ejecución

```bash
npm install
npm run dev
```

- `npm run dev`: inicia con nodemon.
- `npm start`: inicia con Node.

## Notas

- El token JWT se envía en el header `x-token`.
- Las fechas de eventos se validan con `moment` (`src/helpers/isDate.js`).
- Las respuestas JSON usan la convención `ok`/`msg` (y datos según el endpoint).

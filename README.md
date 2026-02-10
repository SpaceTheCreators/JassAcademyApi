# Jass Academy API

API base con la misma estructura del proyecto de referencia (Express + Sequelize), adaptada a PostgreSQL.

## Pasos

1. Copiar `.env.example` a `.env` y ajustar credenciales.
2. Ejecutar `npm install`.
3. Levantar con `npm run dev` o `npm start`.

## Esquema SQL

El script exacto de tablas esta en `database/init.sql`.

## Prefijo de rutas

Todas las rutas usan prefijo `/api`.
Ejemplo: `GET /api/users`, `POST /api/users/register`, `POST /api/users/login`.
## Mensajeria en tiempo real

### Autenticacion
- REST: header `Authorization: Bearer <JWT>`
- Socket: `auth.token` con el mismo JWT

### Endpoints REST
- `GET /api/conversations/me`
- `GET /api/conversations/:id`
- `POST /api/conversations/teacher-student`
- `POST /api/conversations/class`
- `DELETE /api/conversations/:id`
- `GET /api/messages/conversation/:conversationId?limit=50`
- `POST /api/messages`
- `POST /api/messages/:id/read`

### Eventos Socket.IO
Cliente -> servidor:
- `conversation:join` `{ conversation_id }`
- `message:send` `{ conversation_id, body, meta? }`
- `message:read` `{ message_id }`

Servidor -> cliente:
- `message:new` `{ message }`
- `message:read` `{ message_id, user_id, read_at }`
- `conversation:deleted` `{ conversation_id }`

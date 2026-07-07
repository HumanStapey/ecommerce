# E-commerce con microservicios

Proyecto de portafolio para practicar un stack moderno de extremo a extremo:
React + TypeScript en el frontend, microservicios en NestJS (TypeScript),
Postgres como base de datos y, más adelante, un servicio de IA en FastAPI.
Todo se orquesta localmente con Docker Compose.

Estado actual: el servicio de catálogo expone una API de productos y el
frontend los muestra. El servicio de auth (usuarios + JWT) ya está disponible.
Gateway, órdenes y el servicio de IA vienen en las siguientes etapas (ver Roadmap).

## Cómo correrlo

### Opción A — todo con Docker
    docker compose up --build
    docker compose exec catalog node dist/products/seed.js

Frontend: http://localhost:5173
Catálogo: http://localhost:3001/api/products
Auth: http://localhost:3002/api/auth

> Si tu volumen de Postgres ya existía antes de agregar el servicio de auth,
> la base `auth` no se crea sola. Créala una vez con:
>
>     docker compose exec postgres psql -U ecommerce -d catalog -c "CREATE DATABASE auth;"

### Opción B — desarrollo con hot reload
    docker compose up postgres
    cd services/catalog && cp .env.example .env && npm install && npm run start:dev && npm run seed
    cd services/auth && cp .env.example .env && npm install && npm run start:dev
    cd frontend && cp .env.example .env && npm install && npm run dev

## Servicio de auth (JWT)

Endpoints (bajo http://localhost:3002/api):

- `POST /auth/register` — body `{ email, password, name }` → `{ accessToken, user }`
- `POST /auth/login` — body `{ email, password }` → `{ accessToken, user }`
- `GET  /auth/me` — requiere header `Authorization: Bearer <token>`

Los usuarios tienen rol `admin` o `customer` (por defecto `customer`); el rol
viaja dentro del JWT. Las contraseñas se guardan hasheadas con bcrypt.

### Usuario admin

El registro público solo crea `customer`. Para el admin inicial hay un seed por
entorno (`ADMIN_EMAIL` / `ADMIN_PASSWORD`):

    docker compose exec auth node dist/seed-admin.js
    # en dev, dentro de services/auth: npm run seed:admin

### Escrituras del catálogo protegidas

`POST/PATCH/DELETE /api/products` exigen `Authorization: Bearer <token>` con rol
`admin`; los `GET` son públicos. El catálogo valida el token con el **mismo
`JWT_SECRET`** que auth (sin gateway todavía). En el frontend, el enlace
"Gestionar catálogo" (pie de página) abre el login; con sesión admin aparecen
los controles de crear/editar/eliminar.

## Roadmap
1. [x] Catálogo + frontend
2. [x] Auth / usuarios (JWT)
3. Gateway
4. Órdenes + carro + pagos (Stripe test)
5. Mensajería asíncrona (RabbitMQ/Redis)
6. Servicio de IA (FastAPI)
7. [~] Despliegue (Vercel + Render + Supabase) — ver [DEPLOY.md](DEPLOY.md)

## Notas
- synchronize:true crea las tablas solo en desarrollo; en producción se usan migraciones.
- Los precios se guardan en centavos (priceCents, entero) para evitar errores de redondeo.
- Una base de datos por servicio: nadie toca los datos de otro servicio directo, se piden por su API.

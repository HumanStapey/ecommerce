# E-commerce con microservicios

Proyecto de portafolio para practicar un stack moderno de extremo a extremo:
React + TypeScript en el frontend, microservicios en NestJS (TypeScript),
Postgres como base de datos y, más adelante, un servicio de IA en FastAPI.
Todo se orquesta localmente con Docker Compose.

Estado actual (v0): el servicio de catálogo expone una API de productos y el
frontend los muestra. Auth, gateway, órdenes y el servicio de IA vienen en las
siguientes etapas (ver Roadmap).

## Cómo correrlo

### Opción A — todo con Docker
    docker compose up --build
    docker compose exec catalog node dist/products/seed.js

Frontend: http://localhost:5173
API: http://localhost:3001/api/products

### Opción B — desarrollo con hot reload
    docker compose up postgres
    cd services/catalog && cp .env.example .env && npm install && npm run start:dev && npm run seed
    cd frontend && cp .env.example .env && npm install && npm run dev

## Roadmap
1. [v0] Catálogo + frontend
2. Auth / usuarios (JWT)
3. Gateway
4. Órdenes + carro + pagos (Stripe test)
5. Mensajería asíncrona (RabbitMQ/Redis)
6. Servicio de IA (FastAPI)
7. Despliegue (Vercel + Render + Supabase)

## Notas
- synchronize:true crea las tablas solo en desarrollo; en producción se usan migraciones.
- Los precios se guardan en centavos (priceCents, entero) para evitar errores de redondeo.
- Una base de datos por servicio: nadie toca los datos de otro servicio directo, se piden por su API.

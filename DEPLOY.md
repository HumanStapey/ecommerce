# Despliegue — Vercel + Render + Supabase

Arquitectura en producción:

| Pieza | Servicio | URL final |
|---|---|---|
| Frontend (React/Vite) | **Vercel** | `https://tu-app.vercel.app` |
| catalog (NestJS) | **Render** | `https://ecommerce-catalog.onrender.com` |
| auth (NestJS) | **Render** | `https://ecommerce-auth.onrender.com` |
| Postgres | **Supabase** | connection string |

Ambos backends comparten el **mismo proyecto Supabase** (base `postgres`); sus
tablas `products` y `users` no chocan.

---

## 1. Supabase (base de datos)

1. Crea un proyecto en https://supabase.com. Guarda la contraseña de la BD.
2. **Settings → Database → Connection string → URI**. Copia la de **Session
   pooler** (compatible con IPv4 y conexiones persistentes). Se ve así:
   ```
   postgresql://postgres.xxxx:[PASSWORD]@aws-0-region.pooler.supabase.com:5432/postgres
   ```
3. Reemplaza `[PASSWORD]` por tu contraseña (URL-encódala si tiene símbolos).
   Este string es tu `DATABASE_URL` para **los dos** servicios de Render.

> No hace falta crear tablas a mano: el primer deploy con `DB_SYNCHRONIZE=true`
> las crea solas (`products` y `users`).

## 2. Render (los dos backends)

1. En https://render.com: **New + → Blueprint** y conecta este repo. Render lee
   [`render.yaml`](render.yaml) y crea los servicios `ecommerce-catalog` y
   `ecommerce-auth`.
2. Rellena los secretos (marcados `sync: false`) en cada servicio:
   - **catalog**: `DATABASE_URL` (Supabase), `JWT_SECRET` (una cadena larga y
     aleatoria).
   - **auth**: `DATABASE_URL` (el mismo), `JWT_SECRET` (**idéntico** al del
     catálogo), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
3. Deploy. Render asigna el puerto por `PORT` (NestJS ya lo lee). Al terminar
   tendrás las dos URLs públicas (arriba en cada servicio).
4. **Crea el admin** (una vez): en el servicio `ecommerce-auth` → pestaña
   **Shell**:
   ```
   node dist/seed-admin.js
   ```
5. (Opcional) **Datos de ejemplo** en el catálogo → Shell de `ecommerce-catalog`:
   ```
   node dist/products/seed.js
   ```
   > Tus productos locales NO se copian solos. En producción, agrégalos desde el
   > panel admin del sitio, o migra la BD con `pg_dump`/`pg_restore`.

Comprueba: `https://ecommerce-catalog.onrender.com/api/products` responde JSON.

## 3. Vercel (frontend)

1. En https://vercel.com: **Add New → Project** e importa este repo.
2. **Root Directory: `frontend`**. Framework: Vite (autodetectado). Build:
   `npm run build`, Output: `dist`.
3. **Environment Variables** (Production):
   ```
   VITE_CATALOG_URL = https://ecommerce-catalog.onrender.com/api
   VITE_AUTH_URL    = https://ecommerce-auth.onrender.com/api
   ```
   (Vite las hornea en build; si las cambias, redeploy.)
4. Deploy. Tu tienda queda en `https://tu-app.vercel.app`.

## 4. Verificación

1. Abre el sitio de Vercel: la tienda carga los productos desde el catálogo.
2. "Ingresar" con `ADMIN_EMAIL` / `ADMIN_PASSWORD` → aparecen editar/eliminar.
3. Crea un producto de prueba desde el panel admin → persiste en Supabase.

---

## Notas / gotchas

- **Render free duerme** tras inactividad: la primera petición tras un rato
  tarda ~30–50 s en despertar. Normal en el plan gratis.
- **SSL**: los backends conectan a Supabase con SSL (`DB_SSL=true`). Ya está
  cableado en `app.module.ts` y en los seeds.
- **`DB_SYNCHRONIZE`**: cómodo para crear tablas, pero auto-modifica el esquema.
  Con el esquema estable, puedes ponerlo en `false` en Render tras el 1er deploy.
- **CORS**: los backends aceptan cualquier origen (`origin: true`). Para
  endurecer, restringe al dominio de Vercel en `main.ts`.
- **Secretos**: cambia `JWT_SECRET` y `ADMIN_PASSWORD` por valores fuertes; no
  reutilices los de desarrollo.
- **Un solo `JWT_SECRET`** debe ser idéntico en catalog y auth, o el catálogo
  rechazará los tokens que emite auth.

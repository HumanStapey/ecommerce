import type { AuthUser, Product, ProductInput, Session } from './types';

const API_URL =
  import.meta.env.VITE_CATALOG_URL ?? 'http://localhost:3001/api';
const AUTH_URL =
  import.meta.env.VITE_AUTH_URL ?? 'http://localhost:3002/api';

// El backend (NestJS ValidationPipe) devuelve los errores como
// { message: string | string[], ... }. Esto lo convierte en un texto legible.
async function parseError(res: Response): Promise<string> {
  try {
    const body = await res.json();
    if (Array.isArray(body?.message)) return body.message.join(', ');
    if (typeof body?.message === 'string') return body.message;
  } catch {
    /* la respuesta no era JSON */
  }
  return `El servidor respondió ${res.status}`;
}

// ---------- Sesión (localStorage) ----------
const SESSION_KEY = 'atelier_session';

export function getSession(): Session | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function setSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function login(
  email: string,
  password: string,
): Promise<Session> {
  const res = await fetch(`${AUTH_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  const data = (await res.json()) as { accessToken: string; user: AuthUser };
  const session: Session = { token: data.accessToken, user: data.user };
  setSession(session);
  return session;
}

// Header de autorización para las escrituras protegidas.
function authHeaders(): Record<string, string> {
  const session = getSession();
  return {
    'Content-Type': 'application/json',
    ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
  };
}

// Si una escritura falla por auth, se limpia la sesión para forzar re-login.
async function failWrite(res: Response): Promise<never> {
  if (res.status === 401 || res.status === 403) {
    clearSession();
    throw new Error('Tu sesión expiró o no tienes permisos. Ingresa de nuevo.');
  }
  throw new Error(await parseError(res));
}

// ---------- Productos ----------
export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`);
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const res = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
  if (!res.ok) return failWrite(res);
  return res.json();
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<Product> {
  const res = await fetch(`${API_URL}/products/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
  if (!res.ok) return failWrite(res);
  return res.json();
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/products/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) return failWrite(res);
}

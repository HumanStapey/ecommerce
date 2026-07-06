export interface Product {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Lo que el formulario envía al backend al crear o editar un producto.
// Coincide con CreateProductDto / UpdateProductDto del servicio de catálogo.
export interface ProductInput {
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
}

// Usuario autenticado (saneado, sin passwordHash) que devuelve el servicio auth.
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
}

// Sesión guardada en localStorage: token + usuario.
export interface Session {
  token: string;
  user: AuthUser;
}

// Línea del carro (frontend puro, no hay backend de órdenes aún).
export interface CartItem {
  product: Product;
  qty: number;
}

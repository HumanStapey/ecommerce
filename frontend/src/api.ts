import type { Product } from './types';

const API_URL =
  import.meta.env.VITE_CATALOG_URL ?? 'http://localhost:3001/api';

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`);
  if (!res.ok) {
    throw new Error(`El catálogo respondió ${res.status}`);
  }
  return res.json();
}

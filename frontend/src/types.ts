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

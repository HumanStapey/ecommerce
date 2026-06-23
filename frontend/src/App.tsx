import { useEffect, useState } from 'react';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from './api';
import { ProductForm } from './ProductForm';
import type { Product, ProductInput } from './types';

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

// Estado del formulario modal: cerrado, creando, o editando un producto.
type FormState = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; product: Product };

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [form, setForm] = useState<FormState>({ mode: 'closed' });

  function load() {
    setStatus('loading');
    fetchProducts()
      .then((data) => {
        setProducts(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }

  useEffect(load, []);

  async function handleSubmit(input: ProductInput) {
    if (form.mode === 'edit') {
      await updateProduct(form.product.id, input);
    } else {
      await createProduct(input);
    }
    load();
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`¿Eliminar "${product.name}"?`)) return;
    try {
      await deleteProduct(product.id);
      load();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : 'No se pudo eliminar el producto.',
      );
    }
  }

  return (
    <main className="page">
      <header className="masthead">
        <div className="masthead__row">
          <div>
            <span className="masthead__eyebrow">catálogo</span>
            <h1 className="masthead__title">Productos</h1>
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setForm({ mode: 'new' })}
          >
            + Nuevo producto
          </button>
        </div>
      </header>

      {status === 'loading' && <p className="state">Cargando productos…</p>}

      {status === 'error' && (
        <div className="state state--error">
          <p>No se pudo conectar con el servicio de catálogo.</p>
          <p>Revisa que el backend esté corriendo en el puerto 3001.</p>
        </div>
      )}

      {status === 'ready' && products.length === 0 && (
        <div className="state">
          <p>Todavía no hay productos.</p>
          <p>Crea el primero con el botón “Nuevo producto”.</p>
        </div>
      )}

      {status === 'ready' && products.length > 0 && (
        <ul className="grid">
          {products.map((product) => (
            <li key={product.id} className="card">
              <div className="card__media">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} />
                ) : (
                  <div className="card__placeholder" />
                )}
              </div>
              <div className="card__body">
                <h2 className="card__name">{product.name}</h2>
                <p className="card__desc">{product.description}</p>
                <div className="card__meta">
                  <span className="card__price">
                    {formatPrice(product.priceCents, product.currency)}
                  </span>
                  <span className="card__stock">
                    {product.stock > 0
                      ? `${product.stock} en stock`
                      : 'agotado'}
                  </span>
                </div>
                <div className="card__actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => setForm({ mode: 'edit', product })}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => handleDelete(product)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {form.mode !== 'closed' && (
        <ProductForm
          product={form.mode === 'edit' ? form.product : null}
          onSubmit={handleSubmit}
          onClose={() => setForm({ mode: 'closed' })}
        />
      )}
    </main>
  );
}

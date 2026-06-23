import { useEffect, useState } from 'react';
import { fetchProducts } from './api';
import type { Product } from './types';

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        setProducts(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <main className="page">
      <header className="masthead">
        <span className="masthead__eyebrow">catálogo</span>
        <h1 className="masthead__title">Productos</h1>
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
          <p>Corre el seed para cargar datos de ejemplo.</p>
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
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

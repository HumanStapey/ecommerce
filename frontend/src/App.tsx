import { useEffect, useMemo, useState } from 'react';
import {
  clearSession,
  createProduct,
  deleteProduct,
  fetchProducts,
  getSession,
  updateProduct,
} from './api';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductForm } from './ProductForm';
import { LoginForm } from './LoginForm';
import { Cart } from './components/Cart';
import type { CartItem, Product, ProductInput, Session } from './types';

const CART_KEY = 'atelier_cart';

function loadCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[];
  } catch {
    return [];
  }
}

type Status = 'loading' | 'ready' | 'error';
type Sort = 'newest' | 'price-asc' | 'price-desc';
type FormState = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; product: Product };

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

// Revela las secciones .reveal al entrar en viewport (movimiento 2).
function useReveal(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const els = document.querySelectorAll('.reveal:not(.is-visible)');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [active]);
}

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [sort, setSort] = useState<Sort>('newest');
  const [form, setForm] = useState<FormState>({ mode: 'closed' });
  const [session, setSession] = useState<Session | null>(getSession());
  const [loginOpen, setLoginOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isAdmin = session?.user.role === 'admin';
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  // Persiste el carro en localStorage (frontend puro, sin backend de órdenes).
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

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
  useReveal(status === 'ready');

  const sorted = useMemo(() => {
    const copy = [...products];
    if (sort === 'price-asc') copy.sort((a, b) => a.priceCents - b.priceCents);
    else if (sort === 'price-desc') copy.sort((a, b) => b.priceCents - a.priceCents);
    return copy; // 'newest' = orden del backend (createdAt DESC)
  }, [products, sort]);

  const featured = products.slice(0, 2);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  }

  function handleAdd(product: Product) {
    setCart((items) => {
      const existing = items.find((i) => i.product.id === product.id);
      if (existing) {
        return items.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...items, { product, qty: 1 }];
    });
    showToast(`Añadido: ${product.name}`);
  }

  function changeQty(id: string, delta: number) {
    setCart((items) =>
      items
        .map((i) =>
          i.product.id === id ? { ...i, qty: i.qty + delta } : i,
        )
        .filter((i) => i.qty > 0),
    );
  }

  function removeItem(id: string) {
    setCart((items) => items.filter((i) => i.product.id !== id));
  }

  function checkout() {
    // Carro falso: no hay backend de órdenes todavía. Simula el pedido.
    showToast('Pedido simulado. ¡Gracias por tu compra!');
    setCart([]);
    setCartOpen(false);
  }

  function logout() {
    clearSession();
    setSession(null);
  }

  // Cuando una escritura falla por auth, el api ya limpió el localStorage.
  // Sincronizamos el estado y abrimos el login.
  function handleAuthExpiry() {
    setSession(null);
    setForm({ mode: 'closed' });
    setLoginOpen(true);
  }

  async function handleSubmit(input: ProductInput) {
    try {
      if (form.mode === 'edit') await updateProduct(form.product.id, input);
      else await createProduct(input);
      load();
    } catch (err) {
      if (!getSession()) {
        handleAuthExpiry();
        return; // el login modal toma el control; no re-lanzamos
      }
      throw err; // validación u otro error → ProductForm lo muestra
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`¿Eliminar "${product.name}"?`)) return;
    try {
      await deleteProduct(product.id);
      load();
    } catch (err) {
      if (!getSession()) {
        handleAuthExpiry();
      } else {
        window.alert(err instanceof Error ? err.message : 'No se pudo eliminar.');
      }
    }
  }

  return (
    <>
      <Header
        cartCount={cartCount}
        session={session}
        onLoginClick={() => setLoginOpen(true)}
        onLogout={logout}
        onCartClick={() => setCartOpen(true)}
      />
      <Hero />

      {featured.length === 2 && (
        <section className="section reveal" id="destacados">
          <div className="section__head">
            <div>
              <span className="eyebrow">Selección</span>
              <h2 className="section__title">Piezas de la temporada</h2>
            </div>
          </div>
          <div className="featured">
            {featured.map((p) => (
              <a key={p.id} className="featured__item" href="#catalogo">
                <div className="featured__media">
                  {p.imageUrl && <img src={p.imageUrl} alt={p.name} />}
                </div>
                <div className="featured__caption">
                  <span className="featured__name">{p.name}</span>
                  <span>{formatPrice(p.priceCents, p.currency)}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      <div className="editorial-break reveal">
        <p>
          Prendas pensadas para durar. Materiales nobles, cortes precisos,
          nada de más.
        </p>
      </div>

      <main className="section reveal" id="catalogo">
        <div className="toolbar">
          <div>
            <span className="eyebrow">Catálogo</span>
            <h2 className="section__title">Todas las prendas</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--s6)' }}>
            {status === 'ready' && (
              <span className="toolbar__count">{products.length} piezas</span>
            )}
            <select
              aria-label="Ordenar"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
            >
              <option value="newest">Más nuevo</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
            </select>
            {isAdmin && (
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => setForm({ mode: 'new' })}
              >
                + Nuevo
              </button>
            )}
          </div>
        </div>

        {status === 'loading' && (
          <ul className="skeleton" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <li key={i} className="skeleton__cell" />
            ))}
          </ul>
        )}

        {status === 'error' && (
          <div className="state state--error">
            <p className="state__title">Algo se interpuso</p>
            <p>No pudimos cargar la colección.</p>
            <p style={{ marginTop: 'var(--s6)' }}>
              <button type="button" className="btn btn--ghost" onClick={load}>
                Reintentar
              </button>
            </p>
          </div>
        )}

        {status === 'ready' && products.length === 0 && (
          <div className="state">
            <p className="state__title">La colección está en camino</p>
            <p>Vuelve pronto para descubrir las primeras piezas.</p>
          </div>
        )}

        {status === 'ready' && products.length > 0 && (
          <ul className="grid">
            {sorted.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={handleAdd}
                admin={isAdmin}
                onEdit={(p) => setForm({ mode: 'edit', product: p })}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer__cols">
          <div>
            <div className="site-footer__brand">Atelier</div>
            <p>
              Ropa de diseñador para quienes eligen menos, pero mejor. Envíos a
              todo Chile.
            </p>
          </div>
          <div>
            <h4>Tienda</h4>
            <ul>
              <li><a href="#catalogo">Vestuario</a></li>
              <li><a href="#catalogo">Accesorios</a></li>
              <li><a href="#destacados">Colecciones</a></li>
            </ul>
          </div>
          <div>
            <h4>Casa</h4>
            <ul>
              <li><a href="#top">Sobre Atelier</a></li>
              <li><a href="#top">Envíos y cambios</a></li>
              <li><a href="#top">Contacto</a></li>
            </ul>
          </div>
        </div>
        <div className="site-footer__base">
          <span>© 2026 Atelier</span>
          <span>Santiago, Chile</span>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--ink)',
            color: 'var(--bone)',
            padding: '12px 24px',
            fontSize: '12px',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            zIndex: 50,
          }}
        >
          {toast}
        </div>
      )}

      {cartOpen && (
        <Cart
          items={cart}
          onClose={() => setCartOpen(false)}
          onChangeQty={changeQty}
          onRemove={removeItem}
          onCheckout={checkout}
        />
      )}

      {loginOpen && (
        <LoginForm
          onSuccess={(s) => {
            setSession(s);
            if (s.user.role !== 'admin') {
              showToast('Ingresaste como cliente; solo un admin gestiona el catálogo.');
            }
          }}
          onClose={() => setLoginOpen(false)}
        />
      )}

      {form.mode !== 'closed' && (
        <ProductForm
          product={form.mode === 'edit' ? form.product : null}
          onSubmit={handleSubmit}
          onClose={() => setForm({ mode: 'closed' })}
        />
      )}
    </>
  );
}

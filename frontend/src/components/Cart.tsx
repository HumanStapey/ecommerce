import type { CartItem } from '../types';

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

interface Props {
  items: CartItem[];
  onClose: () => void;
  onChangeQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

export function Cart({ items, onClose, onChangeQty, onRemove, onCheckout }: Props) {
  const currency = items[0]?.product.currency ?? 'CLP';
  const subtotal = items.reduce(
    (sum, i) => sum + i.product.priceCents * i.qty,
    0,
  );
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="drawer" onClick={onClose}>
      <div
        className="cart"
        role="dialog"
        aria-modal="true"
        aria-label="Carro"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="cart__head">
          <h2 className="cart__title">
            Carro{count > 0 ? ` (${count})` : ''}
          </h2>
          <button className="drawer__close" aria-label="Cerrar carro" onClick={onClose}>
            ×
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart__empty">
            <p className="state__title">Tu carro está vacío</p>
            <p>Añade prendas desde el catálogo.</p>
          </div>
        ) : (
          <>
            <ul className="cart__list">
              {items.map(({ product, qty }) => (
                <li key={product.id} className="cart__item">
                  <div className="cart__thumb">
                    {product.imageUrl && (
                      <img src={product.imageUrl} alt={product.name} />
                    )}
                  </div>
                  <div className="cart__info">
                    <span className="cart__name">{product.name}</span>
                    <span className="cart__price">
                      {formatPrice(product.priceCents, product.currency)}
                    </span>
                    <div className="cart__qty">
                      <button
                        aria-label="Quitar una unidad"
                        onClick={() => onChangeQty(product.id, -1)}
                      >
                        −
                      </button>
                      <span>{qty}</span>
                      <button
                        aria-label="Añadir una unidad"
                        onClick={() => onChangeQty(product.id, 1)}
                      >
                        +
                      </button>
                      <button
                        className="cart__remove"
                        onClick={() => onRemove(product.id)}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="cart__foot">
              <div className="cart__subtotal">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              <button className="btn cart__checkout" onClick={onCheckout}>
                Finalizar compra
              </button>
              <p className="cart__note">Pago simulado — aún sin pasarela real.</p>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}

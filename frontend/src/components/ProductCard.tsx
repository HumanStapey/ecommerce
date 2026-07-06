import type { Product } from '../types';

function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

// Segunda "foto" en hover: si la imagen es de picsum, su variante en
// escala de grises es genuinamente otra toma. Con fotografía real, aquí
// iría la segunda imagen del producto.
function altImage(url: string | null): string | null {
  if (!url || !url.includes('picsum.photos')) return null;
  return url + (url.includes('?') ? '&' : '?') + 'grayscale';
}

interface Props {
  product: Product;
  onAdd: (product: Product) => void;
  admin: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductCard({ product, onAdd, admin, onEdit, onDelete }: Props) {
  const alt = altImage(product.imageUrl);
  const soldOut = product.stock <= 0;

  return (
    <li className="product">
      <div className="product__media">
        <a className="product__link" href="#catalogo" aria-label={product.name}>
          {product.imageUrl ? (
            <>
              <img
                className="product__img product__img--main"
                src={product.imageUrl}
                alt={product.name}
                loading="lazy"
              />
              {alt && (
                <img
                  className="product__img product__img--alt"
                  src={alt}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
              )}
            </>
          ) : (
            <div className="product__placeholder" />
          )}
        </a>

        {!soldOut && (
          <button
            type="button"
            className="product__add"
            onClick={() => onAdd(product)}
          >
            Añadir
          </button>
        )}
      </div>

      <div className="product__body">
        <h3 className="product__name">{product.name}</h3>
        {soldOut ? (
          <span className="product__soldout">Agotado</span>
        ) : (
          <span className="product__price">
            {formatPrice(product.priceCents, product.currency)}
          </span>
        )}
      </div>

      {admin && (
        <div className="product__admin">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => onEdit(product)}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={() => onDelete(product)}
          >
            Eliminar
          </button>
        </div>
      )}
    </li>
  );
}

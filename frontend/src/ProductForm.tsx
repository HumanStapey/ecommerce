import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Product, ProductInput } from './types';

interface Props {
  // Si viene un producto, el formulario edita; si no, crea uno nuevo.
  product: Product | null;
  onSubmit: (input: ProductInput) => Promise<void>;
  onClose: () => void;
}

export function ProductForm({ product, onSubmit, onClose }: Props) {
  const isEdit = product !== null;

  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  // El backend guarda el precio en centavos; aquí trabajamos en la unidad
  // principal (ej. pesos) y convertimos al enviar.
  const [price, setPrice] = useState(
    product ? String(product.priceCents / 100) : '',
  );
  const [currency, setCurrency] = useState(product?.currency ?? 'CLP');
  const [stock, setStock] = useState(String(product?.stock ?? 0));
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? '');
  const [isActive, setIsActive] = useState(product?.isActive ?? true);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setError('El precio debe ser un número mayor o igual a 0.');
      return;
    }

    const input: ProductInput = {
      name: name.trim(),
      description: description.trim(),
      priceCents: Math.round(priceNum * 100),
      currency: currency.trim() || 'CLP',
      stock: Math.max(0, Math.trunc(Number(stock) || 0)),
      imageUrl: imageUrl.trim() || null,
      isActive,
    };

    setSaving(true);
    try {
      await onSubmit(input);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal__head">
          <h2 className="modal__title">
            {isEdit ? 'Editar producto' : 'Nuevo producto'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Cerrar"
          >
            ×
          </button>
        </header>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Nombre</span>
            <input
              className="field__input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Descripción</span>
            <textarea
              className="field__input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field__label">Precio</span>
              <input
                className="field__input"
                type="number"
                min={0}
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </label>

            <label className="field field--narrow">
              <span className="field__label">Moneda</span>
              <input
                className="field__input"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                maxLength={3}
              />
            </label>

            <label className="field field--narrow">
              <span className="field__label">Stock</span>
              <input
                className="field__input"
                type="number"
                min={0}
                step={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span className="field__label">Imagen (URL o /products/archivo.jpg)</span>
            <input
              className="field__input"
              type="text"
              placeholder="/products/mi-producto.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </label>

          <label className="checkbox">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Producto activo</span>
          </label>

          {error && <p className="form__error">{error}</p>}

          <div className="form__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

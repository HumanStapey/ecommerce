import { useState } from 'react';
import type { Session } from '../types';

const NAV = [
  { label: 'Inicio', href: '#top' },
  { label: 'Vestuario', href: '#catalogo' },
  { label: 'Accesorios', href: '#catalogo' },
  { label: 'Colecciones', href: '#destacados' },
];

interface Props {
  cartCount: number;
  session: Session | null;
  onLoginClick: () => void;
  onLogout: () => void;
  onCartClick: () => void;
}

export function Header({
  cartCount,
  session,
  onLoginClick,
  onLogout,
  onCartClick,
}: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isAdmin = session?.user.role === 'admin';

  return (
    <header className="site-header" id="top">
      <div className="site-header__left">
        <button
          className="menu-toggle site-header__auth"
          aria-label="Abrir menú"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          Menú
        </button>

        <nav className="site-header__nav" aria-label="Principal">
          {NAV.map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      <a className="wordmark" href="#top" aria-label="Atelier, inicio">
        Atelier
      </a>

      <div className="site-header__tools">
          {isAdmin ? (
          <button
            type="button"
            className="site-header__auth"
            onClick={onLogout}
            title={session?.user.email}
          >
            Salir
          </button>
        ) : (
          <button
            type="button"
            className="site-header__auth"
            onClick={onLoginClick}
          >
            Ingresar
          </button>
        )}

        <button
          type="button"
          onClick={onCartClick}
          aria-label={`Carro, ${cartCount} artículos`}
        >
          Carro ({cartCount})
        </button>
      </div>

      {drawerOpen && (
        <div className="drawer" onClick={() => setDrawerOpen(false)}>
          <div
            className="drawer__panel"
            role="dialog"
            aria-modal="true"
            aria-label="Navegación"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="drawer__close"
              aria-label="Cerrar menú"
              onClick={() => setDrawerOpen(false)}
            >
              ×
            </button>
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

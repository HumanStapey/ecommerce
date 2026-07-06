// Hero editorial full-bleed. La imagen es de respaldo de marca hasta tener
// fotografía propia (ver "fotografía real" en el plan).
const HERO_IMG = 'https://picsum.photos/seed/atelier-hero/1600/1200';

export function Hero() {
  return (
    <section className="hero" aria-label="Colección destacada">
      <img className="hero__img" src={HERO_IMG} alt="" />
      <div className="hero__scrim" />
      <div className="hero__inner">
        <span className="eyebrow hero__kicker">Otoño / Invierno 2026</span>
        <h1 className="hero__title">La forma del silencio</h1>
        <a className="hero__cta" href="#catalogo">
          Ver la colección
        </a>
      </div>
    </section>
  );
}

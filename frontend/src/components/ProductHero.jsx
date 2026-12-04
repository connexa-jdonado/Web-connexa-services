// Hero de página de producto (WFBuilder, FSMTool): badge, h1 con nombre y frase,
// descripción, dos CTA y, a la derecha, una ventana de navegador con la pieza visual.
// Estilos en globals.css (bloque "PRODUCT HERO", clases ph-hero-*).
export default function ProductHero({
  heroRef,
  badgeIcon,
  badgeText,
  name,
  claim,
  description,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  urlLabel,
  children,
}) {
  return (
    <div ref={heroRef} className="ph-hero">
      <svg className="ph-hero-dots">
        <defs>
          <pattern id="ph-hero-dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="#71B136" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ph-hero-dots)" />
      </svg>
      <div className="ph-hero-glow" />
      <div className="ph-hero-layout">
        <div className="ph-hero-left">
          <div className="ph-hero-badge">
            {badgeIcon}
            <span className="ph-hero-badge-text">{badgeText}</span>
          </div>
          <h1 className="ph-hero-h1">
            <span className="ph-hero-title">{name}<span className="wfbs-sr-only">: </span></span>
            <span className="ph-hero-claim">{claim}</span>
          </h1>
          <p className="ph-hero-desc">{description}</p>
          <div className="ph-hero-ctas">
            <button type="button" className="btn-primary" onClick={onPrimary}>{primaryLabel}</button>
            <button type="button" className="ph-hero-btn-secondary" onClick={onSecondary}>{secondaryLabel}</button>
          </div>
        </div>
        <div className="ph-hero-right">
          <div className="ph-hero-stage">
            <div className="ph-hero-stage-glow" />
            <div className="ph-hero-window">
              <div className="ph-hero-bar">
                <div className="ph-hero-bar-dot ph-hero-bar-dot--r" />
                <div className="ph-hero-bar-dot ph-hero-bar-dot--y" />
                <div className="ph-hero-bar-dot ph-hero-bar-dot--g" />
                <div className="ph-hero-url">
                  <span>{urlLabel}</span>
                </div>
              </div>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

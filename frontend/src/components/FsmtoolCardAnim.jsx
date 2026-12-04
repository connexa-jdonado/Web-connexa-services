import { useLang } from '@/context/LanguageContext';
import { useCardLoop, progress, fmtInt } from '@/components/WfbuilderCardAnim';

const L = (es, en) => [es, en];

const ICONS = {
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  map: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></>,
  check: <polyline points="5 12 10 17 19 8" />,
};
const Icon = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>;

// ── Línea de tiempo (ms) · bucle de 9 s ──────────────────────
const D = 9000;
const FINAL = 7200;
const DONE = 6400;
const BARS = [
  { key: 'res', icon: 'users', label: L('Recursos', 'Resources'), total: 1248, from: 600, to: 5000 },
  { key: 'cal', icon: 'calendar', label: L('Calendarios', 'Calendars'), total: 312, from: 1100, to: 5600 },
  { key: 'zon', icon: 'map', label: L('Zonas de trabajo', 'Work zones'), total: 46, from: 1600, to: 6200 },
];
const ZONES = BARS[2];
// Orden pseudoaleatorio fijo en que se encienden las zonas (17 y 46 son coprimos).
const RANK = Array.from({ length: ZONES.total }, (_, i) => (i * 17) % ZONES.total);
const TOTAL_CHANGES = BARS.reduce((acc, b) => acc + b.total, 0); // 1.606

export default function FsmtoolCardAnim() {
  const { lang } = useLang();
  const pick = (pair) => (lang === 'en' ? pair[1] : pair[0]);
  const { ref, t, frozen, bodyCls } = useCardLoop(D, FINAL);
  const done = t >= DONE;
  const zonesLit = Math.round(ZONES.total * progress(t, ZONES.from, ZONES.to));

  const sr = lang === 'en'
    ? 'Animation: FSMTool runs a bulk batch update on OFS. When it finishes: 1,248 resources, 312 calendars and 46 work zones updated, 1,606 changes with no errors in 41 s.'
    : 'Animación: FSMTool ejecuta una actualización masiva en lote sobre OFS. Al terminar: 1.248 recursos, 312 calendarios y 46 zonas de trabajo actualizados, 1.606 cambios sin errores en 41 s.';

  return (
    <div ref={ref} className={`pva${frozen ? ' frozen' : ''}`}>
      <div className={bodyCls} aria-hidden="true">
        <div className="pva-head">
          <span className="pva-label">{lang === 'en' ? 'FSMTool · Bulk operation' : 'FSMTool · Operación masiva'}</span>
          <span className="pva-chip">
            <span className={done ? 'off' : undefined}><i className="pva-dot" />{lang === 'en' ? 'Running' : 'En ejecución'}</span>
            <span className={done ? undefined : 'off'}><Icon n="check" />{lang === 'en' ? 'Completed' : 'Completado'}</span>
          </span>
        </div>
        <div className="pva-job">{lang === 'en' ? 'Batch #4821 · OFS update' : 'Lote #4821 · actualización en OFS'}</div>

        {/* Actualización en lote con barras de progreso */}
        <div className="pva-bars">
          {BARS.map((b) => {
            const p = progress(t, b.from, b.to);
            const full = p >= 1;
            return (
              <div key={b.key} className="pva-bar-row">
                <span className="pva-bar-ico"><Icon n={b.icon} /></span>
                <div className="pva-bar-main">
                  <div className="pva-bar-top">
                    <span>{pick(b.label)}</span>
                    <span className="pva-bar-pct">{Math.round(p * 100)} %</span>
                  </div>
                  <div className="pva-track"><span className="pva-fill" style={{ transform: `scaleX(${p.toFixed(3)})` }} /></div>
                </div>
                <span className="pva-bar-val">
                  <span key={`${b.key}-${done}`} className={done ? 'tick' : undefined}>{fmtInt(Math.round(b.total * p), lang)}</span>
                  <span className={`pva-bar-ok${full ? '' : ' pending'}`}><Icon n="check" /></span>
                </span>
              </div>
            );
          })}
        </div>

        {/* Grilla de zonas que se va encendiendo */}
        <div className="pva-zones-wrap">
          <div className="pva-head">
            <span className="pva-label">{lang === 'en' ? 'Zone map' : 'Mapa de zonas'}</span>
            <span className="pva-zones-count">{zonesLit} / {ZONES.total}</span>
          </div>
          <div className="pva-zones">
            {RANK.map((rank, i) => <span key={i} className={`pva-zone${rank < zonesLit ? ' on' : ''}`}><i /></span>)}
          </div>
        </div>

        <div className={`pva-banner pva-in${done ? '' : ' pending'}`}>
          <Icon n="check" />
          <span>{lang === 'en'
            ? `Batch completed · ${fmtInt(TOTAL_CHANGES, lang)} changes · 0 errors · 41 s`
            : `Lote completado · ${fmtInt(TOTAL_CHANGES, lang)} cambios · 0 errores · 41 s`}</span>
        </div>
      </div>
      <p className="pva-sr">{sr}</p>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/context/LanguageContext';

// ── Utilidades compartidas por las animaciones de las tarjetas de producto ──
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const progress = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
// Separador de miles explícito: Intl es-ES no agrupa números de 4 cifras (1248 → «1248»).
export const fmtInt = (n, lang) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '.');
export const fmtDec = (x, lang) => (lang === 'en' ? x.toFixed(1) : x.toFixed(1).replace('.', ','));

// Reloj de bucle: el prerender (y reduced motion) muestran el estado final; al hidratar,
// si la tarjeta no está en pantalla vuelve al inicio y arranca al entrar. Se pausa fuera
// de pantalla o con la pestaña oculta.
export function useCardLoop(duration, finalAt) {
  const ref = useRef(null);
  const [t, setT] = useState(finalAt);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduced(mq.matches);
    onMotion();
    mq.addEventListener?.('change', onMotion);
    const el = ref.current;
    if (!mq.matches && el) {
      const r = el.getBoundingClientRect();
      if (!(r.top < window.innerHeight && r.bottom > 0)) setT(0);
    }
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    let io;
    if ('IntersectionObserver' in window && el) {
      io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
      io.observe(el);
    } else {
      setInView(true);
    }
    return () => {
      mq.removeEventListener?.('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
    };
  }, []);

  useEffect(() => { if (reduced) setT(finalAt); }, [reduced, finalAt]);

  const running = inView && pageVisible && !reduced;
  useEffect(() => {
    if (!running) return undefined;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - last, 200);
      last = now;
      setT((p) => (p + dt >= duration ? 0 : p + dt));
    }, 50);
    return () => clearInterval(id);
  }, [running, duration]);

  const time = reduced ? finalAt : t;
  return {
    ref,
    t: time,
    reduced,
    frozen: !running,
    // Clases del cuerpo: fundido al cerrar el bucle y reinicio instantáneo de los estados al volver a empezar.
    bodyCls: `pva-body${time > duration - 320 ? ' out' : ''}${time < 80 ? ' reset' : ''}`,
  };
}

const ICONS = {
  bolt: <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  workflow: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="15" width="6" height="6" rx="1" /><path d="M9 6h4a3 3 0 0 1 3 3v6" /></>,
  sparkles: <><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" /><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z" /></>,
  check: <polyline points="5 12 10 17 19 8" />,
  send: <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></>,
};
export const PvaIcon = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>;

const L = (es, en) => [es, en];

// ── Línea de tiempo (ms) · bucle de 9,6 s ────────────────────
const D = 9600;
const FINAL = 8300;
const PHRASE = L('Si una orden falla, que un agente la revise y la reasigne', 'If an order fails, have an agent review and reassign it');
const TYPE_START = 300;
const TYPE_CH = 26;
const SEND = 1900;
const NODE_AT = [2100, 2400, 2700, 3000];
const RAIL_AT = 2200;
const LIVE_AT = 3300;
const EXEC = [3400, 8000];
const PULSE = 650;

const NODES = [
  { icon: 'bolt', t: L('Evento OFS', 'OFS event'), d: L('Orden creada', 'Order created') },
  { icon: 'workflow', t: L('Workflow', 'Workflow'), d: L('Asignar técnico', 'Assign tech') },
  { icon: 'sparkles', t: L('Agente IA', 'AI agent'), d: L('Revisa fallas', 'Fixes failures') },
  { icon: 'check', t: L('Resultado', 'Result'), d: L('Orden asignada', 'Order assigned') },
];
// Eventos que recorren el flujo; uno falla y el agente lo resuelve.
const EVENTS = [
  { id: 8419, at: 3900, text: L('Orden 5529 asignada', 'Order 5529 assigned'), time: 0.7 },
  { id: 8420, at: 4600, text: L('Orden 5530 asignada', 'Order 5530 assigned'), time: 0.9 },
  { id: 8421, at: 5300, fixAt: 6200, fail: L('Falla: técnico no disponible', 'Failure: technician unavailable'), text: L('Agente IA reasignó la orden', 'AI agent reassigned the order'), time: 1.4 },
  { id: 8422, at: 6900, text: L('Orden 5532 asignada', 'Order 5532 assigned'), time: 0.8 },
  { id: 8423, at: 7600, text: L('Orden 5533 asignada', 'Order 5533 assigned'), time: 0.8 },
];
const AGENT_STOP = 2 / 3; // posición del nodo «Agente IA» sobre el riel

export default function WfbuilderCardAnim() {
  const { lang } = useLang();
  const pick = (pair) => (lang === 'en' ? pair[1] : pair[0]);
  const { ref, t, frozen, bodyCls } = useCardLoop(D, FINAL);
  const pend = (on) => (on ? '' : ' pending');

  const phrase = pick(PHRASE);
  const typed = t < TYPE_START ? 0 : Math.min(phrase.length, Math.floor((t - TYPE_START) / TYPE_CH));
  const fail = EVENTS.find((e) => e.fixAt);
  const agentBusy = t >= fail.at && t < fail.fixAt;

  // Pulsos que viajan por el riel del flujo (fracción 0–1 del recorrido).
  const pulses = EVENTS.flatMap((e) => {
    const start = e.at - PULSE;
    const end = e.fixAt ? e.fixAt + 300 : e.at;
    if (t < start || t >= end) return [];
    let f;
    let bad = false;
    if (!e.fixAt) f = progress(t, start, e.at);
    else if (t < e.at) f = AGENT_STOP * progress(t, start, e.at);
    else if (t < e.fixAt) { f = AGENT_STOP; bad = true; }
    else f = AGENT_STOP + (1 - AGENT_STOP) * progress(t, e.fixAt, e.fixAt + 300);
    return [{ id: e.id, f, bad }];
  });

  // Registro en vivo: lo más nuevo arriba; se ven 3 filas.
  const rows = EVENTS.filter((e) => t >= e.at).reverse();

  // Contadores en vivo.
  const execs = 1236 + Math.floor(48 * progress(t, EXEC[0], EXEC[1]));
  const solved = t >= fail.fixAt ? 37 : 36;
  const avg = t >= 6900 ? 0.8 : 0.9;

  const sr = lang === 'en'
    ? `Animation: the WFBuilder assistant receives the sentence “${PHRASE[1]}”, builds a four-step flow and runs it live: OFS events come in, executions run and an AI agent solves a failure by reassigning the order. Today: 1,284 executions, 37 failures solved by agents and 0.8 s average time per execution.`
    : `Animación: el asistente de WFBuilder recibe la frase «${PHRASE[0]}», arma un flujo de cuatro pasos y lo ejecuta en vivo: entran eventos de OFS, corren las ejecuciones y un agente de IA resuelve una falla reasignando la orden. Hoy: 1.284 ejecuciones, 37 fallas resueltas por agentes y 0,8 s de tiempo medio por ejecución.`;

  return (
    <div ref={ref} className={`pva${frozen ? ' frozen' : ''}`}>
      <div className={bodyCls} aria-hidden="true">
        {/* Frase breve al asistente */}
        <div className="pva-prompt">
          <span className="pva-prompt-ico"><PvaIcon n="sparkles" /></span>
          <span className="pva-prompt-text">
            {phrase.slice(0, typed)}
            {t < SEND && <span className="pva-caret" />}
          </span>
          <span className={`pva-send${t >= SEND ? ' sent' : ''}`}><PvaIcon n="send" /></span>
        </div>

        {/* Mini flujo que se arma y se pone en marcha */}
        <div className="pva-head">
          <span className="pva-label">{lang === 'en' ? 'Flow · Order assignment' : 'Flujo · Asignación de órdenes'}</span>
          <span className={`pva-chip pva-in${pend(t >= LIVE_AT)}`}><span><i className="pva-dot" />{lang === 'en' ? 'Live' : 'Activo'}</span></span>
        </div>
        <div className="pva-flow">
          {NODES.map((n, i) => (
            <div key={i} className={`pva-node pva-in${pend(t >= NODE_AT[i])}${i === 2 && agentBusy ? ' busy' : ''}`}>
              <div className="pva-node-t"><PvaIcon n={n.icon} />{pick(n.t)}</div>
              <div className="pva-node-d">{pick(n.d)}</div>
            </div>
          ))}
          <div className={`pva-rail${t >= RAIL_AT ? ' drawn' : ''}`}>
            {[0, 1, 2, 3].map((i) => <span key={i} className="pva-tick" style={{ left: `${(i / 3) * 100}%` }} />)}
            {pulses.map((p) => (
              <span key={p.id} className={`pva-run${p.bad ? ' bad' : ''}`} style={{ transform: `translateX(${(p.f * 100).toFixed(1)}%)` }}><i /></span>
            ))}
          </div>
        </div>

        {/* Ejecuciones en vivo */}
        <div className="pva-label">{lang === 'en' ? 'Live executions' : 'Ejecuciones en vivo'}</div>
        <div className="pva-feed">
          {rows.map((e, idx) => {
            const fixed = e.fixAt && t >= e.fixAt;
            const failing = e.fixAt && !fixed;
            return (
              <div key={e.id} className={`pva-row${idx > 2 ? ' gone' : ''}`} style={{ transform: `translateY(${idx * 25}px)` }}>
                <div className="pva-row-in">
                  <span className={`pva-row-dot${failing ? ' bad' : ''}`} />
                  <span className="pva-row-id">#{e.id}</span>
                  <span className="pva-row-txt">
                    {e.fixAt && <span className={`bad${failing ? '' : ' off'}`}>{pick(e.fail)}</span>}
                    <span className={failing ? 'off' : undefined}>{pick(e.text)}</span>
                  </span>
                  <span className="pva-row-time">{failing ? '…' : `${fmtDec(e.time, lang)} s`}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contadores en vivo */}
        <div className="pva-stats">
          <div className="pva-stat">
            <span className="pva-stat-v">{fmtInt(execs, lang)}</span>
            <span className="pva-stat-l">{lang === 'en' ? 'Executions today' : 'Ejecuciones hoy'}</span>
          </div>
          <div className="pva-stat">
            <span key={solved} className="pva-stat-v tick">{solved}</span>
            <span className="pva-stat-l">{lang === 'en' ? 'Failures solved by agents' : 'Fallas resueltas por agentes'}</span>
          </div>
          <div className="pva-stat">
            <span key={avg} className="pva-stat-v tick">{fmtDec(avg, lang)} s</span>
            <span className="pva-stat-l">{lang === 'en' ? 'Avg. time per execution' : 'Tiempo medio por ejecución'}</span>
          </div>
        </div>
      </div>
      <p className="pva-sr">{sr}</p>
    </div>
  );
}

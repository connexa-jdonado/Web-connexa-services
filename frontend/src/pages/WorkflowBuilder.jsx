import { Fragment, useEffect, useRef, useState } from 'react';
import { Head } from 'vite-react-ssg';
import { useLang } from '@/context/LanguageContext';
import { useDemoForm, invalidProps } from '@/lib/demoForm';

const WB_CASOS = [
  {
    num: '01',
    titleEs: 'Automatización de actividades de field service', titleEn: 'Field Service Activity Automation',
    badgeEs: '✦ Automatización + IA', badgeEn: '✦ Automation + AI',
    descEs: 'Recibe eventos de tu field service en tiempo real, ejecuta acciones automáticas y notifica a Slack, Teams o sistemas externos sin escribir una línea de código.',
    descEn: 'Receive events from your field service in real time, execute automatic actions and notify Slack, Teams or external systems without writing a single line of code.',
  },
  {
    num: '02',
    titleEs: 'Agente de IA integrado', titleEn: 'Integrated AI Agent',
    badgeEs: '✦ IA nativa', badgeEn: '✦ Native AI',
    descEs: 'Conecta Slack, Teams o WhatsApp con tu plataforma de field service mediante un agente de IA. Consulta horarios, estados y datos de campo en lenguaje natural desde cualquier canal.',
    descEn: 'Connect Slack, Teams or WhatsApp with your field service platform through an AI agent. Query schedules, statuses and field data in natural language from any channel.',
  },
  {
    num: '03',
    titleEs: 'Backup de chats de Collaboration', titleEn: 'Collaboration Chat Backup',
    badgeEs: '✦ Automatización', badgeEn: '✦ Automation',
    descEs: 'Captura automáticamente todos los mensajes del chat de tu field service (por ejemplo, OFS Collaboration) y guárdalos en tu base de datos para auditoría y trazabilidad completa.',
    descEn: 'Automatically capture all chat messages from your field service (for example, OFS Collaboration) and store them in your database for complete audit and traceability.',
  },
  {
    num: '04',
    titleEs: 'Alerta inteligente de inventarios', titleEn: 'Smart Inventory Alert',
    badgeEs: '✦ IA disponible', badgeEn: '✦ AI available',
    descEs: 'Detecta cuando un técnico no tiene el inventario requerido y envía alertas instantáneas por Email, Slack o Teams al supervisor.',
    descEn: 'Detect when a technician lacks required inventory and send instant alerts via Email, Slack or Teams to the supervisor.',
  },
  {
    num: '05',
    titleEs: 'Monitoreo de formularios', titleEn: 'Form Monitoring',
    badgeEs: '✦ Automatización', badgeEn: '✦ Automation',
    descEs: 'Cada vez que se guarda un formulario en tu field service, envía la información automáticamente a cualquier sistema externo vía webhook o API.',
    descEn: 'Every time a form is saved in your field service, automatically send the information to any external system via webhook or API.',
  },
];

// Pedido del caso 01 en ES y EN. El texto completo se arma uniendo los segmentos
// (g = resaltado en verde), así la escritura carácter a carácter siempre coincide.
const CASO1_SEGS_ES = [
  { t: 'Crea un flujo que ', g: false },
  { t: 'tome todas las actividades no programadas ', g: true },
  { t: 'del recurso Buenos Aires y ', g: false },
  { t: 'las programe para mañana', g: true },
];
const CASO1_SEGS_EN = [
  { t: 'Create a flow that ', g: false },
  { t: 'takes all unscheduled activities ', g: true },
  { t: 'from the Buenos Aires resource and ', g: false },
  { t: 'schedules them for tomorrow', g: true },
];
const segsText = (segs) => segs.map((x) => x.t).join('');

const CASO2_TEXT = 'Cuántas actividades tiene asignadas el recurso García para mañana en zona norte';

// Duraciones (ms) de cada paso de las escenas animadas de los casos de uso
const S1_DUR = [450, 450, 450, 450, 550, 450, 450, 450, 700];
const S2_DUR = [700, 900, 1000, 800];
const S3_DUR = [650, 500, 650, 500, 650, 500, 700];
const S4_DUR = [500, 500, 750, 850, 700];
const S5_DUR = [550, 550, 550, 500, 800, 600];

const HOW_STEPS = [
  {
    titleEs: 'Ocurre un evento', titleEn: 'An event occurs',
    descEs: 'Una actividad se completa, un inventario cambia, un formulario se guarda.',
    descEn: 'An activity completes, inventory changes, a form is saved.',
    icon: <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  },
  {
    titleEs: 'El trigger lo captura', titleEn: 'The trigger catches it',
    descEs: 'WFBuilder lo recibe en tiempo real. Sin polling.',
    descEn: 'WFBuilder receives it in real time. No polling.',
    icon: <><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" fill="var(--accent)" stroke="none" /></>,
  },
  {
    titleEs: 'El workflow se ejecuta', titleEn: 'The workflow runs',
    descEs: 'Condiciones y acciones — con un nodo de IA que analiza y decide.',
    descEn: 'Conditions and actions — with an AI node that analyzes and decides.',
    icon: <><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></>,
  },
  {
    titleEs: 'Se integra con todo', titleEn: 'It integrates with everything',
    descEs: 'Slack, Teams, email, webhooks, APIs y bases de datos.',
    descEn: 'Slack, Teams, email, webhooks, APIs and databases.',
    icon: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></>,
  },
  {
    titleEs: 'Tu field service queda actualizado', titleEn: 'Your field service stays updated',
    descEs: 'El resultado vuelve a tu plataforma de field service. Ciclo cerrado.',
    descEn: 'The result goes back to your field service platform. Loop closed.',
    icon: <><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></>,
  },
];

const HOW_LOG = [
  { glyph: '⚡', es: '14:32:05 · OFS — Actividad #4512 «Instalación fibra» completada', en: '14:32:05 · OFS — Activity #4512 “Fiber install” completed' },
  { glyph: '◉', es: 'Trigger «Actividad completada» disparado — filtros verificados', en: 'Trigger “Activity completed” fired — filters verified' },
  { glyph: '✦', es: 'Nodo IA: cliente VIP detectado → notificación prioritaria', en: 'AI node: VIP customer detected → priority notification' },
  { glyph: '→', es: 'Slack #operaciones notificado · CRM actualizado vía API', en: 'Slack #operations notified · CRM updated via API' },
  { glyph: '✓', es: 'OFS actualizado — ciclo completado en 1.2 s', en: 'OFS updated — cycle completed in 1.2 s' },
];

// Reveal helper: opacity/transform según el paso de la escena
const rv = (on, dy = 8) => ({ opacity: on ? 1 : 0, transform: on ? 'none' : `translateY(${dy}px)`, transition: 'opacity 0.25s ease-out, transform 0.25s ease-out' });

// Avanza step según durations; al terminar espera holdMs y reinicia (loop)
function useSceneLoop(run, durations, holdMs) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!run) { setStep(0); return; }
    const t = step < durations.length
      ? setTimeout(() => setStep((s) => s + 1), durations[step])
      : setTimeout(() => setStep(0), holdMs);
    return () => clearTimeout(t);
  }, [run, step, durations, holdMs]);
  return step;
}

function WbsHeader({ left, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '14px' }}>
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }}>{left}</span>
      {right}
    </div>
  );
}

function WbsAiChip({ text }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'rgba(113,177,54,0.12)', border: '1px solid rgba(113,177,54,0.35)', borderRadius: '999px', padding: '3px 10px', fontFamily: 'var(--font-body)', fontSize: '10.5px', fontWeight: 600, color: 'var(--accent)', whiteSpace: 'nowrap' }}>✦ {text}</span>
  );
}

// Caso 01 — el prompt se escribe, el flujo se construye nodo a nodo y se ejecuta
function SceneFlujo({ active, reduced, tr }) {
  const segs = tr(CASO1_SEGS_ES, CASO1_SEGS_EN);
  const text = segsText(segs);
  const [chars, setChars] = useState(0);
  const typed = reduced || chars >= text.length;
  // Al cambiar de idioma con la escritura en curso, reinicia desde cero
  useEffect(() => { setChars(0); }, [text]);
  useEffect(() => {
    if (reduced) return;
    if (!active) { setChars(0); return; }
    if (chars < text.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 26);
      return () => clearTimeout(t);
    }
  }, [active, chars, reduced, text]);
  const raw = useSceneLoop(active && !reduced && typed, S1_DUR, 2600);
  const step = reduced ? S1_DUR.length : raw;
  const nodes = [
    { t: 'Trigger', d: tr('Actividad sin programar', 'Unscheduled activity') },
    { t: tr('Condición', 'Condition'), d: tr('Recurso = Buenos Aires', 'Resource = Buenos Aires') },
    { t: tr('Acción', 'Action'), d: tr('Programar → mañana', 'Schedule → tomorrow') },
    { t: 'Slack', d: tr('Notificar #despacho', 'Notify #dispatch') },
  ];
  return (
    <div style={{ background: '#0f172a', padding: '20px' }}>
      <WbsHeader left={tr('Asistente IA — Constructor', 'AI Assistant — Builder')} right={<WbsAiChip text={tr('construyendo flujo', 'building flow')} />} />
      <div style={{ border: '1px solid rgba(113,177,54,0.4)', borderRadius: '10px', padding: '14px 16px', marginBottom: '16px' }}>
        <p style={{ margin: 0, fontFamily: 'var(--font-body)', fontSize: '13.5px', lineHeight: 1.6, minHeight: '42px' }}>
          {(() => {
            let rem = reduced ? text.length : chars;
            return segs.map((seg, si) => {
              if (rem <= 0) return null;
              const show = seg.t.slice(0, rem);
              rem -= seg.t.length;
              return <span key={si} style={{ color: seg.g ? 'var(--accent)' : '#fff' }}>{show}</span>;
            });
          })()}
          {!reduced && <span style={{ display: 'inline-block', width: '2px', height: '1em', background: 'var(--accent)', marginLeft: '2px', verticalAlign: 'text-bottom', animation: 'blink 1s step-end infinite' }} />}
        </p>
      </div>
      <div className="wbs-flow">
        {nodes.map((n, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <svg className="wbs-flow-conn" width="26" height="10" viewBox="0 0 26 10" fill="none" aria-hidden="true" style={{ opacity: step >= i + 1 ? 1 : 0.15, transition: 'opacity 0.25s ease-out', flexShrink: 0, alignSelf: 'center' }}>
                <line x1="0" y1="5" x2="19" y2="5" stroke="rgba(113,177,54,0.6)" strokeWidth="1.5" strokeDasharray="4 3" />
                <polygon points="19,1.5 26,5 19,8.5" fill="rgba(113,177,54,0.55)" />
              </svg>
            )}
            <div className="wbs-flow-node" style={{ ...rv(step >= i + 1), borderColor: step >= i + 5 ? 'rgba(113,177,54,0.65)' : 'rgba(255,255,255,0.12)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '11.5px', fontWeight: 700, color: '#fff' }}>{n.t}</span>
                <span style={{ width: '14px', height: '14px', borderRadius: '50%', background: step >= i + 5 ? 'var(--accent)' : 'rgba(255,255,255,0.08)', color: '#0f172a', fontSize: '9px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.25s ease-out' }}>✓</span>
              </div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '10.5px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>{n.d}</div>
            </div>
          </Fragment>
        ))}
      </div>
      <div style={{ ...rv(step >= 9), marginTop: '16px', display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(113,177,54,0.1)', border: '1px solid rgba(113,177,54,0.35)', borderRadius: '10px', padding: '12px 14px' }}>
        <span style={{ color: 'var(--accent)', fontSize: '15px' }}>✓</span>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: '#fff' }}>{tr('12 actividades programadas para mañana — #despacho notificado', '12 activities scheduled for tomorrow — #dispatch notified')}</span>
      </div>
    </div>
  );
}

// Caso 02 — conversación con el agente de IA y respuesta con datos del field service
function SceneAgente({ active, reduced, tr }) {
  const raw = useSceneLoop(active && !reduced, S2_DUR, 3000);
  const step = reduced ? S2_DUR.length : raw;
  const rows = [
    ['08:30', tr('Instalación — Zona Norte', 'Install — North Zone')],
    ['11:00', tr('Reparación — Zona Norte', 'Repair — North Zone')],
    ['15:30', tr('Mantenimiento — Zona Norte', 'Maintenance — North Zone')],
  ];
  return (
    <div style={{ background: '#0f172a', padding: '20px' }}>
      <WbsHeader left={tr('#operaciones · Slack', '#operations · Slack')} right={<WbsAiChip text={tr('Agente Connexa', 'Connexa Agent')} />} />
      <div style={{ ...rv(step >= 1), display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
        <div style={{ maxWidth: '85%', background: 'rgba(255,255,255,0.08)', borderRadius: '12px 12px 2px 12px', padding: '10px 14px', fontFamily: 'var(--font-body)', fontSize: '13px', color: '#fff', lineHeight: 1.5 }}>
          {tr('¿', '')}{tr(CASO2_TEXT, 'How many activities does resource García have tomorrow in the north zone')}?
        </div>
      </div>
      {!reduced && step === 2 && (
        <div style={{ display: 'flex', gap: '4px', padding: '8px 2px', alignItems: 'center' }} aria-hidden="true">
          {[0, 1, 2].map((d) => (
            <span key={d} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(113,177,54,0.7)', animation: `blink 1.2s step-end ${d * 0.35}s infinite` }} />
          ))}
        </div>
      )}
      <div style={{ ...rv(step >= 3), display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
        <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: 'rgba(113,177,54,0.15)', border: '1px solid rgba(113,177,54,0.4)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontSize: '12px', flexShrink: 0 }}>✦</span>
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '2px 12px 12px 12px', padding: '12px 14px' }}>
          <p style={{ margin: '0 0 10px 0', fontFamily: 'var(--font-body)', fontSize: '13px', color: '#fff', lineHeight: 1.5 }}>
            {tr('García tiene 3 actividades mañana en zona norte:', 'García has 3 activities tomorrow in the north zone:')}
          </p>
          {rows.map((r, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', padding: '6px 0', borderTop: '1px solid rgba(255,255,255,0.07)', fontFamily: 'var(--font-body)', fontSize: '12.5px' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>{r[0]}</span>
              <span style={{ color: 'rgba(255,255,255,0.75)' }}>{r[1]}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...rv(step >= 4), marginTop: '14px', textAlign: 'right' }}>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{tr('Datos en vivo de tu field service · respondido en 0.9 s', 'Live data from your field service · answered in 0.9 s')}</span>
      </div>
    </div>
  );
}

// Caso 03 — los chats de Collaboration se respaldan en la base de datos
function SceneBackup({ active, reduced, tr }) {
  const raw = useSceneLoop(active && !reduced, S3_DUR, 2800);
  const step = reduced ? S3_DUR.length : raw;
  const msgs = [
    ['García', tr('Llegué al sitio, cliente ausente', 'On site, customer absent'), '14:02'],
    ['Supervisor', tr('Espera 10 min y reintenta', 'Wait 10 min and retry'), '14:04'],
    ['García', tr('Cliente llegó, iniciando instalación', 'Customer arrived, starting install'), '14:11'],
  ];
  return (
    <div style={{ background: '#0f172a', padding: '20px' }}>
      <WbsHeader left="OFS Collaboration" right={<WbsAiChip text={tr('backup automático', 'auto backup')} />} />
      <div className="wbs-split">
        <div style={{ flex: 1, minWidth: 0 }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ ...rv(step >= i * 2 + 1), marginBottom: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '3px' }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 700, color: 'var(--accent)' }}>{m[0]}</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>{m[2]}</span>
              </div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.45 }}>{m[1]}</div>
            </div>
          ))}
        </div>
        <svg className="wbs-split-conn" width="30" height="14" viewBox="0 0 30 14" fill="none" aria-hidden="true" style={{ flexShrink: 0, alignSelf: 'center' }}>
          <line x1="0" y1="7" x2="22" y2="7" stroke="rgba(113,177,54,0.55)" strokeWidth="1.5" strokeDasharray="4 3" className="wfb-how-dash" style={{ animation: 'dashFlow 1.5s linear infinite' }} />
          <polygon points="22,3 30,7 22,11" fill="rgba(113,177,54,0.5)" />
        </svg>
        <div style={{ flex: 1, minWidth: 0, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '10px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>backup_collaboration</span>
          </div>
          {msgs.map((m, i) => (
            <div key={i} style={{ ...rv(step >= i * 2 + 2, 4), display: 'flex', gap: '8px', padding: '5px 0', borderTop: '1px solid rgba(255,255,255,0.06)', fontFamily: 'var(--font-body)', fontSize: '10.5px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>#{1042 + i}</span>
              <span style={{ color: 'rgba(255,255,255,0.4)', flexShrink: 0 }}>{m[2]}</span>
              <span style={{ color: 'rgba(255,255,255,0.65)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m[1]}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...rv(step >= 7), marginTop: '14px', display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(113,177,54,0.1)', border: '1px solid rgba(113,177,54,0.35)', borderRadius: '10px', padding: '10px 14px' }}>
        <span style={{ color: 'var(--accent)', fontSize: '14px' }}>✓</span>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '12.5px', color: '#fff' }}>{tr('3/3 mensajes respaldados — trazabilidad completa para auditoría', '3/3 messages backed up — full traceability for audit')}</span>
      </div>
    </div>
  );
}

// Caso 04 — checklist de inventario con faltante que dispara la alerta
function SceneInventario({ active, reduced, tr }) {
  const raw = useSceneLoop(active && !reduced, S4_DUR, 2800);
  const step = reduced ? S4_DUR.length : raw;
  const items = [
    [tr('ONT Router AX-200', 'ONT Router AX-200'), true],
    [tr('Cable drop 50 m', 'Drop cable 50 m'), true],
    [tr('Modem XR-500', 'Modem XR-500'), false],
  ];
  return (
    <div style={{ background: '#0f172a', padding: '20px' }}>
      <WbsHeader left={tr('Inventario — Van 24 · Téc. García', 'Inventory — Van 24 · Tech García')} right={<WbsAiChip text={tr('detección automática', 'auto detection')} />} />
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '6px 14px', marginBottom: '14px' }}>
        {items.map((it, i) => {
          const missing = !it[1];
          const on = step >= i + 1;
          return (
            <div key={i} style={{ ...rv(on, 4), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '9px 0', borderTop: i > 0 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '12.5px', color: missing ? '#FF8A80' : 'rgba(255,255,255,0.8)' }}>{it[0]}</span>
              {missing ? (
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.06em', color: '#FF8A80', background: 'rgba(255,95,87,0.12)', border: '1px solid rgba(255,95,87,0.35)', borderRadius: '999px', padding: '2px 9px', whiteSpace: 'nowrap' }}>{tr('FALTANTE', 'MISSING')}</span>
              ) : (
                <span style={{ color: 'var(--accent)', fontSize: '13px' }}>✓</span>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ ...rv(step >= 4), background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderLeft: '3px solid var(--accent)', borderRadius: '10px', padding: '12px 14px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '5px' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 700, color: '#fff' }}>{tr('Slack · #supervisores', 'Slack · #supervisors')}</span>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>{tr('ahora', 'now')}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-body)', fontSize: '12.5px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
          ⚠ {tr('García sin Modem XR-500 para la actividad #4512 de las 09:30', 'García is missing Modem XR-500 for activity #4512 at 09:30')}
        </div>
      </div>
      <div style={{ ...rv(step >= 5), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>{tr('+ copia por Email al supervisor de zona', '+ Email copy to the zone supervisor')}</span>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, color: 'var(--accent)' }}>{tr('Notificado en 0.8 s', 'Notified in 0.8 s')}</span>
      </div>
    </div>
  );
}

// Caso 05 — el formulario se completa, se guarda y viaja al sistema externo
function SceneFormulario({ active, reduced, tr }) {
  const raw = useSceneLoop(active && !reduced, S5_DUR, 2800);
  const step = reduced ? S5_DUR.length : raw;
  const fields = [
    [tr('Cliente', 'Customer'), 'María López'],
    [tr('Dirección', 'Address'), 'Av. Córdoba 1180'],
    [tr('Firma digital', 'Digital signature'), '✓'],
  ];
  return (
    <div style={{ background: '#0f172a', padding: '20px' }}>
      <WbsHeader left={tr('Formulario de field service — Acta de instalación', 'Field service form — Install report')} right={<WbsAiChip text={tr('sync automático', 'auto sync')} />} />
      <div className="wbs-s5">
        <div style={{ flex: '1 1 55%', minWidth: 0, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '12px 14px' }}>
          {fields.map((f, i) => (
            <div key={i} style={{ marginBottom: i < 2 ? '10px' : 0 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '10px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: '3px' }}>{f[0]}</div>
              <div style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${step >= i + 1 ? 'rgba(113,177,54,0.45)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '7px', padding: '7px 10px', fontFamily: 'var(--font-body)', fontSize: '12.5px', color: step >= i + 1 ? '#fff' : 'rgba(255,255,255,0.2)', minHeight: '17px', transition: 'border-color 0.25s ease-out, color 0.25s ease-out' }}>
                {step >= i + 1 ? f[1] : '—'}
              </div>
            </div>
          ))}
          <div style={{ marginTop: '12px', textAlign: 'right' }}>
            <span style={{ display: 'inline-block', background: step >= 4 ? 'var(--accent)' : 'rgba(113,177,54,0.25)', color: step >= 4 ? '#fff' : 'rgba(255,255,255,0.5)', borderRadius: '7px', padding: '7px 16px', fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 700, transform: step === 4 ? 'scale(0.96)' : 'none', transition: 'background 0.2s ease-out, transform 0.15s ease-out' }}>
              {step >= 4 ? tr('Guardado ✓', 'Saved ✓') : tr('Guardar', 'Save')}
            </span>
          </div>
        </div>
        <div className="wbs-s5-mid" style={{ flexShrink: 0, alignSelf: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
          <span style={{ ...rv(step >= 5, 0), fontFamily: 'var(--font-body)', fontSize: '10px', color: 'var(--accent)', background: 'rgba(113,177,54,0.1)', border: '1px solid rgba(113,177,54,0.35)', borderRadius: '6px', padding: '3px 8px', whiteSpace: 'nowrap' }}>{'{ form: #8841 }'}</span>
          <svg width="34" height="14" viewBox="0 0 34 14" fill="none" aria-hidden="true">
            <line x1="0" y1="7" x2="26" y2="7" stroke="rgba(113,177,54,0.55)" strokeWidth="1.5" strokeDasharray="4 3" className="wfb-how-dash" style={{ animation: step >= 5 ? 'dashFlow 1.2s linear infinite' : 'none', opacity: step >= 5 ? 1 : 0.25, transition: 'opacity 0.25s ease-out' }} />
            <polygon points="26,3 34,7 26,11" fill="rgba(113,177,54,0.5)" />
          </svg>
        </div>
        <div style={{ flex: '1 1 32%', minWidth: 0, alignSelf: 'center', background: 'rgba(255,255,255,0.03)', border: `1px solid ${step >= 6 ? 'rgba(113,177,54,0.5)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '10px', padding: '14px', textAlign: 'center', transition: 'border-color 0.25s ease-out' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" aria-hidden="true" style={{ marginBottom: '6px' }}><rect x="2" y="2" width="20" height="8" rx="2" /><rect x="2" y="14" width="20" height="8" rx="2" /><line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" /></svg>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '12px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>{tr('Sistema legado / ERP', 'Legacy system / ERP')}</div>
          <span style={{ ...rv(step >= 6, 4), display: 'inline-block', fontFamily: 'var(--font-body)', fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)', background: 'rgba(113,177,54,0.12)', border: '1px solid rgba(113,177,54,0.4)', borderRadius: '999px', padding: '2px 10px' }}>200 OK</span>
        </div>
      </div>
      <div style={{ ...rv(step >= 6), marginTop: '14px', textAlign: 'center' }}>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '11.5px', color: 'rgba(255,255,255,0.45)' }}>{tr('Cada formulario guardado en tu field service se sincroniza vía API — sin intervención manual', 'Every form saved in your field service syncs via API — no manual intervention')}</span>
      </div>
    </div>
  );
}

// Capa de inteligencia — pipeline: eventos del field service → base de datos → agente LLM
const INT_PIPE_DUR = [700, 500, 700, 500, 700, 500, 900];
const INT_DEMO_DUR = [800, 900, 900, 1400, 2200, 800, 900, 900, 1400];

function LlmPipeline({ active, reduced, tr }) {
  const raw = useSceneLoop(active && !reduced, INT_PIPE_DUR, 2400);
  const step = reduced ? INT_PIPE_DUR.length : raw;
  const events = [
    { g: '⚡', t: tr('Ruta iniciada · 08:15', 'Route started · 08:15') },
    { g: '✓', t: tr('Actividad completada', 'Activity completed') },
    { g: '▤', t: tr('Formulario guardado', 'Form saved') },
  ];
  const inserts = step >= 6 ? 3 : step >= 4 ? 2 : step >= 2 ? 1 : 0;
  const counts = ['1.248.301', '1.248.302', '1.248.303', '1.248.304'];
  const countsEn = ['1,248,301', '1,248,302', '1,248,303', '1,248,304'];
  const conn = (delay) => (
    <div className="wfb-int-conn" aria-hidden="true">
      <svg width="46" height="14" viewBox="0 0 46 14" fill="none">
        <line x1="0" y1="7" x2="38" y2="7" stroke="rgba(113,177,54,0.5)" strokeWidth="1.5" strokeDasharray="5 4" className="wfb-how-dash" style={{ animation: `dashFlow 2s linear ${delay}s infinite` }} />
        <polygon points="38,3 46,7 38,11" fill="rgba(113,177,54,0.45)" />
      </svg>
    </div>
  );
  return (
    <div className="wfb-int-pipe fade-up d1">
      <div className="wfb-int-node">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '14px', fontWeight: 700, color: '#fff' }}>{tr('Eventos de field service', 'Field service events')}</span>
          <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-body)', fontSize: '10.5px', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{tr('tiempo real', 'real time')}</span>
        </div>
        {events.map((e, i) => (
          <div key={i} className="wfb-int-chip" style={rv(step >= i * 2 + 1, 6)}>
            <span style={{ color: 'var(--accent)', flexShrink: 0 }}>{e.g}</span>{e.t}
          </div>
        ))}
      </div>
      {conn(0)}
      <div className="wfb-int-node">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '14px', fontWeight: 700, color: '#fff' }}>{tr('Base de datos', 'Database')}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '26px', fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>{tr(counts[inserts], countsEn[inserts])}</div>
        <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.45)', margin: '4px 0 12px' }}>{tr('registros guardados', 'stored records')}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {[tr('actividades', 'activities'), tr('rutas', 'routes'), tr('recursos', 'resources'), tr('inventarios', 'inventory')].map((t, i) => (
            <span key={i} style={{ fontFamily: 'var(--font-body)', fontSize: '10.5px', color: 'rgba(255,255,255,0.55)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '3px 8px' }}>{t}</span>
          ))}
        </div>
      </div>
      {conn(0.4)}
      <div className="wfb-int-node wfb-int-node--ai" style={{ boxShadow: step >= 7 ? '0 0 36px rgba(113,177,54,0.18)' : 'none', transition: 'box-shadow 0.25s ease-out' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <svg width="20" height="17" viewBox="0 0 28 24" fill="none" aria-hidden="true">
            <path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.4" strokeLinejoin="round" />
            <path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.3" strokeLinejoin="round" opacity="0.7" />
            <path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.3" strokeLinejoin="round" opacity="0.5" />
          </svg>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '14px', fontWeight: 700, color: '#fff' }}>{tr('Agente de IA', 'AI Agent')}</span>
          <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-body)', fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em' }}>LLM</span>
        </div>
        <div style={{ fontFamily: 'var(--font-body)', fontSize: '12.5px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, marginBottom: '12px' }}>
          {tr('Lee los datos, entiende el contexto de tu operación y responde al instante.', 'Reads the data, understands your operation’s context and answers instantly.')}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {[tr('consultas', 'queries'), tr('gráficos', 'charts'), tr('alertas', 'alerts')].map((t, i) => (
            <span key={i} style={{ fontFamily: 'var(--font-body)', fontSize: '10.5px', fontWeight: 600, color: 'var(--accent)', background: 'rgba(113,177,54,0.1)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '999px', padding: '3px 10px' }}>✦ {t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Demo del agente: consultas en chat con gráficos generados sobre los datos
function LlmDemo({ active, reduced, tr }) {
  const raw = useSceneLoop(active && !reduced, INT_DEMO_DUR, 3400);
  const step = reduced ? INT_DEMO_DUR.length : raw;
  const bars2 = [['Martínez', 94, true], ['García', 88, false], ['López', 81, false], ['Ruiz', 76, false]];
  const dots = (
    <div style={{ display: 'flex', gap: '4px', padding: '6px 2px 14px', alignItems: 'center' }} aria-hidden="true">
      {[0, 1, 2].map((d) => (
        <span key={d} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(113,177,54,0.7)', animation: `blink 1.2s step-end ${d * 0.35}s infinite` }} />
      ))}
    </div>
  );
  const userBubble = (on, text) => (
    <div style={{ ...rv(on), display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
      <div style={{ maxWidth: '85%', background: 'rgba(255,255,255,0.08)', borderRadius: '12px 12px 2px 12px', padding: '10px 14px', fontFamily: 'var(--font-body)', fontSize: '13.5px', color: '#fff', lineHeight: 1.5 }}>{text}</div>
    </div>
  );
  const chartCaption = (
    <div style={{ fontFamily: 'var(--font-body)', fontSize: '10.5px', color: 'rgba(255,255,255,0.35)', marginTop: '10px' }}>
      ✦ {tr('Generado por el agente sobre datos en vivo de tu field service', 'Generated by the agent on live data from your field service')}
    </div>
  );
  return (
    <div className="wfb-int-demo fade-up d2">
      <div style={{ height: '38px', background: '#1e293b', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '7px' }}>
        <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FF5F57' }} />
        <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FFBD2E' }} />
        <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#28CA41' }} />
        <span style={{ marginLeft: '10px', fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Connexa Intelligence</span>
        <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{tr('conectado a tu field service · en vivo', 'connected to your field service · live')}</span>
      </div>
      <div style={{ background: '#0f172a', padding: '22px 24px' }}>
        {userBubble(step >= 1, tr('¿Cuántos técnicos iniciaron ruta?', 'How many technicians started their route?'))}
        {!reduced && step === 2 && dots}
        <div style={{ ...rv(step >= 3), display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '18px' }}>
          <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: 'rgba(113,177,54,0.15)', border: '1px solid rgba(113,177,54,0.4)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontSize: '12px', flexShrink: 0 }}>✦</span>
          <div style={{ flex: 1, minWidth: 0, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '2px 12px 12px 12px', padding: '12px 14px' }}>
            <p style={{ margin: '0 0 12px 0', fontFamily: 'var(--font-body)', fontSize: '13.5px', color: '#fff', lineHeight: 1.55 }}>
              {tr('425 técnicos ya iniciaron ruta — 1.243 todavía no la iniciaron:', "425 technicians have already started their route — 1,243 haven't started yet:")}
            </p>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '14px' }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '12px' }}>{tr('Estado de inicio de ruta — hoy', 'Route start status — today')}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ position: 'relative', width: '112px', height: '112px', flexShrink: 0 }}>
                  <svg viewBox="0 0 36 36" width="112" height="112" aria-hidden="true">
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeDasharray="25.5 74.5" strokeDashoffset={step >= 4 ? 0 : 25.5} style={{ transition: 'stroke-dashoffset 0.7s ease-out', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }} />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 800, color: '#fff', opacity: step >= 4 ? 1 : 0, transition: 'opacity 0.3s ease-out 0.5s' }}>25%</span>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '9px', color: 'rgba(255,255,255,0.45)' }}>{tr('iniciaron', 'started')}</span>
                  </div>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--accent)', flexShrink: 0 }} />
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'rgba(255,255,255,0.8)', flex: 1 }}>{tr('Iniciaron ruta', 'Started route')}</span>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '13px', fontWeight: 800, color: 'var(--accent)' }}>425</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'rgba(255,255,255,0.15)', flexShrink: 0 }} />
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'rgba(255,255,255,0.8)', flex: 1 }}>{tr('No iniciaron', 'Not started')}</span>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '13px', fontWeight: 800, color: 'rgba(255,255,255,0.6)' }}>{tr('1.243', '1,243')}</span>
                  </div>
                </div>
              </div>
              {chartCaption}
            </div>
          </div>
        </div>
        {userBubble(step >= 6, tr('¿Cuál es el técnico más performante de zona norte?', 'Who is the top performing technician in the north zone?'))}
        {!reduced && step === 7 && dots}
        <div style={{ ...rv(step >= 8), display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ width: '26px', height: '26px', borderRadius: '8px', background: 'rgba(113,177,54,0.15)', border: '1px solid rgba(113,177,54,0.4)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontSize: '12px', flexShrink: 0 }}>✦</span>
          <div style={{ flex: 1, minWidth: 0, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '2px 12px 12px 12px', padding: '12px 14px' }}>
            <p style={{ margin: '0 0 12px 0', fontFamily: 'var(--font-body)', fontSize: '13.5px', color: '#fff', lineHeight: 1.55 }}>
              {tr('Martínez lidera zona norte con 94% de cumplimiento y el mejor tiempo promedio por actividad.', 'Martínez leads the north zone with 94% completion and the best average time per activity.')}
            </p>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '14px' }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '12px' }}>{tr('Performance zona norte — últimos 30 días', 'North zone performance — last 30 days')}</div>
              {bars2.map(([name, v, top], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: i < 3 ? '9px' : 0 }}>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '11.5px', fontWeight: top ? 700 : 400, color: top ? 'var(--accent)' : 'rgba(255,255,255,0.6)', width: '64px', flexShrink: 0 }}>{name}{top ? ' ★' : ''}</span>
                  <div style={{ flex: 1, height: '10px', borderRadius: '5px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                    <div style={{ width: `${v}%`, height: '100%', borderRadius: '5px', background: top ? 'var(--accent)' : 'rgba(113,177,54,0.35)', transform: step >= 9 ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left', transition: `transform 0.55s ease-out ${i * 0.1}s` }} />
                  </div>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: '11.5px', fontWeight: 800, color: top ? 'var(--accent)' : 'rgba(255,255,255,0.5)', width: '34px', textAlign: 'right', flexShrink: 0, opacity: step >= 9 ? 1 : 0, transition: `opacity 0.3s ease-out ${0.5 + i * 0.1}s` }}>{v}%</span>
                </div>
              ))}
              {chartCaption}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Hero — canvas de workflow animado: el flujo se construye, ejecuta y repite
const HERO_DUR = [600, 600, 600, 700, 900, 800, 900];

function HeroCanvas({ active, reduced, tr }) {
  const raw = useSceneLoop(active && !reduced, HERO_DUR, 3000);
  const step = reduced ? HERO_DUR.length : raw;
  const [runs, setRuns] = useState(1024);
  useEffect(() => { if (step === 7 && !reduced) setRuns((r) => r + 1); }, [step, reduced]);
  const fmt = (n) => `${Math.floor(n / 1000)}${tr('.', ',')}${String(n % 1000).padStart(3, '0')}`;
  const connStroke = (on) => (on ? 'rgba(113,177,54,0.85)' : 'rgba(113,177,54,0.35)');
  const node = (key, pos, on, hot, icon, title, sub, check) => (
    <div key={key} style={{ position: 'absolute', left: pos[0], top: pos[1], width: '22%', ...rv(on, 10), background: '#1e293b', border: `1px solid ${hot ? 'rgba(113,177,54,0.65)' : 'rgba(255,255,255,0.12)'}`, borderRadius: '10px', padding: '10px 12px', boxShadow: hot ? '0 0 26px rgba(113,177,54,0.22)' : '0 8px 24px rgba(0,0,0,0.35)', transition: 'opacity 0.25s ease-out, transform 0.25s ease-out, border-color 0.25s ease-out, box-shadow 0.25s ease-out', zIndex: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ width: '24px', height: '24px', borderRadius: '7px', background: 'rgba(113,177,54,0.12)', border: '1px solid rgba(113,177,54,0.3)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '12px', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</div>
          <div style={{ fontFamily: 'var(--font-body)', fontSize: '10.5px', color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</div>
        </div>
        <span style={{ marginLeft: 'auto', width: '15px', height: '15px', borderRadius: '50%', flexShrink: 0, background: check ? 'var(--accent)' : 'rgba(255,255,255,0.08)', color: '#0f172a', fontSize: '9.5px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.25s ease-out' }}>✓</span>
      </div>
    </div>
  );
  const ic = {
    zap: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>,
    ai: <svg width="14" height="12" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.4" strokeLinejoin="round" /><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.3" strokeLinejoin="round" opacity="0.7" /></svg>,
    chat: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
    sync: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>,
  };
  return (
    <div style={{ position: 'relative', height: '460px', background: '#0d1426', overflow: 'hidden' }}>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.5, pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <pattern id="dots-hero-canvas" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" fill="rgba(113,177,54,0.25)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots-hero-canvas)" />
      </svg>

      {/* Conectores bezier */}
      <svg viewBox="0 0 700 460" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1 }} aria-hidden="true">
        <path d="M 175 198 C 210 198, 217 191, 252 191" fill="none" stroke={connStroke(step >= 4)} strokeWidth="1.6" strokeDasharray="6 4" className="wfb-how-dash" style={{ animation: 'dashFlow 1.4s linear infinite', opacity: step >= 2 ? 1 : 0, transition: 'opacity 0.3s ease-out, stroke 0.25s ease-out' }} />
        <path d="M 406 185 C 436 185, 425 78, 455 78" fill="none" stroke={connStroke(step >= 6)} strokeWidth="1.6" strokeDasharray="6 4" className="wfb-how-dash" style={{ animation: 'dashFlow 1.4s linear 0.2s infinite', opacity: step >= 3 ? 1 : 0, transition: 'opacity 0.3s ease-out, stroke 0.25s ease-out' }} />
        <path d="M 406 197 C 436 197, 425 308, 455 308" fill="none" stroke={connStroke(step >= 6)} strokeWidth="1.6" strokeDasharray="6 4" className="wfb-how-dash" style={{ animation: 'dashFlow 1.4s linear 0.4s infinite', opacity: step >= 3 ? 1 : 0, transition: 'opacity 0.3s ease-out, stroke 0.25s ease-out' }} />
        {[[175, 198, 2], [252, 191, 2], [406, 191, 3], [455, 78, 3], [455, 308, 3]].map(([cx, cy, s], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.5" fill="#0d1426" stroke="var(--accent)" strokeWidth="1.5" style={{ opacity: step >= s ? 1 : 0, transition: 'opacity 0.3s ease-out' }} />
        ))}
      </svg>

      {/* Etiquetas de rama */}
      <span style={{ position: 'absolute', left: '61%', top: '24%', ...rv(step >= 3, 4), fontFamily: 'var(--font-body)', fontSize: '9.5px', fontWeight: 600, color: 'var(--accent)', background: 'rgba(113,177,54,0.1)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '999px', padding: '2px 8px', zIndex: 2 }}>{tr('prioridad alta', 'high priority')}</span>
      <span style={{ position: 'absolute', left: '61%', top: '57%', ...rv(step >= 3, 4), fontFamily: 'var(--font-body)', fontSize: '9.5px', fontWeight: 600, color: 'rgba(255,255,255,0.55)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '999px', padding: '2px 8px', zIndex: 2 }}>{tr('estándar', 'standard')}</span>

      {/* Nodos */}
      {node('t', ['3%', '38%'], step >= 1, step >= 4, ic.zap, 'Trigger', tr('Actividad completada', 'Activity completed'), step >= 4)}
      {node('a', ['36%', '36.5%'], step >= 2, step >= 5, ic.ai, tr('Nodo IA', 'AI Node'), tr('Analiza y decide', 'Analyzes & decides'), step >= 6)}
      {node('s', ['65%', '12%'], step >= 3, step >= 6, ic.chat, 'Slack', tr('Notificar #vip', 'Notify #vip'), step >= 6)}
      {node('o', ['65%', '62%'], step >= 3, step >= 6, ic.sync, 'API', tr('Actualizar actividad', 'Update activity'), step >= 6)}

      {/* Overlay superior */}
      <div style={{ position: 'absolute', top: '12px', left: '14px', right: '14px', display: 'flex', alignItems: 'center', gap: '8px', zIndex: 3 }}>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '9.5px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>{tr('Constructor visual', 'Visual builder')}</span>
        <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-body)', fontSize: '10.5px', color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '999px', padding: '3px 10px' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />{tr('activo', 'active')}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-body)', fontSize: '10.5px', fontWeight: 600, color: 'var(--accent)', background: 'rgba(113,177,54,0.1)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '999px', padding: '3px 10px' }}>
          ▶ {fmt(runs)} {tr('ejecuciones hoy', 'runs today')}
        </span>
      </div>

      {/* Controles de zoom + minimapa */}
      <div style={{ position: 'absolute', left: '14px', bottom: '14px', display: 'flex', flexDirection: 'column', gap: '4px', zIndex: 3 }} aria-hidden="true">
        {['+', '−', '⤢'].map((g, i) => (
          <span key={i} style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', fontSize: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{g}</span>
        ))}
      </div>
      <div style={{ position: 'absolute', right: '14px', bottom: '14px', width: '64px', height: '42px', borderRadius: '6px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', zIndex: 3, padding: '6px' }} aria-hidden="true">
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <span style={{ position: 'absolute', left: '4%', top: '40%', width: '14px', height: '6px', borderRadius: '2px', background: 'rgba(113,177,54,0.45)' }} />
          <span style={{ position: 'absolute', left: '40%', top: '38%', width: '14px', height: '6px', borderRadius: '2px', background: 'rgba(113,177,54,0.45)' }} />
          <span style={{ position: 'absolute', left: '74%', top: '10%', width: '14px', height: '6px', borderRadius: '2px', background: 'rgba(113,177,54,0.3)' }} />
          <span style={{ position: 'absolute', left: '74%', top: '64%', width: '14px', height: '6px', borderRadius: '2px', background: 'rgba(113,177,54,0.3)' }} />
        </div>
      </div>

      {/* Toast de ejecución */}
      <div style={{ position: 'absolute', bottom: '16px', left: '50%', opacity: step >= 7 ? 1 : 0, transform: step >= 7 ? 'translateX(-50%)' : 'translateX(-50%) translateY(6px)', transition: 'opacity 0.25s ease-out, transform 0.25s ease-out', display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(113,177,54,0.12)', border: '1px solid rgba(113,177,54,0.4)', borderRadius: '999px', padding: '7px 16px', zIndex: 3, whiteSpace: 'nowrap' }}>
        <span style={{ color: 'var(--accent)', fontSize: '12px' }}>✓</span>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '11.5px', fontWeight: 600, color: '#fff' }}>{tr('Ejecución', 'Run')} #{fmt(runs)} · 1.2 s</span>
      </div>
    </div>
  );
}

// Demo E2E — historia interactiva: técnico → WFBuilder → field service, con capítulos clickeables
const E2E_DUR = [900, 1700, 700, 900, 1000, 800, 1000, 900];
const E2E_MSG_ES = 'Iniciar viaje';
const E2E_MSG_EN = 'Start trip';

function useStorySteps(run, durations, holdMs) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!run) { setStep(0); return; }
    const t = step < durations.length
      ? setTimeout(() => setStep((s) => s + 1), durations[step])
      : setTimeout(() => setStep(0), holdMs);
    return () => clearTimeout(t);
  }, [run, step, durations, holdMs]);
  return [step, setStep];
}

function E2EStory({ active, reduced, tr }) {
  const [rawStep, setRawStep] = useStorySteps(active && !reduced, E2E_DUR, 3500);
  const step = reduced ? E2E_DUR.length : rawStep;
  const msg = tr(E2E_MSG_ES, E2E_MSG_EN);
  const [chars, setChars] = useState(0);
  useEffect(() => {
    if (reduced) return;
    if (step < 3) { setChars(0); return; }
    if (step === 3 && chars < msg.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 32);
      return () => clearTimeout(t);
    }
  }, [step, chars, reduced, msg.length]);
  const shown = reduced ? msg : msg.slice(0, step > 3 ? msg.length : chars);
  const z1Hot = (step >= 1 && step <= 3) || step >= 8;
  const z2Hot = step >= 3 && step <= 6;
  const z3Hot = step >= 6;
  const zone = (hot) => ({ opacity: step === 0 ? 0.5 : hot ? 1 : 0.5, transform: hot ? 'scale(1.02)' : 'scale(0.98)', transition: 'opacity 0.35s ease-out, transform 0.35s ease-out' });
  const chapters = [
    { n: '1', lbl: tr('Técnico', 'Technician'), jump: 1, on: z1Hot },
    { n: '2', lbl: 'WFBuilder', jump: 4, on: z2Hot },
    { n: '3', lbl: 'Field service', jump: 7, on: z3Hot },
  ];
  const miniNode = (on, glyph, title, sub) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '9px', background: '#1e293b', border: `1px solid ${on ? 'rgba(113,177,54,0.65)' : 'rgba(255,255,255,0.12)'}`, borderRadius: '10px', padding: '9px 11px', boxShadow: on ? '0 0 20px rgba(113,177,54,0.18)' : 'none', transition: 'border-color 0.25s ease-out, box-shadow 0.25s ease-out' }}>
      <span style={{ width: '22px', height: '22px', borderRadius: '6px', background: 'rgba(113,177,54,0.12)', border: '1px solid rgba(113,177,54,0.3)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontSize: '11px', flexShrink: 0 }}>{glyph}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '11.5px', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>{title}</div>
        <div style={{ fontFamily: 'var(--font-body)', fontSize: '10px', color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</div>
      </div>
      <span style={{ marginLeft: 'auto', width: '13px', height: '13px', borderRadius: '50%', flexShrink: 0, background: on ? 'var(--accent)' : 'rgba(255,255,255,0.08)', color: '#0f172a', fontSize: '8px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.25s ease-out' }}>✓</span>
    </div>
  );
  return (
    <div>
      {/* Escenario */}
      <div className="wfb-e2e-stage fade-up d1">
        {/* Zona 1 — técnico + teléfono */}
        <div className="wfb-e2e-zone" style={zone(z1Hot)}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', justifyContent: 'center' }}>
            <svg className="wfb-e2e-tech" viewBox="0 0 120 170" width="84" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path d="M30 38 a30 26 0 0 1 60 0 z" fill="var(--accent)" />
              <rect x="24" y="36" width="72" height="7" rx="3.5" fill="var(--accent)" />
              <circle cx="60" cy="58" r="17" fill="#E9C39B" />
              <circle cx="54" cy="56" r="1.8" fill="#172554" />
              <circle cx="66" cy="56" r="1.8" fill="#172554" />
              <path d="M54 64 q6 5 12 0" stroke="#172554" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M38 84 q22 -10 44 0 l-3 48 h-38 z" fill="rgba(113,177,54,0.85)" />
              <rect x="42" y="100" width="36" height="5" rx="2.5" fill="rgba(255,255,255,0.75)" />
              <rect x="42" y="113" width="36" height="5" rx="2.5" fill="rgba(255,255,255,0.75)" />
              <path d="M42 90 q-14 8 -10 26" stroke="#E9C39B" strokeWidth="8" fill="none" strokeLinecap="round" />
              <path d="M78 90 q16 4 14 22" stroke="#E9C39B" strokeWidth="8" fill="none" strokeLinecap="round" />
              <rect x="85" y="105" width="14" height="22" rx="3" fill="#0b1220" stroke="rgba(113,177,54,0.6)" strokeWidth="1.5" />
              <rect x="46" y="132" width="11" height="28" rx="5" fill="#172554" />
              <rect x="63" y="132" width="11" height="28" rx="5" fill="#172554" />
              <rect x="44" y="157" width="15" height="8" rx="3" fill="#0d1426" />
              <rect x="61" y="157" width="15" height="8" rx="3" fill="#0d1426" />
            </svg>
            <div style={{ width: '212px', borderRadius: '20px', background: '#0b1220', border: '1px solid rgba(255,255,255,0.14)', overflow: 'hidden', boxShadow: '0 18px 50px rgba(0,0,0,0.45)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(113,177,54,0.2)', border: '1px solid rgba(113,177,54,0.45)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontSize: '11px', fontWeight: 800, flexShrink: 0 }}>C</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '11px', fontWeight: 700, color: '#fff' }}>Connexa Field Bot</div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '9.5px', color: 'var(--accent)' }}>{tr('en línea', 'online')}</div>
                </div>
              </div>
              <div style={{ padding: '12px 10px', minHeight: '220px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ ...rv(step >= 1, 5), alignSelf: 'flex-end', maxWidth: '88%', background: 'rgba(113,177,54,0.16)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '10px 10px 2px 10px', padding: '7px 10px', fontFamily: 'var(--font-body)', fontSize: '11px', color: '#fff', lineHeight: 1.45 }}>
                  {tr('¿Cuál es mi próxima actividad?', "What's my next activity?")}
                </div>
                <div style={{ ...rv(step >= 2, 5), alignSelf: 'flex-start', maxWidth: '88%', background: 'rgba(255,255,255,0.07)', borderRadius: '10px 10px 10px 2px', padding: '8px 10px', fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.55 }}>
                  <div>{tr('Tu próxima actividad es:', 'Your next activity is:')}</div>
                  <div style={{ marginTop: '4px' }}>
                    <div><span style={{ color: 'rgba(255,255,255,0.5)' }}>{tr('Actividad: ', 'Activity: ')}</span><span style={{ color: '#fff', fontWeight: 600 }}>#1234</span></div>
                    <div><span style={{ color: 'rgba(255,255,255,0.5)' }}>{tr('Dirección: ', 'Address: ')}</span><span style={{ color: '#fff' }}>Av. Córdoba 1456</span></div>
                    <div><span style={{ color: 'rgba(255,255,255,0.5)' }}>{tr('Horario de llegada: ', 'Arrival time: ')}</span><span style={{ color: '#fff' }}>12:35</span></div>
                  </div>
                </div>
                <div style={{ ...rv(step >= 3, 5), alignSelf: 'flex-end', maxWidth: '88%', background: 'rgba(113,177,54,0.16)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '10px 10px 2px 10px', padding: '7px 10px', fontFamily: 'var(--font-body)', fontSize: '11px', color: '#fff', lineHeight: 1.45 }}>
                  {shown}
                  {!reduced && step === 3 && <span style={{ display: 'inline-block', width: '2px', height: '0.9em', background: 'var(--accent)', marginLeft: '2px', verticalAlign: 'text-bottom', animation: 'blink 1s step-end infinite' }} />}
                  <span style={{ display: 'block', textAlign: 'right', fontSize: '9px', color: step >= 4 ? 'var(--accent)' : 'rgba(255,255,255,0.35)', transition: 'color 0.25s ease-out' }}>✓✓</span>
                </div>
                <div style={{ ...rv(step >= 8, 5), alignSelf: 'flex-start', maxWidth: '88%', background: 'rgba(255,255,255,0.07)', borderRadius: '10px 10px 10px 2px', padding: '7px 10px', fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.45 }}>
                  ✓ {tr('Viaje iniciado', 'Trip started')}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <span style={{ flex: 1, height: '24px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                <span style={{ color: 'var(--accent)', fontSize: '12px' }}>➤</span>
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '12px', fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }}>{tr('Técnico en campo', 'Field technician')}</div>
        </div>

        {/* Conector 1 */}
        <div className="wfb-e2e-conn" aria-hidden="true">
          <span style={{ opacity: step >= 3 && step < 5 ? 1 : 0, transition: 'opacity 0.3s ease-out', position: 'absolute', top: '-14px', left: 0 }}>
            <span className={step >= 3 ? 'wfb-e2e-fly' : ''} style={{ display: 'inline-flex', fontFamily: 'var(--font-body)', fontSize: '9.5px', fontWeight: 600, color: 'var(--accent)', background: '#0d1426', border: '1px solid rgba(113,177,54,0.45)', borderRadius: '999px', padding: '2px 8px', whiteSpace: 'nowrap' }}>💬 {tr('mensaje', 'message')}</span>
          </span>
          <svg width="96" height="14" viewBox="0 0 96 14" fill="none">
            <line x1="0" y1="7" x2="88" y2="7" stroke={step >= 3 ? 'rgba(113,177,54,0.8)' : 'rgba(113,177,54,0.35)'} strokeWidth="1.5" strokeDasharray="5 4" className="wfb-how-dash" style={{ animation: 'dashFlow 1.4s linear infinite', transition: 'stroke 0.25s ease-out' }} />
            <polygon points="88,3 96,7 88,11" fill="rgba(113,177,54,0.5)" />
          </svg>
        </div>

        {/* Zona 2 — WFBuilder */}
        <div className="wfb-e2e-zone" style={{ ...zone(z2Hot), minWidth: 0 }}>
          <div style={{ background: '#0d1426', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '14px', boxShadow: '0 18px 50px rgba(0,0,0,0.45)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '12px' }}>
              <svg width="15" height="13" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.4" strokeLinejoin="round" /></svg>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>WFBuilder</span>
              <span style={{ marginLeft: 'auto', width: '7px', height: '7px', borderRadius: '50%', background: z2Hot ? 'var(--accent)' : 'rgba(255,255,255,0.15)', transition: 'background 0.25s ease-out' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {miniNode(step >= 4, '⚡', 'Trigger', tr('Mensaje del técnico', 'Technician message'))}
              {miniNode(step >= 5, '✦', tr('Agente IA', 'AI agent'), tr('Entiende: iniciar viaje a #1234', 'Understands: start trip to #1234'))}
              {miniNode(step >= 6, '▶', tr('Acción', 'Action'), tr('Marcar actividad #1234 en camino', 'Mark activity #1234 en route'))}
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '12px', fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }}>WFBuilder</div>
        </div>

        {/* Conector 2 */}
        <div className="wfb-e2e-conn" aria-hidden="true">
          <span style={{ opacity: step >= 6 && step < 8 ? 1 : 0, transition: 'opacity 0.3s ease-out', position: 'absolute', top: '-14px', left: 0 }}>
            <span className={step >= 6 ? 'wfb-e2e-fly' : ''} style={{ display: 'inline-flex', fontFamily: 'var(--font-body)', fontSize: '9.5px', fontWeight: 600, color: 'var(--accent)', background: '#0d1426', border: '1px solid rgba(113,177,54,0.45)', borderRadius: '999px', padding: '2px 8px', whiteSpace: 'nowrap' }}>{'{ API }'}</span>
          </span>
          <svg width="96" height="14" viewBox="0 0 96 14" fill="none">
            <line x1="0" y1="7" x2="88" y2="7" stroke={step >= 6 ? 'rgba(113,177,54,0.8)' : 'rgba(113,177,54,0.35)'} strokeWidth="1.5" strokeDasharray="5 4" className="wfb-how-dash" style={{ animation: 'dashFlow 1.4s linear 0.3s infinite', transition: 'stroke 0.25s ease-out' }} />
            <polygon points="88,3 96,7 88,11" fill="rgba(113,177,54,0.5)" />
          </svg>
        </div>

        {/* Zona 3 — field service del cliente (OFS como ejemplo) */}
        <div className="wfb-e2e-zone" style={{ ...zone(z3Hot), minWidth: 0 }}>
          <div style={{ background: '#0d1426', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', padding: '14px', boxShadow: '0 18px 50px rgba(0,0,0,0.45)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '12px' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" /></svg>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>Oracle Field Service</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '12px', fontWeight: 800, color: '#fff' }}>#1234</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.55)' }}>{tr('Visita técnica', 'Service visit')}</span>
                <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-body)', fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.04em', borderRadius: '999px', padding: '3px 9px', whiteSpace: 'nowrap', background: step >= 7 ? 'rgba(113,177,54,0.15)' : 'rgba(255,255,255,0.07)', border: `1px solid ${step >= 7 ? 'rgba(113,177,54,0.5)' : 'rgba(255,255,255,0.15)'}`, color: step >= 7 ? 'var(--accent)' : 'rgba(255,255,255,0.6)', transition: 'background 0.3s ease-out, border-color 0.3s ease-out, color 0.3s ease-out' }}>
                  {step >= 7 ? tr('✓ EN CAMINO', '✓ EN ROUTE') : tr('PENDIENTE', 'PENDING')}
                </span>
              </div>
              {[[tr('Cliente', 'Customer'), 'María López'], [tr('Recurso', 'Resource'), 'García'], [tr('Dirección', 'Address'), 'Av. Córdoba 1456']].map((f, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', padding: '5px 0', borderTop: '1px solid rgba(255,255,255,0.06)', fontFamily: 'var(--font-body)', fontSize: '11px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.4)' }}>{f[0]}</span>
                  <span style={{ color: 'rgba(255,255,255,0.75)' }}>{f[1]}</span>
                </div>
              ))}
              <div style={{ ...rv(step >= 7, 4), marginTop: '8px', fontFamily: 'var(--font-body)', fontSize: '10px', color: 'var(--accent)' }}>
                ✦ {tr('Viaje iniciado por WFBuilder · hace 1 s', 'Trip started by WFBuilder · 1 s ago')}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '12px', fontFamily: 'var(--font-body)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' }}>{tr('Tu field service', 'Your field service')}</div>
        </div>
      </div>

      {/* Toast final */}
      <div style={{ textAlign: 'center', marginTop: '28px' }}>
        <span style={{ ...rv(step >= 8, 6), display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(113,177,54,0.1)', border: '1px solid rgba(113,177,54,0.4)', borderRadius: '999px', padding: '8px 18px' }}>
          <span style={{ color: 'var(--accent)', fontSize: '13px' }}>✓</span>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '12.5px', fontWeight: 600, color: '#fff' }}>{tr('Del campo a tu field service, sin despacho manual — 2.1 s', 'From the field to your field service, no manual dispatch — 2.1 s')}</span>
        </span>
      </div>

      {/* Barra de capítulos interactiva */}
      <div className="fade-up d2" style={{ maxWidth: '640px', margin: '36px auto 0' }}>
        <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginBottom: '14px' }}>
          <div style={{ height: '100%', width: '100%', borderRadius: '2px', background: 'var(--accent)', transform: `scaleX(${step / E2E_DUR.length})`, transformOrigin: 'left', transition: 'transform 0.4s ease-out' }} />
        </div>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          {chapters.map((c, i) => (
            <button
              key={i}
              type="button"
              className="wfb-e2e-chap"
              aria-pressed={c.on}
              aria-disabled={reduced || undefined}
              onClick={() => { if (!reduced) setRawStep(c.jump); }}
              style={{ background: c.on ? 'rgba(113,177,54,0.12)' : 'rgba(255,255,255,0.04)', borderColor: c.on ? 'rgba(113,177,54,0.5)' : 'rgba(255,255,255,0.12)' }}
            >
              <span style={{ color: 'var(--accent)', fontWeight: 800 }}>{c.n}</span>
              <span style={{ color: c.on ? '#fff' : 'rgba(255,255,255,0.6)' }}>{c.lbl}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function WorkflowBuilderClient() {
  const { lang } = useLang();
  const ctaRef = useRef(null);

  const [activeCaso, setActiveCaso] = useState(0);
  const { sent: formSent, sending, error: formError, fieldErrors, handleSubmit } = useDemoForm({ servicio: 'Demo WFBuilder', interesLabel: 'Proceso a automatizar', casoLabel: 'Caso de uso' });
  const casosSectionRef = useRef(null);
  const caseRefs = useRef([]);
  const activeCasoRef = useRef(0);
  const [dotsVisible, setDotsVisible] = useState(false);
  const [reducedAnim, setReducedAnim] = useState(false);
  const [howStep, setHowStep] = useState(0);
  const [howReduced, setHowReduced] = useState(false);
  const howRef = useRef(null);
  const llmRef = useRef(null);
  const [llmVisible, setLlmVisible] = useState(false);
  const heroRef = useRef(null);
  const [heroVisible, setHeroVisible] = useState(false);
  const e2eRef = useRef(null);
  const [e2eVisible, setE2eVisible] = useState(false);

  const tr = (es, en) => (lang === 'es' ? es : en);

  useEffect(() => {
    const els = document.querySelectorAll('.fade-up');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lang]);

  useEffect(() => {
    const onScroll = () => {
      if (ctaRef.current) ctaRef.current.classList.toggle('visible', window.scrollY > 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observers = [];
    caseRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.intersectionRatio >= 0.5) setActiveCaso(idx); },
        { threshold: 0.5 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  useEffect(() => { activeCasoRef.current = activeCaso; }, [activeCaso]);

  useEffect(() => {
    const section = casosSectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(
      ([entry]) => setDotsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const section = casosSectionRef.current;
    if (!section) return;
    let touchStartY = 0;
    const onTouchStart = (e) => { touchStartY = e.touches[0].clientY; };
    const onTouchEnd = (e) => {
      const delta = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(delta) < 50) return;
      const next = delta > 0
        ? Math.min(activeCasoRef.current + 1, WB_CASOS.length - 1)
        : Math.max(activeCasoRef.current - 1, 0);
      scrollToCase(next);
    };
    section.addEventListener('touchstart', onTouchStart, { passive: true });
    section.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      section.removeEventListener('touchstart', onTouchStart);
      section.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  useEffect(() => {
    setReducedAnim(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const el = llmRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setLlmVisible(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = e2eRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setE2eVisible(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = howRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setHowReduced(true);
      setHowStep(HOW_LOG.length - 1);
      return;
    }
    let interval = null;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!interval) interval = setInterval(() => setHowStep((s) => (s + 1) % HOW_LOG.length), 2400);
        } else if (interval) {
          clearInterval(interval);
          interval = null;
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => { io.disconnect(); if (interval) clearInterval(interval); };
  }, []);

  const scrollToCase = (idx) => {
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    caseRefs.current[idx]?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <Head>
        <title>WFBuilder | Automatiza tu operación de campo con IA</title>
        <meta name="description" content="Describe lo que necesitas y WFBuilder lo automatiza: workflows y agentes de IA sobre tu plataforma de field service y tus sistemas, con aprobación y auditoría." />
        <meta name="keywords" content="WFBuilder, Oracle Field Service, OFSC, Field Service Management, automatización de field service, agentes de IA, workflows, implementación OFSC" />
      </Head>
      <style>{`
        @keyframes blink { 50% { opacity: 0; } }
        .wfb-dot-btn { background: none; cursor: pointer; padding: 0; border: none; }
        .wfb-dot-btn:focus-visible { outline: 2px solid #71B136; outline-offset: 3px; border-radius: 50%; }
        .wbs-flow { display: flex; align-items: stretch; gap: 6px; }
        .wbs-flow-node { flex: 1; min-width: 0; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 10px 12px; }
        .wbs-split { display: flex; gap: 12px; align-items: stretch; }
        .wbs-s5 { display: flex; gap: 12px; align-items: stretch; }
        @media (max-width: 768px) {
          .wbs-flow { flex-wrap: wrap; gap: 8px; }
          .wbs-flow-conn { display: none; }
          .wbs-flow-node { flex: 1 1 calc(50% - 4px); min-width: calc(50% - 4px); }
          .wbs-split { flex-direction: column; }
          .wbs-split-conn { transform: rotate(90deg); margin: 2px auto; }
          .wbs-s5 { flex-direction: column; }
          .wbs-s5-mid { transform: rotate(90deg); margin: 2px auto; }
        }
      `}</style>
      <style>{`
        .wfb-triggers-grid--four { grid-template-columns: repeat(2, 1fr) !important; }
        @media (max-width: 768px) {
          .wfb-hero-layout  { flex-direction: column !important; padding: 48px 20px !important; gap: 24px !important; }
          .wfb-hero-left    { flex: none !important; width: 100% !important; }
          .wfb-hero-right   { flex: none !important; width: 100% !important; display: none !important; }
          .wfb-hero-title   { font-size: 36px !important; }
          .wfb-hero-claim   { font-size: 19px !important; }
          .wfb-hero-ctas    { flex-wrap: wrap !important; }
          .wfb-casos-container { overflow-x: hidden !important; width: 100% !important; }
          .wfb-caso-wrapper { flex-direction: column !important; width: 100% !important; overflow: hidden !important; min-height: auto !important; height: auto !important; }
          .wfb-caso-left    { width: 100% !important; padding: 32px 20px !important; box-sizing: border-box !important; }
          .wfb-caso-right   { width: 100% !important; padding: 16px 20px 60px 20px !important; box-sizing: border-box !important; order: 2 !important; overflow: visible !important; min-height: 400px !important; }
          .wfb-caso-right img { width: 100% !important; height: auto !important; max-height: none !important; display: block !important; }
          .wfb-caso-numero { font-size: 80px !important; }
          .wfb-triggers-grid { grid-template-columns: 1fr !important; }
          .wfb-eventos-grid  { grid-template-columns: repeat(2, 1fr) !important; }
          .wfb-modulos-hdr    { padding: 48px 20px !important; }
          .wfb-modulos-title  { font-size: 28px !important; }
          .wfb-modulos-stats  { gap: 32px !important; flex-wrap: wrap !important; justify-content: center !important; }
          .wfb-triggers-section { padding: 48px 20px !important; }
          .wfb-eventos-section  { padding: 48px 20px !important; }
          .wfb-cta-section      { padding: 48px 20px !important; }
          .wfb-cta-title        { font-size: 28px !important; }
          .wfb-nav-dots         { display: none !important; }
        }
        @media (min-width: 769px) and (max-height: 760px) {
          .wfb-hero-layout { padding-top: 84px !important; padding-bottom: 24px !important; }
          .wfb-hero-title  { font-size: 40px !important; margin-bottom: 4px !important; }
          .wfb-hero-claim  { margin-bottom: 8px !important; }
        }
      `}</style>
      {/* ── HERO FULLSCREEN ── */}
      <div ref={heroRef} style={{ width: '100%', minHeight: '100vh', background: 'linear-gradient(135deg, #0d1b3e 0%, #172554 60%, #1a3a2a 100%)', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', padding: '0' }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.15 }}>
          <defs>
            <pattern id="dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#71B136"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)"/>
        </svg>
        <div style={{ position: 'absolute', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(113,177,54,0.12) 0%, transparent 70%)', top: '-100px', right: '20%', pointerEvents: 'none' }} />
        <div className="wfb-hero-layout" style={{ display: 'flex', width: '100%', maxWidth: '1400px', margin: '0 auto', padding: '104px 60px', alignItems: 'center', gap: '80px', position: 'relative', zIndex: 2 }}>
          {/* Columna izquierda 48% */}
          <div className="wfb-hero-left" style={{ flex: '1 1 45%' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(113,177,54,0.12)', border: '1px solid rgba(113,177,54,0.3)', borderRadius: '999px', padding: '8px 18px', marginBottom: '32px' }}>
              <svg width="1em" height="0.85em" viewBox="0 0 28 24" fill="none" style={{display:'inline-block', verticalAlign:'middle'}}><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/><path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/></svg>
              <span style={{ color: '#71B136', fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em' }}>
                {tr('Impulsado por Inteligencia Artificial', 'Powered by Artificial Intelligence')}
              </span>
            </div>
            <h1 style={{ margin: 0 }}>
              <span className="wfb-hero-title" style={{ display: 'block', fontSize: '64px', fontWeight: 900, lineHeight: 1.05, color: 'white', marginBottom: '8px' }}>WFBuilder<span className="wfbs-sr-only">: </span></span>
              <span className="wfb-hero-claim" style={{ display: 'block', fontSize: '22px', color: 'rgba(255,255,255,0.7)', fontWeight: 400, marginBottom: '24px', lineHeight: 1.5 }}>
                {tr('automatiza y gestiona tu operación de campo', 'automate and manage your field operation')}
              </span>
            </h1>
            <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.8, margin: '0 0 40px 0', maxWidth: '460px' }}>
              {tr('Describe en lenguaje natural lo que necesitas y WFBuilder lo automatiza. Crea workflows y agentes de IA que actúan ante cada evento, se conecta con tu plataforma de field service y con el resto de tus sistemas, con aprobación y auditoría en cada cambio.', 'Describe what you need in plain language and WFBuilder automates it. It creates workflows and AI agents that act on every event, connects to your field service platform and the rest of your systems, with approval and audit on every change.')}
            </p>
            <div className="wfb-hero-ctas" style={{ display: 'flex', gap: '16px' }}>
              <button type="button" className="btn-primary" onClick={() => scrollTo('demo')}>
                {tr('Agendar demo', 'Book a demo')}
              </button>
              <button type="button" onClick={() => scrollTo('como-funciona')} style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '16px 32px', borderRadius: '8px', fontSize: '15px', fontWeight: 400, cursor: 'pointer' }}>
                {tr('Ver cómo funciona', 'See how it works')}
              </button>
            </div>
          </div>
          {/* Columna derecha 52% */}
          <div className="wfb-hero-right" style={{ flex: '1 1 55%' }}>
            <div style={{ width: '100%', position: 'relative', transform: 'perspective(1200px) rotateY(-4deg) rotateX(2deg)', transformStyle: 'preserve-3d' }}>
              <div style={{ position: 'absolute', inset: '-20px', background: 'radial-gradient(ellipse, rgba(113,177,54,0.15) 0%, transparent 70%)', borderRadius: '20px', zIndex: 0 }} />
              <div style={{ borderRadius: '14px', overflow: 'hidden', boxShadow: '0 50px 120px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)', position: 'relative', zIndex: 1, background: '#0d1426' }}>
                <div style={{ height: '40px', background: '#1e293b', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '7px' }}>
                  <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FF5F57' }} />
                  <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FFBD2E' }} />
                  <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#28CA41' }} />
                  <div style={{ flex: 1, background: 'rgba(255,255,255,0.06)', borderRadius: '6px', height: '22px', margin: '0 12px', display: 'flex', alignItems: 'center', padding: '0 10px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>WFBuilder</span>
                  </div>
                </div>
                <HeroCanvas active={heroVisible} reduced={reducedAnim} tr={tr} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── QUÉ ES / CÓMO FUNCIONA / PARA QUIÉN ── */}
      <style>{`
        .wfb-what-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .wfb-what-card { background: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 16px; padding: 32px; }
        .wfb-what-icon { width: 48px; height: 48px; border-radius: 12px; background: rgba(113,177,54,0.1); border: 1px solid rgba(113,177,54,0.22); display: flex; align-items: center; justify-content: center; margin-bottom: 18px; }
        .wfb-how-pipeline { display: flex; align-items: stretch; justify-content: center; gap: 10px; }
        .wfb-how-node { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 22px 18px; min-width: 190px; max-width: 210px; flex: 0 1 auto; text-align: center; transition: border-color 0.25s ease-out, background 0.25s ease-out, box-shadow 0.25s ease-out, transform 0.25s ease-out; }
        .wfb-how-node--active { border-color: rgba(113,177,54,0.55); background: rgba(113,177,54,0.07); box-shadow: 0 0 36px rgba(113,177,54,0.16); transform: translateY(-4px); }
        .wfb-how-node--exec { min-width: 230px; max-width: 250px; }
        .wfb-how-node-icon { width: 48px; height: 48px; border-radius: 12px; background: rgba(255,255,255,0.06); display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; transition: background 0.25s ease-out; }
        .wfb-how-node--active .wfb-how-node-icon { background: rgba(113,177,54,0.14); }
        .wfb-how-step-num { font-family: var(--font-body); font-size: 11px; font-weight: 800; letter-spacing: 0.14em; color: rgba(255,255,255,0.35); margin-bottom: 10px; transition: color 0.25s ease-out; }
        .wfb-how-node--active .wfb-how-step-num { color: var(--accent); }
        .wfb-how-chips { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }
        .wfb-how-chip { font-family: var(--font-body); font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.7); }
        .wfb-how-chip--ai { background: rgba(113,177,54,0.12); border-color: rgba(113,177,54,0.4); color: var(--accent); }
        .wfb-how-connector { flex-shrink: 0; display: flex; align-items: center; padding: 0 2px; }
        .wfb-how-loop { position: relative; max-width: 1160px; margin: 4px auto 0; }
        .wfb-how-loopchip-m { display: none; }
        .wfb-who-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .wfb-who-card { background: #ffffff; border: 1px solid #E5E7EB; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
        @media (prefers-reduced-motion: reduce) { .wfb-how-dash { animation: none !important; } }
        @media (max-width: 1100px) {
          .wfb-how-node { min-width: 150px; padding: 18px 12px; }
          .wfb-how-node--exec { min-width: 170px; }
        }
        @media (max-width: 768px) {
          .wfb-what-section, .wfb-how-section, .wfb-who-section { padding: 56px 20px !important; }
          .wfb-what-title, .wfb-how-title, .wfb-who-title { font-size: 28px !important; }
          .wfb-what-grid, .wfb-who-grid { grid-template-columns: 1fr !important; }
          .wfb-how-pipeline { flex-direction: column !important; align-items: stretch !important; gap: 10px !important; }
          .wfb-how-connector { display: none !important; }
          .wfb-how-node { min-width: 0 !important; max-width: none !important; width: 100% !important; }
          .wfb-how-node--exec { min-width: 0 !important; }
          .wfb-how-loop { display: none !important; }
          .wfb-how-loopchip-m { display: inline-flex !important; }
        }
      `}</style>

      {/* ¿Qué es? */}
      <section id="que-es" className="wfb-what-section" style={{ width: '100%', background: '#ffffff', padding: '96px 60px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div className="fade-up" style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 56px' }}>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '14px' }}>
              {tr('¿Qué es WFBuilder?', 'What is WFBuilder?')}
            </div>
            <h2 className="wfb-what-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '42px', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.15, margin: '0 0 18px 0' }}>
              {tr('La plataforma que orquesta tu operación de campo', 'The platform that orchestrates your field operation')}
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '17px', color: 'var(--text-body)', lineHeight: 1.75, margin: 0 }}>
              {tr(
                'Una plataforma no-code que convierte los eventos de tu operación en procesos automáticos: escucha lo que pasa en campo, aplica tu lógica de negocio y ejecuta acciones en tu plataforma de field service y en todos tus sistemas, sin escribir una línea de código.',
                'A no-code platform that turns your operation’s events into automatic processes: listen to what happens in the field, apply your business logic and execute actions in your field service platform and across all your systems, without writing a single line of code.'
              )}
            </p>
          </div>
          <div className="wfb-what-grid fade-up d1">
            {[
              {
                icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>,
                t: tr('Middleware entre tus sistemas', 'Middleware between your systems'),
                d: tr('Conecta tu plataforma de field service, por ejemplo Oracle Field Service, con tus APIs, bases de datos y canales como Teams o WhatsApp.', 'Connects your field service platform, such as Oracle Field Service, with your APIs, databases and channels like Teams or WhatsApp.'),
              },
              {
                icon: <svg width="22" height="19" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.4" strokeLinejoin="round" /><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65" /><path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="var(--accent)" stroke="var(--accent)" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45" /></svg>,
                t: tr('Workflows y agentes de IA', 'Workflows and AI agents'),
                d: tr('Los workflows ejecutan tus procesos ante cada evento; los agentes de IA vigilan la operación y actúan dentro de los permisos que les asignas.', 'Workflows run your processes on every event; AI agents watch the operation and act within the permissions you assign them.'),
              },
              {
                icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" /></svg>,
                t: tr('Control total', 'Full control'),
                d: tr('Cada cambio pasa por aprobación y queda auditado, con historial de versiones, roles y permisos.', 'Every change goes through approval and is audited, with version history, roles and permissions.'),
              },
            ].map((p, i) => (
              <div key={i} className="wfb-what-card">
                <div className="wfb-what-icon">{p.icon}</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px' }}>{p.t}</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '14.5px', color: '#6B7280', lineHeight: 1.7 }}>{p.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ¿Cómo funciona? */}
      <section id="como-funciona" ref={howRef} className="wfb-how-section" style={{ width: '100%', background: 'linear-gradient(180deg, #0d1b3e 0%, var(--primary) 55%, #0a1628 100%)', padding: '96px 60px', position: 'relative', overflow: 'hidden' }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.07, pointerEvents: 'none' }} aria-hidden="true">
          <defs>
            <pattern id="dots-how" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#71B136" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots-how)" />
        </svg>
        <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div className="fade-up" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 56px' }}>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '14px' }}>
              {tr('¿Cómo funciona?', 'How does it work?')}
            </div>
            <h2 className="wfb-how-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '42px', fontWeight: 800, color: '#fff', lineHeight: 1.15, margin: '0 0 18px 0' }}>
              {tr('Del evento en campo a la acción, en segundos', 'From field event to action, in seconds')}
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '17px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.75, margin: 0 }}>
              {tr(
                'Un ciclo cerrado: tu field service dispara, WFBuilder orquesta, tus sistemas se enteran y tu field service queda actualizado. Sin intervención manual.',
                'A closed loop: your field service fires, WFBuilder orchestrates, your systems are notified and your field service stays updated. No manual intervention.'
              )}
            </p>
          </div>

          {/* Pipeline */}
          <div className="wfb-how-pipeline fade-up d1">
            {HOW_STEPS.map((st, i) => {
              const active = !howReduced && i === howStep;
              return (
                <Fragment key={i}>
                  {i > 0 && (
                    <div className="wfb-how-connector" aria-hidden="true">
                      <svg width="40" height="14" viewBox="0 0 40 14" fill="none">
                        <line x1="0" y1="7" x2="32" y2="7" stroke="rgba(113,177,54,0.5)" strokeWidth="1.5" strokeDasharray="5 4" className="wfb-how-dash" style={{ animation: `dashFlow 2s linear ${i * 0.3}s infinite` }} />
                        <polygon points="32,3 40,7 32,11" fill="rgba(113,177,54,0.45)" />
                      </svg>
                    </div>
                  )}
                  <div className={`wfb-how-node${active ? ' wfb-how-node--active' : ''}${i === 2 ? ' wfb-how-node--exec' : ''}`}>
                    <div className="wfb-how-step-num">{`0${i + 1}`}</div>
                    <div className="wfb-how-node-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{st.icon}</svg>
                    </div>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>{tr(st.titleEs, st.titleEn)}</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '12.5px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.55 }}>{tr(st.descEs, st.descEn)}</div>
                    {i === 2 && (
                      <div className="wfb-how-chips">
                        <span className="wfb-how-chip">{tr('Condición', 'Condition')}</span>
                        <span className="wfb-how-chip wfb-how-chip--ai">{tr('✦ Nodo IA', '✦ AI node')}</span>
                        <span className="wfb-how-chip">{tr('Acción', 'Action')}</span>
                      </div>
                    )}
                  </div>
                </Fragment>
              );
            })}
          </div>

          {/* Arco de retorno — cierre del ciclo */}
          <div className="wfb-how-loop" aria-hidden="true">
            <svg width="100%" viewBox="0 0 1160 72" fill="none" style={{ display: 'block' }}>
              <path d="M 1110 6 C 1110 58, 50 58, 50 6" stroke="rgba(113,177,54,0.45)" strokeWidth="1.5" strokeDasharray="7 5" className="wfb-how-dash" style={{ animation: 'dashFlow 1.6s linear infinite' }} />
              <polygon points="42,16 50,2 58,16" fill="rgba(113,177,54,0.5)" />
            </svg>
            <div style={{ position: 'absolute', left: '50%', top: '34px', transform: 'translateX(-50%)', display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#0d1b3e', border: '1px solid rgba(113,177,54,0.35)', borderRadius: '999px', padding: '7px 18px', whiteSpace: 'nowrap' }}>
              <span style={{ color: 'var(--accent)', fontSize: '13px' }}>↻</span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.75)', letterSpacing: '0.04em' }}>
                {tr('El resultado vuelve a tu field service — el ciclo se cierra solo', 'The result returns to your field service — the loop closes itself')}
              </span>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            <span className="wfb-how-loopchip-m" style={{ alignItems: 'center', gap: '8px', background: '#0d1b3e', border: '1px solid rgba(113,177,54,0.35)', borderRadius: '999px', padding: '7px 16px' }}>
              <span style={{ color: 'var(--accent)', fontSize: '13px' }}>↻</span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.75)' }}>
                {tr('El resultado vuelve a tu field service — ciclo cerrado', 'The result returns to your field service — loop closed')}
              </span>
            </span>
          </div>

          {/* Log de ejecución en vivo */}
          <div className="fade-up d2" style={{ maxWidth: '860px', margin: '48px auto 0', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.07)' }}>
            <div style={{ height: '38px', background: '#1e293b', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '7px' }}>
              <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FF5F57' }} />
              <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FFBD2E' }} />
              <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#28CA41' }} />
              <span style={{ marginLeft: '10px', fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>{tr('Ejecución en vivo', 'Live run')}</span>
              <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-body)', fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>wf: prioridad-vip</span>
            </div>
            <div style={{ background: '#0f172a', padding: '20px 24px' }}>
              {HOW_LOG.map((l, i) => {
                const shown = howReduced || i <= howStep;
                const current = !howReduced && i === howStep;
                return (
                  <div key={i} style={{ display: 'flex', gap: '12px', padding: '7px 0', opacity: shown ? (current ? 1 : 0.55) : 0.14, transition: 'opacity 0.3s ease-out' }}>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--accent)', width: '16px', flexShrink: 0, textAlign: 'center' }}>{l.glyph}</span>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '13.5px', lineHeight: 1.5, color: current ? 'var(--accent)' : 'rgba(255,255,255,0.78)', transition: 'color 0.3s ease-out' }}>{tr(l.es, l.en)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ¿Para quién es? */}
      <section id="para-quien" className="wfb-who-section" style={{ width: '100%', background: '#F8FAFC', padding: '96px 60px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div className="fade-up" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 56px' }}>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '14px' }}>
              {tr('¿Para quién es?', 'Who is it for?')}
            </div>
            <h2 className="wfb-who-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '42px', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.15, margin: '0 0 18px 0' }}>
              {tr('Pensado para los equipos que viven en su plataforma de field service', 'Built for the teams that live in their field service platform')}
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '17px', color: 'var(--text-body)', lineHeight: 1.75, margin: 0 }}>
              {tr(
                'Si tu operación corre sobre una plataforma de field service, WFBuilder le ahorra horas a cada rol del equipo.',
                'If your operation runs on a field service platform, WFBuilder saves hours for every role on the team.'
              )}
            </p>
          </div>
          <div className="wfb-who-grid fade-up d1">
            {[
              {
                icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
                t: tr('Operaciones y supervisores', 'Operations & supervisors'),
                d: tr('Notificaciones, escalados y reasignaciones automáticas, sin depender de IT. Entérate de lo que importa, cuando importa.', 'Automatic notifications, escalations and reassignments without depending on IT. Know what matters, when it matters.'),
              },
              {
                icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></svg>,
                t: tr('Despacho y back-office', 'Dispatch & back-office'),
                d: tr('La rutina se ejecuta sola: menos tareas repetitivas y más foco en las excepciones que mueven la operación.', 'Routine runs itself: fewer repetitive tasks and more focus on the exceptions that move the operation.'),
              },
              {
                icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>,
                t: tr('IT e integraciones', 'IT & integrations'),
                d: tr('Conecta tu plataforma de field service con el resto del stack vía webhooks y APIs, con autenticación segura y sin desarrollos a medida.', 'Connect your field service platform to the rest of your stack via webhooks and APIs, with secure authentication and no custom development.'),
              },
            ].map((p, i) => (
              <div key={i} className="wfb-who-card">
                <div className="wfb-what-icon">{p.icon}</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '19px', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px' }}>{p.t}</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '14.5px', color: '#6B7280', lineHeight: 1.7 }}>{p.d}</div>
              </div>
            ))}
          </div>
          <div className="fade-up d2" style={{ textAlign: 'center', marginTop: '48px' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '16px', color: 'var(--text-body)', margin: '0 0 4px 0' }}>
              {tr('¿Gestionas una operación de campo?', 'Running a field operation?')}{' '}
              <strong style={{ color: 'var(--primary)' }}>{tr('Entonces WFBuilder es para tu equipo.', 'Then WFBuilder is for your team.')}</strong>
            </p>
            <a href="#demo" style={{ fontFamily: 'var(--font-body)', fontSize: '15px', fontWeight: 600, color: 'var(--accent)', textDecoration: 'none' }}>
              {tr('Agenda una demo →', 'Schedule a demo →')}
            </a>
          </div>
        </div>
      </section>

      {/* ── CASOS DE USO — SCROLL SNAP ── */}
      <section ref={casosSectionRef} id="casos-uso" style={{ position: 'relative' }}>
        <div
          className="wfb-casos-container wfb-casos-section"
          style={{ width: '100%' }}
        >
          {WB_CASOS.map((caso, idx) => {
            const isDark = idx % 2 === 0;
            const bg = isDark ? '#172554' : '#F3F4F6';
            const fg = isDark ? 'white' : '#172554';
            const fgSub = isDark ? 'rgba(255,255,255,0.6)' : '#6B7280';
            const badgeBg = isDark ? 'rgba(113,177,54,0.2)' : '#F0FDF4';
            const numDeco = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(23,37,84,0.05)';
            const mockupBg = isDark ? '#1e3a5f' : '#172554';
            return (
              <div
                key={idx}
                ref={(el) => { caseRefs.current[idx] = el; }}
                className="wfb-caso-wrapper"
                style={{ minHeight: '75vh', width: '100%', display: 'flex', position: 'relative', overflow: 'hidden', background: bg }}
              >
                {/* Columna izquierda 40% */}
                <div className="wfb-caso-left" style={{ width: '40%', padding: '80px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
                  <div className="wfb-caso-numero" style={{ position: 'absolute', top: '50%', left: '-20px', transform: 'translateY(-50%)', fontSize: '280px', fontWeight: 900, lineHeight: 1, color: numDeco, userSelect: 'none', zIndex: 1, pointerEvents: 'none' }}>
                    {caso.num}
                  </div>
                  <div style={{ color: '#71B136', fontSize: '11px', fontWeight: 600, letterSpacing: '0.14em', marginBottom: '20px', zIndex: 2, position: 'relative' }}>
                    {tr('CASOS DE USO', 'USE CASES')}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px', marginBottom: '20px', zIndex: 2, position: 'relative' }}>
                    <span style={{ fontSize: '56px', fontWeight: 900, color: '#71B136', lineHeight: 1 }}>{caso.num}</span>
                    <h2 style={{ fontSize: '32px', fontWeight: 800, lineHeight: 1.2, color: fg, margin: 0 }}>{tr(caso.titleEs, caso.titleEn)}</h2>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, marginBottom: '24px', zIndex: 2, background: badgeBg, color: '#71B136', alignSelf: 'flex-start', position: 'relative' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5z" fill="#71B136"/>
                    </svg>
                    {tr(caso.badgeEs, caso.badgeEn)}
                  </div>
                  <p style={{ fontSize: '17px', lineHeight: 1.7, maxWidth: '400px', color: fgSub, zIndex: 2, margin: 0, position: 'relative' }}>
                    {tr(caso.descEs, caso.descEn)}
                  </p>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '48px', zIndex: 2, position: 'relative' }}>
                    {WB_CASOS.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        className="wfb-dot-btn"
                        onClick={() => scrollToCase(dotIdx)}
                        aria-label={`${tr('Caso de uso', 'Use case')} ${dotIdx + 1}${dotIdx === activeCaso ? ` (${tr('activo', 'active')})` : ''}`}
                        aria-current={dotIdx === activeCaso ? 'true' : undefined}
                        style={{ width: dotIdx === activeCaso ? '32px' : '8px', height: '4px', borderRadius: '2px', background: dotIdx === activeCaso ? '#71B136' : 'rgba(113,177,54,0.3)', transition: 'all 0.3s ease', flexShrink: 0 }}
                      />
                    ))}
                  </div>
                </div>
                {/* Columna derecha 60% */}
                <div className="wfb-caso-right" style={{ width: '60%', padding: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <div style={{ width: '100%', maxWidth: '900px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.25)', position: 'relative' }}>
                    <div style={{ height: '40px', background: '#e8e8ed', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '7px' }}>
                      <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FF5F57' }} />
                      <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#FFBD2E' }} />
                      <div style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#28CA41' }} />
                    </div>
                    {idx === 0 ? (
                      <SceneFlujo active={activeCaso === 0 && dotsVisible} reduced={reducedAnim} tr={tr} />
                    ) : idx === 1 ? (
                      <SceneAgente active={activeCaso === 1 && dotsVisible} reduced={reducedAnim} tr={tr} />
                    ) : idx === 2 ? (
                      <SceneBackup active={activeCaso === 2 && dotsVisible} reduced={reducedAnim} tr={tr} />
                    ) : idx === 3 ? (
                      <SceneInventario active={activeCaso === 3 && dotsVisible} reduced={reducedAnim} tr={tr} />
                    ) : (
                      <SceneFormulario active={activeCaso === 4 && dotsVisible} reduced={reducedAnim} tr={tr} />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* Navegación lateral fija */}
        <div
          className="wfb-nav-dots"
          style={{ position: 'fixed', right: '32px', top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 100, opacity: dotsVisible ? 1 : 0, pointerEvents: dotsVisible ? 'auto' : 'none', transition: 'opacity 0.25s ease' }}
        >
          {WB_CASOS.map((_, idx) => (
            <button
              key={idx}
              className="wfb-dot-btn"
              onClick={() => scrollToCase(idx)}
              aria-label={`${tr('Caso de uso', 'Use case')} ${idx + 1}${idx === activeCaso ? ` (${tr('activo', 'active')})` : ''}`}
              aria-current={idx === activeCaso ? 'true' : undefined}
              style={{ width: idx === activeCaso ? '12px' : '8px', height: idx === activeCaso ? '12px' : '8px', borderRadius: '50%', background: idx === activeCaso ? '#71B136' : 'rgba(113,177,54,0.3)', transition: 'all 0.3s ease', display: 'block' }}
            />
          ))}
        </div>
      </section>

      {/* ── DEMO E2E — AGENTE EN ACCIÓN ── */}
      <style>{`
        .wfb-e2e-stage { display: flex; align-items: center; justify-content: center; gap: 14px; max-width: 1240px; margin: 0 auto; }
        .wfb-e2e-zone { flex: 0 1 auto; min-width: 0; }
        .wfb-e2e-conn { position: relative; flex-shrink: 0; display: flex; align-items: center; }
        .wfb-e2e-tech { animation: e2eFloat 3.2s ease-in-out infinite; transform-origin: center bottom; }
        .wfb-e2e-fly { animation: e2eTravel 0.7s ease-out forwards; }
        .wfb-e2e-chap { display: inline-flex; align-items: center; gap: 8px; border: 1px solid rgba(255,255,255,0.12); border-radius: 999px; padding: 10px 18px; min-height: 44px; font-family: var(--font-body); font-size: 12.5px; font-weight: 600; cursor: pointer; transition: background 0.25s ease-out, border-color 0.25s ease-out; }
        .wfb-e2e-chap:focus-visible { outline: 2px solid #71B136; outline-offset: 3px; }
        @keyframes e2eFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        @keyframes e2eTravel { from { transform: translateX(-6px); opacity: 0; } to { transform: translateX(46px); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .wfb-e2e-tech { animation: none; }
          .wfb-e2e-fly { animation: none; opacity: 0; }
        }
        @media (max-width: 1100px) {
          .wfb-e2e-stage { flex-wrap: wrap; }
          .wfb-e2e-conn { display: none; }
          .wfb-e2e-zone { flex: 1 1 300px; }
        }
        @media (max-width: 768px) {
          .wfb-e2e-section { padding: 56px 20px !important; }
          .wfb-e2e-title { font-size: 28px !important; }
          .wfb-e2e-stage { flex-direction: column; align-items: stretch; }
          .wfb-e2e-zone { flex: 1 1 auto; }
        }
      `}</style>
      <section id="demo-e2e" ref={e2eRef} className="wfb-e2e-section" style={{ width: '100%', background: 'linear-gradient(160deg, #0a1628 0%, #0d1b3e 55%, #122036 100%)', padding: '96px 60px', position: 'relative', overflow: 'hidden' }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06, pointerEvents: 'none' }} aria-hidden="true">
          <defs>
            <pattern id="dots-e2e" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#71B136" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots-e2e)" />
        </svg>
        <div style={{ position: 'absolute', width: '760px', height: '760px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(113,177,54,0.07) 0%, transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }} aria-hidden="true" />
        <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div className="fade-up" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 56px' }}>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '14px' }}>
              {tr('Agentes en acción', 'Agents in action')}
            </div>
            <h2 className="wfb-e2e-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '42px', fontWeight: 800, color: '#fff', lineHeight: 1.15, margin: '0 0 18px 0' }}>
              {tr('Del técnico en campo a tu field service, sin tocar nada', 'From the field technician to your field service, hands-free')}
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '17px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.75, margin: 0 }}>
              {tr(
                'Un técnico escribe un mensaje. El agente lo entiende, ejecuta solo la acción que tiene permitida y deja tu field service actualizado. Mira la historia completa o salta a un capítulo.',
                'A technician sends a message. The agent understands it, runs only the action it\'s allowed to and updates your field service. Watch the full story or jump to a chapter.'
              )}
            </p>
          </div>
          <E2EStory active={e2eVisible} reduced={reducedAnim} tr={tr} />
        </div>
      </section>

      {/* ── TABS / MÓDULOS ── */}
      <div>
        {/* BLOQUE 1: HEADER */}
        <div className="wfb-modulos-hdr" style={{ width:'100%', background:'linear-gradient(135deg, #0d1b3e 0%, #172554 100%)', padding:'80px 60px', textAlign:'center', position:'relative', overflow:'hidden' }}>
          <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:0.1 }} xmlns="http://www.w3.org/2000/svg">
            <defs><pattern id="dots-mod-hdr" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#71B136"/></pattern></defs>
            <rect width="100%" height="100%" fill="url(#dots-mod-hdr)"/>
          </svg>
          <div style={{ position:'relative', zIndex:2 }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(113,177,54,0.12)', border:'1px solid rgba(113,177,54,0.3)', borderRadius:'999px', padding:'8px 20px', marginBottom:'24px' }}>
              <svg width="1em" height="0.85em" viewBox="0 0 28 24" fill="none" style={{display:'inline-block', verticalAlign:'middle'}}><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/><path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/></svg>
              <span style={{ color:'#71B136', fontSize:'12px', fontWeight:600, letterSpacing:'0.1em' }}>{tr('Impulsado por Inteligencia Artificial', 'Powered by Artificial Intelligence')}</span>
            </div>
            <h2 className="wfb-modulos-title" style={{ fontSize:'52px', fontWeight:900, color:'white', lineHeight:1.1, marginBottom:'16px' }}>{tr('Todo lo que puedes hacer', 'Everything you can do')}</h2>
            <p style={{ fontSize:'18px', color:'rgba(255,255,255,0.6)', maxWidth:'600px', margin:'0 auto 16px', lineHeight:1.7 }}>{tr('Lo que pides en lenguaje natural se apoya en estas capacidades, disponibles para el asistente y en el editor visual.', 'What you ask for in plain language is backed by these capabilities, available to the assistant and in the visual editor.')}</p>
          </div>
        </div>

        {/* BLOQUE 2: CAPACIDADES (4 grupos + demo de dashboards) */}
        <div className="wfb-triggers-section" style={{ width:'100%', background:'#ffffff', padding:'80px 60px' }}>
          <div style={{ maxWidth:'1400px', margin:'0 auto' }}>
            <div style={{ fontSize:'11px', color:'#71B136', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:'12px' }}>{tr('CAPACIDADES','CAPABILITIES')}</div>
            <h3 style={{ fontSize:'36px', fontWeight:800, color:'#172554', marginBottom:'48px' }}>{tr('De lo que dispara a lo que controlas','From what triggers to what you control')}</h3>
            <div style={{ background:'linear-gradient(135deg, #172554 0%, #1a3a6b 100%)', borderRadius:'12px', padding:'20px 32px', marginBottom:'32px', display:'flex', alignItems:'center', gap:'16px' }}>
              <svg width="1em" height="0.85em" viewBox="0 0 28 24" fill="none" style={{display:'inline-block', verticalAlign:'middle'}}><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/><path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/></svg>
              <div>
                <div style={{ color:'white', fontSize:'16px', fontWeight:700, marginBottom:'4px' }}>{tr('Asistente general','General assistant')}</div>
                <div style={{ color:'rgba(255,255,255,0.65)', fontSize:'14px' }}>{tr('Con un solo pedido crea el trigger, se suscribe al evento y arma el workflow, la orquestación y el mapeo.','With a single request it creates the trigger, subscribes to the event and builds the workflow, orchestration and mapping.')}</div>
              </div>
            </div>
            <div className="wfb-triggers-grid wfb-triggers-grid--four" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'24px' }}>
              {[
                {
                  icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>,
                  t:tr('Disparadores','Triggers'),
                  d:tr('Qué pone en marcha cada automatización','What sets each automation in motion'),
                  items:[tr('Webhook','Webhook'),tr('Programado','Scheduled'),tr('Manual','Manual'),tr('Eventos de tu field service','Events from your field service'),tr('Teams, WhatsApp y Slack','Teams, WhatsApp and Slack'),tr('Eventos de la plataforma','Platform events')],
                },
                {
                  icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>,
                  t:'Workflows',
                  d:tr('Lo que cada workflow puede hacer','What each workflow can do'),
                  items:[tr('Acciones sobre tu field service','Actions on your field service'),tr('Lógica y loops','Logic and loops'),tr('APIs y bases de datos','APIs and databases'),tr('Notificaciones y correo','Notifications and email'),tr('Almacenamiento','Storage'),tr('Agentes y visión con IA','AI agents and vision'),tr('Pruebas antes de publicar','Testing before publishing')],
                },
                {
                  icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>,
                  t:tr('Operación','Operations'),
                  d:tr('Lo que ves y gestionas cada día','What you see and manage every day'),
                  items:[tr('Ejecuciones con historial','Runs with history'),tr('Procesos masivos','Bulk processes'),tr('Dashboards de consumos e indicadores, que el asistente también crea a pedido','Usage and KPI dashboards, which the assistant can also build on request'),tr('Colaboración','Collaboration')],
                },
                {
                  icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>,
                  t:'Control',
                  d:tr('Nada corre sin aprobación','Nothing runs without approval'),
                  items:[tr('Aprobación de cambios','Change approval'),tr('Versiones','Versions'),tr('Auditoría','Audit'),tr('Roles y permisos','Roles and permissions')],
                },
              ].map((g,gi) => (
                <div key={gi} style={{ background:'#F8FAFC', borderRadius:'16px', padding:'32px', border:'1px solid #E5E7EB' }}>
                  {g.icon}
                  <div style={{ fontSize:'20px', fontWeight:700, color:'#172554', marginTop:'16px', marginBottom:'8px' }}>{g.t}</div>
                  <div style={{ color:'#6B7280', fontSize:'14px', marginBottom:'16px' }}>{g.d}</div>
                  {g.items.map((f,i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'6px 0', fontSize:'13px', color:'#6B7280', borderBottom:'1px solid #F3F4F6' }}>
                      <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#71B136', flexShrink:0, display:'inline-block' }}/>{f}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BLOQUE 3: EVENTOS DE TU FIELD SERVICE (OFS como ejemplo) */}
        <div className="wfb-eventos-section" style={{ width:'100%', background:'#0d1b3e', padding:'80px 60px' }}>
          <div style={{ maxWidth:'1400px', margin:'0 auto' }}>
            <div style={{ fontSize:'11px', color:'#71B136', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:'12px' }}>{tr('EVENTOS DE TU FIELD SERVICE','YOUR FIELD SERVICE EVENTS')}</div>
            <h3 style={{ fontSize:'36px', fontWeight:800, color:'white', lineHeight:1.1, marginBottom:'16px' }}>{tr('Escucha cualquier evento de tu operación','Listen to any event in your operation')}</h3>
            <p style={{ color:'rgba(255,255,255,0.5)', fontSize:'16px', marginBottom:'48px' }}>{tr('Suscríbete a eventos en tiempo real de estas entidades, por ejemplo en Oracle Field Service','Subscribe to real-time events from these entities, for example in Oracle Field Service')}</p>
            <div className="wfb-eventos-grid" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'16px' }}>
              {[
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>,name:tr('Actividades','Activities'),desc:tr('14 eventos','14 events')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,name:tr('Inventario','Inventory'),desc:tr('Eventos de stock','Stock events')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,name:tr('Recursos','Resources'),desc:tr('Eventos de técnicos','Technician events')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>,name:tr('Rutas','Routes'),desc:tr('Eventos de routing','Routing events')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,name:tr('Solicitudes','Requests'),desc:tr('Eventos de requests','Request events')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,name:tr('Colaboración','Collaboration'),desc:tr('Eventos de chats','Chat events')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,name:tr('Usuarios','Users'),desc:tr('Eventos de users','User events')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,name:tr('Otros','Others'),desc:tr('Eventos varios','Various events')},
              ].map((e,i) => (
                <div key={i} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'12px', padding:'24px', textAlign:'center' }}>
                  <div style={{ marginBottom:'12px' }}>{e.icon}</div>
                  <div style={{ color:'white', fontSize:'15px', fontWeight:700, marginBottom:'4px' }}>{e.name}</div>
                  <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'12px' }}>{e.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BLOQUE 3a: APIs DE ORACLE FIELD SERVICE (integración nativa; las demás plataformas, por API REST, webhook o base de datos) */}
        <style>{`
          .wfb-apis-grid--two { grid-template-columns: repeat(2, 1fr) !important; }
          .wfb-apis-more-sum { list-style: none; display: inline-flex; align-items: center; gap: 6px; min-height: 44px; margin-top: 4px; cursor: pointer; font-family: var(--font-body); font-size: 13px; font-weight: 600; color: var(--primary); border-radius: 8px; }
          .wfb-apis-more-sum::-webkit-details-marker { display: none; }
          .wfb-apis-more-sum:focus-visible { outline: 2px solid #71B136; outline-offset: 3px; }
          .wfb-apis-chev { flex-shrink: 0; transition: transform 0.2s ease-out; }
          .wfb-apis-more[open] .wfb-apis-chev { transform: rotate(180deg); }
          .wfb-apis-more[open] .wfb-apis-more-list { animation: wfbApisIn 0.2s ease-out; }
          @keyframes wfbApisIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: reduce) {
            .wfb-apis-chev { transition: none; }
            .wfb-apis-more[open] .wfb-apis-more-list { animation: none; }
          }
          @media (max-width: 768px) {
            .wfb-apis-grid { grid-template-columns: 1fr !important; }
            .wfb-apis-section { padding: 48px 20px !important; }
          }
        `}</style>
        <div className="wfb-apis-section" style={{ width:'100%', background:'#F8FAFC', padding:'80px 60px' }}>
          <div style={{ maxWidth:'1400px', margin:'0 auto' }}>
            <div style={{ fontSize:'11px', color:'#71B136', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:'12px' }}>{tr('Integración nativa · Oracle Field Service','Native integration · Oracle Field Service')}</div>
            <h3 style={{ fontSize:'36px', fontWeight:800, color:'#172554', marginBottom:'16px' }}>{tr('93 APIs de Oracle Field Service, listas como nodos','93 Oracle Field Service APIs, ready as nodes')}</h3>
            <p style={{ color:'#6B7280', fontSize:'16px', marginBottom:'48px' }}>{tr('Cada API está disponible como nodo en el editor y para el asistente: 74 en el nodo OFS Core y 19 en el nodo OFS Metadata. Y si usas otra plataforma, WFBuilder se conecta por API REST, webhook o base de datos.','Every API is available as a node in the editor and to the assistant: 74 in the OFS Core node and 19 in the OFS Metadata node. If you use another platform, WFBuilder connects via REST API, webhook or database.')}</p>
            <div className="wfb-apis-grid wfb-apis-grid--two" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'24px' }}>
              {[
                // OFS Core (74)
                {cat:tr('Actividades','Activities'),items:['Get activities','Get an activity','Create an activity','Update an activity','Delete an activity','Get a file property','Set a file property','Delete a file property','Get submitted forms','Get resource preferences','Set resource preferences','Delete resource preferences','Where is my tech','Start','Start prework','Complete','Suspend','Cancel','Update to enroute','Update to notdone','Reopen','Stop travel','Delay','Move']},
                {cat:tr('Vínculos de actividades','Activity links'),items:['Get linked activities','Get an activity link','Create an activity link','Update an activity link','Delete an activity link','Delete all activity links']},
                {cat:tr('Inventarios de actividad','Activity inventories'),items:['Get customer inventories','Get installed inventories','Get deinstalled inventories','Get required inventories','Set required inventories','Delete required inventories']},
                {cat:tr('Recursos','Resources'),items:['Get a resource','Get resources','Create or replace a resource','Update a resource','Get child resources','Get route','Activate route','Deactivate route','Get work skills','Add work skill','Delete work skill','Get work zones','Set work zone','Delete work zone','Get calendar view','Get work schedules','Set work schedule','Delete work schedule item','Find nearby activities','Get assistants','Get resources in area','Find resources for urgent assignment','Find matching resources','Get resource inventories']},
                {cat:tr('Posiciones GPS','GPS positions'),items:['Get last known positions','Get position history','Set positions']},
                {cat:tr('Inventarios','Inventories'),items:['Get an inventory','Create an inventory','Update an inventory','Delete an inventory','Install','Deinstall']},
                {cat:tr('Usuarios','Users'),items:['Get a user','Get users','Create or replace a user','Update a user','Delete a user']},
                // OFS Metadata (19): una línea por entidad; n = cantidad de APIs de la línea
                {cat:tr('Metadatos','Metadata'),items:[['Work skills (Get, Create or replace, Delete)',3],['Work skill groups (Get, Create or replace, Delete)',3],['Work skill conditions (Get, Replace)',2],['Work zones (Get, Create, Create or replace)',3],['Activity types (Get, Create or replace)',2],['Activity type groups (Get, Create or replace)',2],['Resource types (Get)',1],['Inventory types (Get, Create or replace)',2],['Organizations (Get)',1]]},
              ].map((card,i) => {
                // Cada ítem cuenta como 1 API salvo que traiga su cantidad ([texto, n])
                const rows = card.items.map((it) => (Array.isArray(it) ? { t: it[0], n: it[1] } : { t: it, n: 1 }));
                const total = rows.reduce((a, r) => a + r.n, 0);
                // Se muestran las filas que cubren las primeras 6 APIs; el resto va en el <details>
                let acc = 0;
                const cut = rows.findIndex((r) => (acc += r.n) >= 6) + 1 || rows.length;
                const head = total > 6 ? rows.slice(0, cut) : rows;
                const rest = total > 6 ? rows.slice(cut) : [];
                const row = (r, j) => (
                  <div key={j} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'8px 0', borderBottom:'1px solid #F3F4F6', fontSize:'13px', color:'#6B7280' }}>
                    <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#71B136', flexShrink:0, display:'inline-block' }}/>{r.t}
                  </div>
                );
                return (
                  <div key={i} style={{ background:'white', borderRadius:'16px', padding:'28px', border:'1px solid #E5E7EB', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
                      <span style={{ fontSize:'16px', fontWeight:700, color:'#172554' }}>{card.cat}</span>
                      <span style={{ background:'#F0FDF4', color:'#71B136', fontSize:'12px', fontWeight:600, padding:'4px 10px', borderRadius:'999px' }}>{total}</span>
                    </div>
                    {head.map(row)}
                    {rest.length > 0 && (
                      <details className="wfb-apis-more">
                        <summary className="wfb-apis-more-sum">
                          {tr(`Ver las ${total}`, `See all ${total}`)}
                          <svg className="wfb-apis-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
                        </summary>
                        <div className="wfb-apis-more-list">{rest.map((r, j) => row(r, j))}</div>
                      </details>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BLOQUE 3b: INTEGRACIONES */}
        <div className="wfb-eventos-section" style={{ width:'100%', background:'#0d1b3e', padding:'80px 60px' }}>
          <div style={{ maxWidth:'1400px', margin:'0 auto' }}>
            <div style={{ fontSize:'11px', color:'#71B136', fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:'12px' }}>{tr('INTEGRACIONES','INTEGRATIONS')}</div>
            <h3 style={{ fontSize:'36px', fontWeight:800, color:'white', lineHeight:1.1, marginBottom:'16px' }}>{tr('Se conecta con lo que ya usas','Connects to what you already use')}</h3>
            <p style={{ color:'rgba(255,255,255,0.5)', fontSize:'16px', marginBottom:'48px' }}>{tr('WFBuilder no depende de un solo sistema: une tu plataforma de field service con tus canales, tus APIs y tus datos.','WFBuilder isn\'t tied to a single system: it connects your field service platform with your channels, APIs and data.')}</p>
            <div className="wfb-eventos-grid" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'16px' }}>
              {[
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,name:tr('Plataformas de field service','Field service platforms'),desc:tr('Oracle Field Service y otras','Oracle Field Service and others')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,name:'Microsoft Teams',desc:tr('Disparadores y avisos','Triggers and alerts')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,name:'WhatsApp',desc:tr('Disparadores y avisos','Triggers and alerts')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>,name:'Slack',desc:tr('Disparadores y avisos','Triggers and alerts')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,name:tr('APIs REST','REST APIs'),desc:tr('Cualquier sistema con API','Any system with an API')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>,name:tr('Bases de datos','Databases'),desc:tr('Consultas y registros','Queries and records')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,name:tr('Correo','Email'),desc:tr('Notificaciones','Notifications')},
                {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#71B136" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,name:tr('Otros sistemas','Other systems'),desc:tr('Vía webhook o API','Via webhook or API')},
              ].map((e,i) => (
                <div key={i} style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'12px', padding:'24px', textAlign:'center' }}>
                  <div style={{ marginBottom:'12px' }}>{e.icon}</div>
                  <div style={{ color:'white', fontSize:'15px', fontWeight:700, marginBottom:'4px' }}>{e.name}</div>
                  <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'12px' }}>{e.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── BLOQUE 4.5: CAPA DE IA/LLM ── */}
        <style>{`
          .wfb-int-pipe { display: flex; align-items: stretch; justify-content: center; gap: 10px; margin-bottom: 56px; }
          .wfb-int-node { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 20px; flex: 0 1 320px; min-width: 0; }
          .wfb-int-node--ai { border-color: rgba(113,177,54,0.45); background: rgba(113,177,54,0.07); }
          .wfb-int-conn { flex-shrink: 0; display: flex; align-items: center; padding: 0 2px; }
          .wfb-int-chip { display: flex; align-items: center; gap: 7px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 999px; padding: 5px 12px; font-family: var(--font-body); font-size: 11.5px; color: rgba(255,255,255,0.75); margin-bottom: 7px; }
          .wfb-int-demo { max-width: 860px; margin: 0 auto; border-radius: 14px; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.07); }
          .wfb-int-caps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; max-width: 1060px; margin: 48px auto 0; }
          .wfb-int-cap { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 20px; display: flex; gap: 14px; align-items: flex-start; }
          .wfb-int-cap-icon { width: 40px; height: 40px; border-radius: 10px; background: rgba(113,177,54,0.1); border: 1px solid rgba(113,177,54,0.2); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
          @media (max-width: 900px) {
            .wfb-int-pipe { flex-direction: column; align-items: stretch; }
            .wfb-int-conn { display: none; }
            .wfb-int-node { flex: 1 1 auto; }
          }
          @media (max-width: 768px) {
            .wfb-llm-section { padding: 48px 20px !important; }
            .wfb-int-caps { grid-template-columns: 1fr; }
          }
        `}</style>
        <div
          id="ia-layer"
          ref={llmRef}
          className="wfb-llm-section"
          style={{ width: '100%', background: 'linear-gradient(180deg, var(--primary) 0%, #0a1628 100%)', padding: '80px 60px', position: 'relative', overflow: 'hidden' }}
        >
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.07, pointerEvents: 'none' }} aria-hidden="true">
            <defs>
              <pattern id="dots-llm" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill="#71B136" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots-llm)" />
          </svg>
          <div style={{ position: 'absolute', width: '700px', height: '700px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(113,177,54,0.06) 0%, transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }} aria-hidden="true" />

          <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 2 }}>

            {/* Intro */}
            <div className="fade-up" style={{ textAlign: 'center', marginBottom: '64px' }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '14px' }}>
                {tr('CAPA DE INTELIGENCIA', 'INTELLIGENCE LAYER')}
              </div>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '44px', fontWeight: 800, color: '#fff', lineHeight: 1.1, margin: '0 0 16px 0' }}>
                {tr('Tu operación, entendida por IA', 'Your operation, understood by AI')}
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '18px', color: 'rgba(255,255,255,0.6)', maxWidth: '620px', margin: '0 auto', lineHeight: 1.7 }}>
                {tr(
                  'Cada evento de campo queda guardado en tu base de datos. El agente de IA los lee, responde consultas en lenguaje natural y genera gráficos al instante — siempre sobre datos reales de tu operación.',
                  'Every field event is stored in your database. The AI agent reads it, answers natural language questions and generates charts instantly — always on your operation’s real data.'
                )}
              </p>
            </div>

            {/* Pipeline: eventos → DB → LLM */}
            <LlmPipeline active={llmVisible} reduced={reducedAnim} tr={tr} />

            {/* Demo: chat con gráficos generados por el agente */}
            <LlmDemo active={llmVisible} reduced={reducedAnim} tr={tr} />

            {/* Capacidades */}
            <div className="wfb-int-caps fade-up d3">
              {[
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
                  t: tr('Consultas en lenguaje natural', 'Natural language queries'),
                  d: tr('Pregúntale a tu operación como a un colega: horarios, estados, inventarios, rutas.', 'Ask your operation like a colleague: schedules, statuses, inventory, routes.'),
                },
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" /></svg>,
                  t: tr('Gráficos al instante', 'Instant charts'),
                  d: tr('Pide un gráfico y el agente lo arma con datos en vivo: rutas, performance, SLA.', 'Ask for a chart and the agent builds it with live data: routes, performance, SLA.'),
                },
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
                  t: tr('Recomendaciones proactivas', 'Proactive recommendations'),
                  d: tr('El agente vigila la operación y sugiere reasignaciones y alertas antes de que el problema ocurra.', 'The agent watches the operation and suggests reassignments and alerts before problems occur.'),
                },
              ].map((c, i) => (
                <div key={i} className="wfb-int-cap">
                  <div className="wfb-int-cap-icon">{c.icon}</div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>{c.t}</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '13.5px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.65 }}>{c.d}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pilares de IA en WFBuilder */}
            <div className="wfb-int-caps fade-up d1">
              {[
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
                  t: tr('Asistente general', 'General assistant'),
                  d: tr('Un solo pedido en lenguaje natural crea el trigger, la suscripción al evento, el workflow, la orquestación y el mapeo de campos.', 'A single plain-language request creates the trigger, the event subscription, the workflow, the orchestration and the field mapping.'),
                },
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>,
                  t: tr('Asistentes especialistas', 'Specialist assistants'),
                  d: tr('Crean, explican y corrigen workflows y triggers. Pregúntales por qué algo falla o pídeles un ajuste puntual.', 'They create, explain and fix workflows and triggers. Ask them why something fails or request a specific change.'),
                },
                {
                  icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
                  t: tr('Agentes de IA', 'AI agents'),
                  d: tr('Vigilan la operación y actúan ante cada evento, solo con los permisos que les asignas.', 'They watch the operation and act on every event, only with the permissions you assign them.'),
                },
              ].map((c, i) => (
                <div key={i} className="wfb-int-cap">
                  <div className="wfb-int-cap-icon">{c.icon}</div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>{c.t}</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '13.5px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.65 }}>{c.d}</div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* BLOQUE 4: PREGUNTAS FRECUENTES — acordeón nativo <details>/<summary> */}
        <style>{`
          .wfb-faq-list { max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
          .wfb-faq-item { background: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 16px; }
          .wfb-faq-q { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 44px; padding: 20px 24px; cursor: pointer; font-family: var(--font-heading); font-size: 17px; font-weight: 700; color: var(--primary); border-radius: 16px; }
          .wfb-faq-q::-webkit-details-marker { display: none; }
          .wfb-faq-q:focus-visible { outline: 2px solid #71B136; outline-offset: 3px; }
          .wfb-faq-chev { flex-shrink: 0; transition: transform 0.2s ease-out; }
          .wfb-faq-item[open] .wfb-faq-chev { transform: rotate(180deg); }
          .wfb-faq-a { padding: 0 24px 22px; font-family: var(--font-body); font-size: 15px; color: var(--text-body); line-height: 1.7; }
          .wfb-faq-item[open] .wfb-faq-a { animation: wfbFaqIn 0.2s ease-out; }
          @keyframes wfbFaqIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: reduce) {
            .wfb-faq-chev { transition: none; }
            .wfb-faq-item[open] .wfb-faq-a { animation: none; }
          }
          @media (max-width: 768px) {
            .wfb-faq-section { padding: 56px 20px !important; }
            .wfb-faq-title { font-size: 28px !important; }
            .wfb-faq-q { padding: 16px 18px; font-size: 16px; }
            .wfb-faq-a { padding: 0 18px 18px; }
          }
        `}</style>
        <section id="preguntas-frecuentes" className="wfb-faq-section" style={{ width: '100%', background: '#ffffff', padding: '96px 60px' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <div className="fade-up" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 48px' }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '14px' }}>
                {tr('Preguntas frecuentes', 'FAQ')}
              </div>
              <h2 className="wfb-faq-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '42px', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.15, margin: 0 }}>
                {tr('Lo que suelen preguntarnos', 'What people usually ask us')}
              </h2>
            </div>
            <div className="wfb-faq-list fade-up d1">
              {[
                {
                  q: tr('¿Necesito programar?', 'Do I need to code?'),
                  a: tr('No. Describes lo que necesitas en lenguaje natural y el asistente lo arma. Si quieres, puedes ajustarlo en el editor visual.', 'No. You describe what you need in plain language and the assistant builds it. If you want, you can fine-tune it in the visual editor.'),
                },
                {
                  q: tr('¿Funciona solo con Oracle Field Service?', 'Does it only work with Oracle Field Service?'),
                  a: tr('No. Se conecta con tu plataforma de field service y con el resto de tus sistemas.', 'No. It connects to your field service platform and the rest of your systems.'),
                },
                {
                  q: tr('¿Cómo se controla lo que hacen los agentes?', 'How do you control what agents do?'),
                  a: tr('Cada agente actúa solo con los permisos que le asignas, y todo cambio pasa por aprobación y queda auditado.', 'Each agent acts only with the permissions you assign it, and every change goes through approval and is audited.'),
                },
              ].map((f, i) => (
                <details key={i} className="wfb-faq-item">
                  <summary className="wfb-faq-q">
                    <span>{f.q}</span>
                    <svg className="wfb-faq-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
                  </summary>
                  <div className="wfb-faq-a">{f.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* BLOQUE 5: CTA IA FINAL */}
        <div className="wfb-cta-section" style={{ width:'100%', background:'linear-gradient(135deg, #071428 0%, #172554 50%, #1a3a2a 100%)', padding:'80px 60px', textAlign:'center', position:'relative', overflow:'hidden' }}>
          <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:0.1 }} xmlns="http://www.w3.org/2000/svg">
            <defs><pattern id="dots-mod-cta" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#71B136"/></pattern></defs>
            <rect width="100%" height="100%" fill="url(#dots-mod-cta)"/>
          </svg>
          <div style={{ position:'absolute', width:'500px', height:'500px', borderRadius:'50%', background:'radial-gradient(circle, rgba(113,177,54,0.15) 0%, transparent 70%)', top:'-100px', left:'50%', transform:'translateX(-50%)', pointerEvents:'none' }}/>
          <div style={{ position:'relative', zIndex:2 }}>
            <div style={{ marginBottom:'24px' }}>
              <svg width="1em" height="0.85em" viewBox="0 0 28 24" fill="none" style={{display:'inline-block', verticalAlign:'middle'}}><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/><path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/></svg>
            </div>
            <h2 className="wfb-cta-title" style={{ fontSize:'44px', fontWeight:900, color:'white', lineHeight:1.2, maxWidth:'700px', margin:'0 auto 16px' }}>
              {tr('Describe lo que necesitas.','Describe what you need.')}
              <br/>
              <span style={{ color:'#71B136' }}>{tr('WFBuilder lo automatiza.','WFBuilder automates it.')}</span>
            </h2>
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'18px', maxWidth:'500px', margin:'0 auto 40px', lineHeight:1.7 }}>{tr('Con un solo pedido, el asistente crea el trigger, el workflow y el mapeo. Tú lo apruebas y empieza a actuar ante cada evento.','With a single request, the assistant creates the trigger, the workflow and the mapping. You approve it and it starts acting on every event.')}</p>
            <div style={{ display:'flex', justifyContent:'center', gap:'16px', flexWrap:'wrap' }}>
              <a href="#demo" style={{ display:'inline-flex', alignItems:'center', background:'#71B136', color:'white', padding:'16px 40px', borderRadius:'8px', fontSize:'16px', fontWeight:600, textDecoration:'none' }}>{tr('Agendar demo','Book a demo')}</a>
              <a href="#casos-uso" style={{ display:'inline-flex', alignItems:'center', border:'1px solid rgba(255,255,255,0.3)', color:'white', padding:'16px 40px', borderRadius:'8px', fontSize:'16px', textDecoration:'none' }}>{tr('Ver casos de uso','See use cases')}</a>
            </div>
          </div>
        </div>
      </div>

      {/* ── FORMULARIO ── */}
      <div className="form-cta-section" id="demo">
        <div className="container">
          <div className="form-inner">
            <div className="form-left">
              <span className="section-label">{tr('Demo gratuita', 'Free demo')}</span>
              <h2 dangerouslySetInnerHTML={{ __html: tr('Empieza a automatizar<br/>tu <em>operación de campo hoy</em>', 'Start automating<br/>your <em>field operation today</em>') }} />
              <p>{tr('Agenda una demo. Te mostramos cómo WFBuilder automatiza un caso real de tu operación a partir de un solo pedido.', "Book a demo. We'll show you how WFBuilder automates a real case from your operation with a single request.")}</p>
              <div className="form-trust">
                {[tr('Sin costo. Sin compromiso.','No cost. No commitment.'), tr('Demo con un caso real de tu operación','Demo with a real case from your operation'), tr('Respondemos en menos de 24hs hábiles','We respond in less than 24 business hours')].map((item, i) => (
                  <div key={i} className="form-trust-item"><div className="form-trust-check"></div><span>{item}</span></div>
                ))}
              </div>
            </div>
            <div className="form-right">
              <h3>{tr('Solicita tu demo de WFBuilder', 'Request your WFBuilder demo')}</h3>
              {!formSent ? (
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group"><label htmlFor="wfb-demo-nombre">{tr('Nombre *','First name *')}</label><input id="wfb-demo-nombre" name="nombre" type="text" placeholder={tr('Tu nombre','Your name')} required {...invalidProps(fieldErrors, 'nombre')} /></div>
                    <div className="form-group"><label htmlFor="wfb-demo-apellido">{tr('Apellido *','Last name *')}</label><input id="wfb-demo-apellido" name="apellido" type="text" placeholder={tr('Tu apellido','Your last name')} required {...invalidProps(fieldErrors, 'apellido')} /></div>
                  </div>
                  <div className="form-group"><label htmlFor="wfb-demo-empresa">{tr('Empresa *','Company *')}</label><input id="wfb-demo-empresa" name="empresa" type="text" placeholder={tr('Nombre de tu empresa','Your company name')} required /></div>
                  <div className="form-group"><label htmlFor="wfb-demo-email">{tr('Email corporativo *','Corporate email *')}</label><input id="wfb-demo-email" name="email" type="email" placeholder="tu@empresa.com" required {...invalidProps(fieldErrors, 'email')} /></div>
                  <div className="form-group">
                    <label htmlFor="wfb-demo-interes">{tr('¿Qué proceso quieres automatizar?','What process do you want to automate?')}</label>
                    <select id="wfb-demo-interes" name="interes">
                      <option value="">{tr('Selecciona una opción','Select an option')}</option>
                      <option value="Notificaciones automáticas">{tr('Notificaciones automáticas','Automatic notifications')}</option>
                      <option value="Asignación automática de técnicos">{tr('Asignación automática de técnicos','Automatic technician assignment')}</option>
                      <option value="Escalados por SLA">{tr('Escalados por SLA','SLA escalations')}</option>
                      <option value="Actualización de inventario">{tr('Actualización de inventario','Inventory update')}</option>
                      <option value="Otro proceso">{tr('Otro proceso','Other process')}</option>
                    </select>
                  </div>
                  <div className="form-group"><label htmlFor="wfb-demo-caso">{tr('Cuéntanos tu caso de uso','Tell us your use case')}</label><textarea id="wfb-demo-caso" name="caso" placeholder={tr('Describe el proceso que quieres automatizar…','Describe the process you want to automate…')}></textarea></div>
                  <button type="submit" className="btn-primary form-submit" disabled={sending}>{sending ? tr('Enviando…','Sending…') : tr('Solicitar demo gratuita →','Request free demo →')}</button>
                  {formError && <p className="form-note" role="alert" style={{ color: '#b91c1c' }}>{formError === 'fields' ? tr('Revisa los campos marcados.','Please check the highlighted fields.') : tr('No se pudo enviar. Inténtalo de nuevo más tarde.','Could not send. Please try again later.')}</p>}
                  <p className="form-note">{tr('Tus datos están seguros. No enviamos spam.','Your data is safe. We don\'t send spam.')}</p>
                </form>
              ) : (
                <div className="form-success">
                  <div className="form-success-icon"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <h4>{tr('¡Solicitud recibida!','Request received!')}</h4>
                  <p>{tr('Nos pondremos en contacto en menos de 24hs hábiles.','We will get in touch in less than 24 business hours.')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <button ref={ctaRef} className="cta-flotante" onClick={() => scrollTo('demo')}>
        {tr('AGENDAR DEMO', 'BOOK A DEMO')}
      </button>
    </>
  );
}

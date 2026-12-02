import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from '@/lib/next-compat';
import { useLang } from '@/context/LanguageContext';

const L = (es, en) => [es, en];

// ── Iconos (SVG inline, trazo currentColor) ─────────────────
const ICONS = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  dashboards: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 17v-4M12 17V8M16 17v-6" /></>,
  collab: <><path d="M21 15a2 2 0 0 1-2 2H9l-4 4V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" /><path d="M3 13V5a2 2 0 0 1 2-2h10" /></>,
  map: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></>,
  bolt: <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  workflows: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="15" width="6" height="6" rx="1" /><path d="M9 6h4a3 3 0 0 1 3 3v6" /></>,
  channel: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  orch: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
  bot: <><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 4v4M9 14h.01M15 14h.01" /></>,
  exec: <><circle cx="12" cy="12" r="9" /><polygon points="10 8 16 12 10 16" /></>,
  upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></>,
  user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  sparkles: <><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" /><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
  filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />,
  list: <><line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" /><line x1="4" y1="6" x2="4.01" y2="6" /><line x1="4" y1="12" x2="4.01" y2="12" /><line x1="4" y1="18" x2="4.01" y2="18" /></>,
  eyeoff: <><path d="M17.94 17.94A10 10 0 0 1 12 20C5 20 1 12 1 12a18 18 0 0 1 5.06-5.94M9.9 4.24A9 9 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></>,
  activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" /></>,
  trash: <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></>,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  chevL: <polyline points="15 18 9 12 15 6" />,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  db: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></>,
  play: <polygon points="6 4 20 12 6 20" />,
  flag: <path d="M5 22V4M5 4h12l-2.5 4L17 12H5" />,
  plug: <path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5" />,
  branch: <><circle cx="6" cy="5" r="2.5" /><circle cx="18" cy="5" r="2.5" /><circle cx="12" cy="19" r="2.5" /><path d="M6 7.5v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2M12 12.5v4" /></>,
  ifc: <><path d="M6 3v12" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></>,
  loop: <><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></>,
  parallel: <><path d="M12 22v-9M12 13L5 4M12 13l7-9" /><polyline points="5 9 5 4 10 4" /><polyline points="14 4 19 4 19 9" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
  layers: <><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></>,
  tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><circle cx="7" cy="7" r="1.5" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 7l-10 6L2 7" /></>,
  radio: <><circle cx="12" cy="12" r="2" /><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  minus: <line x1="5" y1="12" x2="19" y2="12" />,
  fit: <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><polyline points="3 3 3 8 8 8" /><polyline points="12 7 12 12 15 14" /></>,
  save: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /></>,
  send: <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></>,
  stop: <rect x="7" y="7" width="10" height="10" rx="1.5" />,
  check: <polyline points="5 12 10 17 19 8" />,
  alert: <><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>,
  inbox: <><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></>,
};
const Icon = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>;

// ── Datos de la app ─────────────────────────────────────────
const NAV_OPS = [
  ['dashboards', L('Dashboards', 'Dashboards')],
  ['collab', L('Colaboración', 'Collaboration')],
  ['map', L('Mapa', 'Map')],
];
const NAV_AUTO = [
  ['bolt', L('Triggers', 'Triggers')],
  ['workflows', L('Workflows', 'Workflows')],
  ['channel', L('Canales', 'Channels')],
  ['orch', L('Orquestaciones', 'Orchestrations')],
  ['bot', L('Agentes', 'Agents'), true],
  ['exec', L('Ejecuciones', 'Executions')],
  ['upload', L('Procesos masivos', 'Bulk processes')],
];

const BASE_AGENTS = [
  { ini: 'CR', on: true, icons: ['bell', 'db'], name: L('Control de recursos', 'Resource control'), desc: L('Revisa cada mañana la capacidad de los recursos.', 'Checks resource capacity every morning.') },
  { ini: 'SO', on: false, icons: ['bell', 'db'], name: L('Seguimiento de órdenes', 'Order follow-up'), desc: L('Avisa cuando una orden no existe en OFS.', "Alerts when an order doesn't exist in OFS.") },
  { ini: 'RF', on: false, icons: ['bell', 'play', 'db'], name: L('Reintento de fallas', 'Failure retry'), desc: L('Corrige y reintenta consultas de actividad fallidas.', 'Fixes and retries failed activity queries.') },
  { ini: 'AE', on: true, icons: ['bell', 'db'], name: L('Auditor de ejecuciones', 'Execution auditor'), desc: L('Registra cada workflow que termina bien.', 'Logs every workflow that finishes successfully.') },
  { ini: 'SU', on: false, icons: ['bell', 'channel', 'db'], name: L('Supervisor', 'Supervisor'), desc: L('Consulta antes de actuar.', 'Asks before acting.') },
];

const PAL_LOGIC = [
  ['ifc', L('If Condition', 'If Condition')],
  ['branch', L('Switch', 'Switch')],
  ['loop', L('Loop', 'Loop')],
  ['parallel', L('Paralelo', 'Parallel')],
  ['clock', L('Wait', 'Wait')],
];
const PAL_ACTIONS = [
  ['plug', L('OFS Core', 'OFS Core')],
  ['layers', L('OFS Metadata', 'OFS Metadata')],
  ['workflows', L('Invocar workflow', 'Invoke workflow')],
  ['tag', L('Set Variable', 'Set Variable')],
  ['bell', L('Notify', 'Notify')],
  ['mail', L('Email', 'Email')],
  ['sparkles', L('AI Agent', 'AI Agent')],
  ['radio', L('Canal', 'Channel')],
];

// Tablero del editor en px (se escala para encajar en el lienzo).
const BOARD_W = 950;
const BOARD_H = 380;
const UPDATE = L('Actualizar actividad', 'Update activity');
const EDITOR_NODES = [
  { kind: 'slate', icon: 'play', label: L('INICIO', 'START'), title: L('Inicio', 'Start'), meta: L('2 campos', '2 fields'), box: { left: 0, top: 178, width: 170 } },
  { kind: 'logic', icon: 'branch', label: L('SWITCH', 'SWITCH'), title: L('Según tipo de actividad', 'By activity type'), meta: L('activityType', 'activityType'), outs: [[L('INSTALACIÓN', 'INSTALLATION'), true], [L('REPARACIÓN', 'REPAIR'), true], [L('DEFAULT', 'DEFAULT')]], box: { left: 215, top: 130, width: 215 }, anchorTop: true },
  { kind: 'ofs', icon: 'plug', label: L('OFS CORE', 'OFS CORE'), title: L('Duración 90 min (instalación)', '90 min duration (installation)'), meta: UPDATE, box: { left: 490, top: 60, width: 250 } },
  { kind: 'ofs', icon: 'plug', label: L('OFS CORE', 'OFS CORE'), title: L('Duración 60 min (reparación)', '60 min duration (repair)'), meta: UPDATE, box: { left: 490, top: 190, width: 250 } },
  { kind: 'ofs', icon: 'plug', label: L('OFS CORE', 'OFS CORE'), title: L('Duración 45 min (otro tipo)', '45 min duration (other type)'), meta: UPDATE, box: { left: 490, top: 320, width: 250 } },
  { kind: 'slate', icon: 'flag', label: L('FIN', 'END'), title: L('Fin', 'End'), box: { left: 800, top: 60, width: 150 } },
];
// Conexiones ortogonales, como en el editor real. `at` = nodo con el que aparecen.
// Los nodos se centran verticalmente en `top` (salvo el switch, anclado arriba),
// así su alto puede crecer con el texto sin desalinear los puertos.
const WIRES = [
  { d: 'M170 178 H215', end: [215, 178], at: 1 },
  { d: 'M430 237 H460 V60 H490', end: [490, 60], at: 2 },
  { d: 'M430 265 H460 V190 H490', end: [490, 190], at: 3 },
  { d: 'M430 293 H460 V320 H490', end: [490, 320], at: 4 },
  { d: 'M740 60 H800', end: [800, 60], at: 5 },
  { d: 'M740 190 H770 V60 H800', end: [800, 60], at: 5 },
  { d: 'M740 320 H770 V60 H800', end: [800, 60], at: 5 },
];
const PORTS = [
  [170, 178, 0], [215, 178, 1], [430, 237, 1], [430, 265, 1], [430, 293, 1],
  [490, 60, 2], [740, 60, 2], [490, 190, 3], [740, 190, 3], [490, 320, 4], [740, 320, 4], [800, 60, 5],
];

const SCENARIOS = [
  {
    view: 'agents',
    tab: L('Aviso al técnico', 'Technician alert'),
    desc: L('Un agente avisa al técnico por WhatsApp cuando su actividad se reprograma.', 'An agent notifies the technician on WhatsApp when their activity is rescheduled.'),
    phrase: L('Cuando una actividad se reprograme, avisa al técnico por WhatsApp', 'When an activity is rescheduled, notify the technician on WhatsApp'),
    reply: L('Listo. Creé el agente «Aviso de reprogramación»: escucha cuando una actividad se mueve en OFS y le envía un WhatsApp al técnico asignado.', 'Done. I created the «Reschedule alert» agent: it listens for activities moved in OFS and sends a WhatsApp to the assigned technician.'),
    agent: { ini: 'AR', icons: ['bell', 'channel', 'db'], name: L('Aviso de reprogramación', 'Reschedule alert'), desc: L('Escucha actividades movidas en OFS y avisa al técnico por WhatsApp.', 'Listens for moved activities in OFS and alerts the technician on WhatsApp.') },
    events: [{ fail: false, text: L('Actividad reprogramada · WhatsApp enviado', 'Activity rescheduled · WhatsApp sent') }],
    journey: {
      dest: 'phone',
      title: L('Así le llega al técnico', 'How the technician gets it'),
      caption: L('Del evento al técnico en', 'From event to technician in'),
      times: [0, 0.3, 1.1, 2.4],
      stages: [
        { label: L('Origen', 'Source'), icon: 'clock', title: L('Actividad ACT-4821 reprogramada', 'Activity ACT-4821 rescheduled'), sub: L('Evento OFS · 10:00 → 15:30', 'OFS event · 10:00 AM → 3:30 PM') },
        { label: L('WFBuilder', 'WFBuilder'), title: L('Agente «Aviso de reprogramación»', '«Reschedule alert» agent'), idle: L('Escuchando eventos…', 'Listening for events…'), busy: L('Prepara el aviso con la nueva hora…', 'Preparing the alert with the new time…'), done: L('Aviso listo para el técnico', 'Alert ready for the technician') },
        { label: L('Acción', 'Action'), icon: 'channel', title: L('Envía un WhatsApp', 'Sends a WhatsApp'), sub: L('Al técnico asignado', 'To the assigned technician') },
        { label: L('Técnico', 'Technician'), icon: 'user' },
      ],
      result: L('el técnico Carlos R. recibe el WhatsApp «Hola Carlos, tu actividad ACT-4821 se reprogramó para hoy a las 15:30»', 'technician Carlos R. receives the WhatsApp «Hi Carlos, your activity ACT-4821 was rescheduled to today at 3:30 PM»'),
    },
  },
  {
    view: 'agents',
    tab: L('Workflow con falla', 'Failed workflow'),
    desc: L('Un agente vigila los workflows y alerta al equipo en Teams si algo falla.', 'An agent watches workflows and alerts the team on Teams when something fails.'),
    phrase: L('Si un workflow falla, que un agente revise el error y avise al equipo en Teams', 'If a workflow fails, have an agent review the error and alert the team on Teams'),
    reply: L('Listo. Creé el agente «Vigía de workflows»: diagnostica cada falla y avisa al equipo en Teams con el detalle.', 'Done. I created the «Workflow watcher» agent: it diagnoses every failure and alerts the team on Teams with the details.'),
    agent: { ini: 'VW', icons: ['bell', 'channel', 'db'], name: L('Vigía de workflows', 'Workflow watcher'), desc: L('Diagnostica cada falla de workflow y avisa al equipo en Teams.', 'Diagnoses every workflow failure and alerts the team on Teams.') },
    events: [
      { fail: true, text: L('Falla detectada en «Asignar técnico»', 'Failure detected in «Assign technician»') },
      { fail: false, text: L('Equipo avisado en Teams', 'Team alerted on Teams') },
    ],
    journey: {
      dest: 'team',
      title: L('Así se entera tu equipo', 'How your team finds out'),
      caption: L('De la falla al equipo en', 'From failure to team in'),
      times: [0, 0.4, 1.9, 2.6],
      stages: [
        { label: L('Origen', 'Source'), icon: 'alert', fail: true, title: L('Falla en «Asignar técnico»', 'Failure in «Assign technician»'), sub: L('Workflow · error 504', 'Workflow · error 504') },
        { label: L('WFBuilder', 'WFBuilder'), title: L('Agente «Vigía de workflows»', '«Workflow watcher» agent'), idle: L('Vigilando ejecuciones…', 'Watching executions…'), busy: L('Diagnosticando el error…', 'Diagnosing the error…'), done: L('Causa: timeout de la API (504)', 'Cause: API timeout (504)') },
        { label: L('Acción', 'Action'), icon: 'collab', title: L('Publica la alerta en Teams', 'Posts the alert on Teams'), sub: L('Con la causa y una sugerencia', 'With the cause and a suggestion') },
        { label: L('Equipo', 'Team'), icon: 'users' },
      ],
      result: L('el equipo recibe la alerta en #operaciones-campo con la causa (timeout de la API, 504), la ejecución #a1e418 y la sugerencia de reintentar en 5 min', 'the team receives the alert in #field-operations with the cause (API timeout, 504), execution #a1e418 and a suggestion to retry in 5 min'),
    },
  },
  {
    view: 'editor',
    tab: L('Ajuste masivo', 'Bulk update'),
    desc: L('El asistente arma el workflow que ajusta la duración según el tipo de actividad.', 'The assistant builds the workflow that adjusts duration by activity type.'),
    phrase: L('Cada mañana, ajusta la duración de las actividades según su tipo: instalación 90 min, reparación 60 min y el resto 45 min', 'Every morning, adjust activity duration by type: installation 90 min, repair 60 min and the rest 45 min'),
    reply: L('Armé el workflow: un switch por tipo de actividad y una actualización de duración para cada caso.', 'I built the workflow: a switch by activity type and a duration update for each case.'),
    journey: {
      dest: 'acts',
      title: L('Así se actualizan tus actividades', 'How your activities get updated'),
      caption: L('3 actividades actualizadas en', '3 activities updated in'),
      times: [0, 0.2, 0.9, 1.8],
      stages: [
        { label: L('Origen', 'Source'), icon: 'inbox', title: L('3 actividades nuevas', '3 new activities'), sub: L('Programado · 6:00', 'Scheduled · 6:00') },
        { label: L('WFBuilder', 'WFBuilder'), title: L('Workflow «Ajustar duración»', '«Adjust duration» workflow'), idle: L('Vigente · v1', 'Live · v1'), busy: L('Clasificando por tipo…', 'Sorting by type…'), done: L('Switch: 3 ramas', 'Switch: 3 branches') },
        { label: L('Acción', 'Action'), icon: 'plug', title: L('OFS Core · Actualizar actividad', 'OFS Core · Update activity'), sub: L('×3 · 90, 60 y 45 min', '×3 · 90, 60 and 45 min') },
        { label: L('Actividades', 'Activities'), icon: 'layers' },
      ],
      result: L('las actividades quedan con 90 min (instalación), 60 min (reparación) y 45 min (inspección)', 'the activities end up with 90 min (installation), 60 min (repair) and 45 min (inspection)'),
    },
  },
];

// Lista de actividades del recorrido del escenario 3.
const ACTS = [
  { type: L('Instalación', 'Installation'), id: 'ACT-1042', dur: 90 },
  { type: L('Reparación', 'Repair'), id: 'ACT-1043', dur: 60 },
  { type: L('Inspección', 'Inspection'), id: 'ACT-1044', dur: 45 },
];

// ── Línea de tiempo (ms), independiente del idioma ──────────
const CH = 28;   // escritura de la frase, por letra
const RCH = 15;  // escritura de la respuesta, por letra
const POP_SHOW = 2000; // tiempo visible de cada notificación
const NODE_GAP = 450;
const HOLD = 2000;
// Segundo acto: recorrido del evento (ms relativos a su inicio). El ritmo es
// cómodo de leer; la velocidad real la muestran el cronómetro y las marcas de hora.
const JV = {
  lit: [600, 1800, 3700, 4900],                  // cada etapa se enciende al llegar el pulso
  seg: [[800, 1800], [2800, 3700], [4000, 4900]], // tramos que recorre el pulso
  done2: 2600,                                    // WFBuilder termina de actuar
  react: 300,                                     // el receptor reacciona tras encenderse
  count: 200, countGap: 250, countDur: 700,       // contadores de duración (escenario 3)
  caption: 6300,
  end: 6800,
};
const JOURNEY_READ = 1200; // tiempo para leer el resultado antes de la pausa
const maxLen = (pair) => Math.max(pair[0].length, pair[1].length);

function buildTimeline(sc) {
  const tl = { type: 500 };
  tl.send = tl.type + maxLen(sc.phrase) * CH + 300;
  tl.dots = tl.send + 300;
  tl.reply = tl.dots + 900;
  let cur = tl.reply + maxLen(sc.reply) * RCH + 400;
  if (sc.view === 'agents') {
    tl.card = cur;
    tl.active = cur + 700;
    tl.avatar = tl.active + 400;
    tl.events = sc.events.map((_, i) => tl.avatar + 700 + i * (POP_SHOW + 200));
    // El recorrido empieza cuando se va la última notificación.
    tl.journey = tl.events[tl.events.length - 1] + POP_SHOW + 200;
  } else {
    tl.nodes = cur;
    tl.pill = cur + (EDITOR_NODES.length - 1) * NODE_GAP + 600;
    tl.journey = tl.pill + 1000;
  }
  tl.dur = tl.journey + JV.end + JOURNEY_READ;
  return tl;
}
const TIMELINES = SCENARIOS.map(buildTimeline);

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export default function WfbuilderShowcase() {
  const { lang } = useLang();
  const tr = (es, en) => (lang === 'en' ? en : es);
  const pick = (pair) => (lang === 'en' ? pair[1] : pair[0]);

  const stageRef = useRef(null);
  const tabRefs = useRef([]);
  const [boardArea, setBoardArea] = useState(null);
  const [boardScale, setBoardScale] = useState(0.85);

  // Estado inicial = escenario 1 completo (HTML prerenderizado).
  const [play, setPlay] = useState({ idx: 0, t: TIMELINES[0].dur });
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);

  const { idx, t } = play;
  const sc = SCENARIOS[idx];
  const tl = TIMELINES[idx];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduced(mq.matches);
    onMotion();
    mq.addEventListener?.('change', onMotion);

    if (!mq.matches) {
      const r = stageRef.current?.getBoundingClientRect();
      const visibleNow = r && r.top < window.innerHeight && r.bottom > 0;
      if (!visibleNow) setPlay({ idx: 0, t: 0 });
    }

    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);

    let io;
    if ('IntersectionObserver' in window && stageRef.current) {
      io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
      io.observe(stageRef.current);
    } else {
      setInView(true);
    }

    setReady(true);
    return () => {
      mq.removeEventListener?.('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
    };
  }, []);

  // Escala del tablero del editor según el espacio disponible.
  useEffect(() => {
    if (!boardArea || !('ResizeObserver' in window)) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBoardScale(clamp(Math.min((width - 40) / BOARD_W, (height - 110) / BOARD_H), 0.4, 1));
    });
    ro.observe(boardArea);
    return () => ro.disconnect();
  }, [boardArea]);

  useEffect(() => {
    if (reduced) setPlay((p) => ({ ...p, t: TIMELINES[p.idx].dur }));
  }, [reduced]);

  // Entrada ligada al scroll: la ventana crece de 0.9 a 1 al entrar en pantalla.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh - r.top) / (vh * 0.7), 0, 1);
      el.style.transform = `scale(${(0.9 + 0.1 * p).toFixed(4)})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, [reduced]);

  const running = ready && !reduced && inView && pageVisible && !paused && (auto || t < tl.dur);
  useEffect(() => {
    if (!running) return undefined;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - last, 200);
      last = now;
      setPlay((p) => {
        const dur = TIMELINES[p.idx].dur;
        const next = p.t + dt;
        if (!auto) return { idx: p.idx, t: Math.min(next, dur) };
        if (next >= dur + HOLD) return { idx: (p.idx + 1) % SCENARIOS.length, t: 0 };
        return { idx: p.idx, t: next };
      });
    }, 40);
    return () => clearInterval(id);
  }, [running, auto]);

  const frozen = !inView || !pageVisible || paused;

  const selectTab = (i) => {
    setAuto(false);
    if (i === idx) return;
    setPlay({ idx: i, t: reduced || paused ? TIMELINES[i].dur : 0 });
  };

  const onTabKeyDown = (e) => {
    const last = SCENARIOS.length - 1;
    let next;
    if (e.key === 'ArrowRight') next = idx === last ? 0 : idx + 1;
    else if (e.key === 'ArrowLeft') next = idx === 0 ? last : idx - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else return;
    e.preventDefault();
    selectTab(next);
    tabRefs.current[next]?.focus();
  };

  // ── Fotograma actual ──────────────────────────────────────
  const phrase = pick(sc.phrase);
  const reply = pick(sc.reply);
  const sent = t >= tl.send;
  const typedLen = sent ? 0 : clamp(Math.floor((t - tl.type) / CH), 0, phrase.length);
  const showDots = t >= tl.dots && t < tl.reply;
  const showReply = t >= tl.reply;
  const replyLen = showReply ? clamp(Math.floor((t - tl.reply) / RCH), 0, reply.length) : 0;
  const answering = sent && (showDots || (showReply && replyLen < reply.length));
  const caret = !sent && !reduced;
  const progress = clamp(t / tl.dur, 0, 1);

  const pendingCls = (on) => (on ? '' : ' pending');
  const statusText = tr('Orquestación lista · Pendiente de aprobación', 'Orchestration ready · Pending approval');
  const isAgents = sc.view === 'agents';

  // ── Segundo acto: recorrido del evento ─────────────────────
  const j = sc.journey;
  const jt = t - tl.journey;
  const jAt = (ms) => jt >= ms;
  const jProg = (a, b) => clamp((jt - a) / (b - a), 0, 1);
  const inJourney = jAt(0);
  const fmt = (x) => (lang === 'en' ? x.toFixed(1) : x.toFixed(1).replace('.', ','));
  const total = j.times[j.times.length - 1];
  const segs = JV.seg.map(([a, b]) => jProg(a, b));
  const pulse = segs.reduce((acc, v) => acc + v, 0) / segs.length;
  const movingSeg = segs.findIndex((v) => v > 0 && v < 1);
  const lit = JV.lit.map((ms) => jAt(ms));
  const complete = lit[lit.length - 1];
  // Cronómetro: interpola el tiempo real entre las marcas de cada etapa.
  let chrono = 0;
  JV.lit.forEach((ms, i) => {
    if (i < JV.lit.length - 1 && jt >= ms) chrono = j.times[i] + (j.times[i + 1] - j.times[i]) * jProg(ms, JV.lit[i + 1]);
  });
  if (complete) chrono = total;
  const core = j.stages[1];
  const coreStatus = !lit[1] ? core.idle : jAt(JV.done2) ? core.done : core.busy;
  const reactAt = JV.lit[3] + JV.react;
  let actor;
  if (j.dest === 'phone') {
    actor = (
      <div className={`wfbs-phone${lit[3] ? ' buzz' : ''}`}>
        <div className="wfbs-phone-screen">
          <div className="wfbs-phone-head">
            <span className="wfbs-chat-ico"><Icon n="channel" /></span>
            <span className="wfbs-who"><strong>WhatsApp</strong><small>{tr('Carlos R. · Técnico', 'Carlos R. · Technician')}</small></span>
          </div>
          <div className="wfbs-phone-body">
            <div className={`wfbs-phone-msg${pendingCls(jAt(reactAt))}`}>
              {tr('Hola Carlos, tu actividad ACT-4821 se reprogramó para hoy a las 15:30.', 'Hi Carlos, your activity ACT-4821 was rescheduled to today at 3:30 PM.')}
              <span className="wfbs-phone-time">06:46 ✓✓</span>
            </div>
          </div>
        </div>
      </div>
    );
  } else if (j.dest === 'team') {
    actor = (
      <div className="wfbs-team">
        <div className="wfbs-team-head">
          <span className="wfbs-chat-ico team"><Icon n="collab" /></span>
          <span className="wfbs-who"><strong>Teams</strong><small>{tr('# operaciones-campo', '# field-operations')}</small></span>
        </div>
        <div className="wfbs-team-old">
          <span className="wfbs-ini sm">DS</span>
          <div className="wfbs-team-text">
            <div className="wfbs-team-from"><strong>{tr('Despacho', 'Dispatch')}</strong><small>06:30</small></div>
            <p>{tr('Turno de la mañana iniciado.', 'Morning shift started.')}</p>
          </div>
        </div>
        <div className={`wfbs-team-msg${pendingCls(jAt(reactAt))}`}>
          <span className="wfbs-ini sm">VW</span>
          <div className="wfbs-team-text">
            <div className="wfbs-team-from"><strong>{tr('Vigía de workflows', 'Workflow watcher')}</strong><small>06:46</small></div>
            <div className="wfbs-team-alert">{tr('Falla en «Asignar técnico»', 'Failure in «Assign technician»')}</div>
            <ul>
              <li>{tr('Causa: timeout de la API (504)', 'Cause: API timeout (504)')}</li>
              <li>{tr('Ejecución #a1e418 · 3 actividades sin asignar', 'Execution #a1e418 · 3 activities unassigned')}</li>
              <li>{tr('Sugerencia: reintentar en 5 min', 'Suggestion: retry in 5 min')}</li>
            </ul>
          </div>
        </div>
      </div>
    );
  } else {
    actor = (
      <div className="wfbs-acts">
        <div className="wfbs-acts-head"><strong>{tr('Actividades de hoy', 'Today’s activities')}</strong><small>{tr('Duración', 'Duration')}</small></div>
        {ACTS.map((a, i) => {
          const from = JV.lit[3] + JV.count + i * JV.countGap;
          const p = jProg(from, from + JV.countDur);
          const done = p >= 1;
          return (
            <div key={a.id} className={`wfbs-act${done ? ' updated' : ''}`}>
              <span className="wfbs-act-info"><strong>{pick(a.type)}</strong><small>{a.id}</small></span>
              <span className="wfbs-act-dur">{done && <Icon n="check" />}{Math.round(30 + (a.dur - 30) * p)} min</span>
            </div>
          );
        })}
      </div>
    );
  }
  const journeyView = (
    <div className={`wfbs-journey${pendingCls(inJourney)}`}>
      <div className="wfbs-jtop">
        <div>
          <span className="wfbs-live-tag"><i className="wfbs-live-dot" />{tr('En vivo', 'Live')}</span>
          <div className="wfbs-jtitle">{pick(j.title)}</div>
        </div>
        <div className={`wfbs-chrono${complete ? ' done' : ''}`}>
          <span className="wfbs-chrono-val"><Icon n="clock" />{complete ? `${tr('Total', 'Total')} ` : ''}{fmt(chrono)} s</span>
          <small>{tr('Tiempo real · reproducido en cámara lenta', 'Real time · played in slow motion')}</small>
        </div>
      </div>
      <div className="wfbs-jrow">
        <div className="wfbs-jtrack">
          <span className="wfbs-jfill" style={{ transform: `scaleX(${pulse.toFixed(3)})` }} />
          <span className={`wfbs-jrun${movingSeg >= 0 ? ' moving' : ''}`} style={{ transform: `translateX(${(pulse * 100).toFixed(2)}%)` }}><i /></span>
        </div>
        {j.stages.map((st, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <div className="wfbs-jconn">
                <span className="wfbs-jfill" style={{ transform: `scaleY(${segs[i - 1].toFixed(3)})` }} />
                <span className={`wfbs-jrun${movingSeg === i - 1 ? ' moving' : ''}`} style={{ transform: `translateY(${(segs[i - 1] * 100).toFixed(1)}%)` }}><i /></span>
              </div>
            )}
            <div className={`wfbs-jstage${lit[i] ? ' lit' : ''}${st.fail ? ' fail' : ''}${i === 1 ? ' core' : ''}`}>
              <span className="wfbs-jnode">
                {i === 1
                  ? <svg className="wfbs-logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l11 6.4v12.8L16 28.6 5 22.2V9.4z" className="wfbs-logo-hex" /><path d="M16 10l5.5 3.2v6.4L16 22.8l-5.5-3.2v-6.4z" className="wfbs-logo-in" /></svg>
                  : <Icon n={st.icon} />}
              </span>
              <div className="wfbs-jbody">
                <div className="wfbs-jlabel">{pick(st.label)}<span className="wfbs-jtime">+{fmt(j.times[i])} s</span></div>
                {st.title && <div className="wfbs-jname">{pick(st.title)}</div>}
                {i === 1 ? <div className="wfbs-jsub">{pick(coreStatus)}</div> : st.sub && <div className="wfbs-jsub">{pick(st.sub)}</div>}
                {i === j.stages.length - 1 && <div className="wfbs-jactor">{actor}</div>}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
      <p className={`wfbs-jcaption${pendingCls(jAt(JV.caption))}`}>{pick(j.caption)} <em>{fmt(total)} s</em></p>
    </div>
  );
  const appCls = `${inJourney ? ' out' : ''}${ready && !reduced && t < 300 ? ' enter' : ''}`;

  const assistant = (
    <div className="wfbs-asst-col">
      <div className="wfbs-asst">
        <div className="wfbs-asst-head">
          <span className="wfbs-asst-ico"><Icon n="sparkles" /></span>
          <div className="wfbs-asst-titles">
            <div className="wfbs-asst-title">{isAgents ? tr('Asistente de Automatización', 'Automation Assistant') : tr('Asistente de workflows', 'Workflow assistant')}</div>
            {isAgents && <div className="wfbs-asst-sub">{tr('Describe lo que quieres automatizar', 'Describe what you want to automate')}</div>}
          </div>
          <span className="wfbs-asst-tools"><Icon n="trash" /><Icon n="x" /></span>
        </div>
        <div className="wfbs-chat">
          <div className={`wfbs-turn me${pendingCls(sent)}`}>
            <span className="wfbs-meta">{tr('Tú', 'You')} · 06:45</span>
            <div className="wfbs-msg user">{phrase}</div>
          </div>
          <div className={`wfbs-turn${pendingCls(t >= tl.dots)}`}>
            <span className="wfbs-meta">{tr('Asistente', 'Assistant')} · 06:45</span>
            <div className="wfbs-msg bot">
              {showDots
                ? <span className="wfbs-dots"><i /><i /><i /></span>
                : <>{reply.slice(0, replyLen)}<span className="wfbs-ghost">{reply.slice(replyLen)}</span></>}
            </div>
          </div>
        </div>
        <div className="wfbs-input-row">
          <div className="wfbs-input">
            {typedLen === 0 && <span className="wfbs-ph">{isAgents ? tr('Describe tu automatización… (Enter para enviar)', 'Describe your automation… (Enter to send)') : tr('Pregunta algo sobre este workflow…', 'Ask something about this workflow…')}</span>}
            {phrase.slice(0, typedLen)}
            {caret && <span className="wfbs-caret" />}
            <span className="wfbs-ghost">{phrase.slice(typedLen)}</span>
          </div>
          <span className="wfbs-send"><Icon n={answering ? 'stop' : 'send'} /></span>
        </div>
      </div>
    </div>
  );

  let view;
  let result;
  if (isAgents) {
    const ag = sc.agent;
    const cardOn = t >= tl.card;
    const agentActive = t >= tl.active;
    const avatarOn = t >= tl.avatar;
    const popIdx = reduced
      ? sc.events.length - 1
      : tl.events.findIndex((start) => t >= start && t < start + POP_SHOW);
    const agentCard = (a, extra) => {
      const on = extra ? agentActive : a.on;
      return (
        <div className={`wfbs-card${extra?.cls || ''}`}>
          <div className="wfbs-card-body">
            <div className="wfbs-card-top">
              <span className="wfbs-ini">{a.ini}</span>
              <div className="wfbs-card-text">
                <div className="wfbs-card-name">{pick(a.name)}</div>
                <p className="wfbs-card-desc">{pick(a.desc)}</p>
              </div>
            </div>
            <div className="wfbs-card-meta">
              <span className="wfbs-icons">{a.icons.map((n) => <Icon key={n} n={n} />)}</span>
              <span className={`wfbs-state${on ? ' on' : ''}`}>{on ? tr('Activo', 'Active') : tr('Inactivo', 'Inactive')}</span>
            </div>
          </div>
          <div className="wfbs-card-actions"><Icon n="eyeoff" /><Icon n="activity" /><Icon n="edit" /><Icon n="trash" /></div>
        </div>
      );
    };
    view = (
      <div className={`wfbs-app${appCls}`} key={idx}>
        <aside className="wfbs-side">
          <div className="wfbs-brand">
            <svg className="wfbs-logo" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="7" className="wfbs-logo-bg" />
              <path d="M16 5l8 4.6v9.2L16 23.4l-8-4.6V9.6z" className="wfbs-logo-hex" />
              <path d="M16 10l3.6 2.1v4.2L16 18.4l-3.6-2.1v-4.2z" className="wfbs-logo-in" />
              <text x="16" y="29" textAnchor="middle" className="wfbs-logo-txt">CS</text>
            </svg>
            <span className="wfbs-brand-text"><strong>Connexa Services</strong><small>WORKFLOW</small></span>
            <span className="wfbs-brand-chev"><Icon n="chevL" /></span>
          </div>
          <ul className="wfbs-nav">
            <li><Icon n="overview" /><span>{tr('Panel', 'Overview')}</span></li>
          </ul>
          {[[L('Operación', 'Operations'), NAV_OPS], [L('Automatización', 'Automation'), NAV_AUTO]].map(([label, items], gi) => (
            <div key={gi}>
              <div className="wfbs-nav-label">{pick(label)}</div>
              <ul className="wfbs-nav">
                {items.map(([ic, text, active]) => (
                  <li key={ic} className={active ? 'active' : undefined}><Icon n={ic} /><span>{pick(text)}</span></li>
                ))}
              </ul>
            </div>
          ))}
          <ul className="wfbs-nav wfbs-nav-foot">
            <li><Icon n="user" /><span>{tr('Administrar', 'Manage')}</span></li>
            <li><Icon n="settings" /><span>{tr('Configuración', 'Settings')}</span></li>
          </ul>
        </aside>
        <div className="wfbs-right">
          <div className="wfbs-mhead">
            <div className="wfbs-mhead-text">
              <div className="wfbs-mtitle">{tr('Agentes', 'Agents')}</div>
              <div className="wfbs-msub">{tr('Crea y supervisa agentes que trabajan por su cuenta.', 'Create and supervise agents that work on their own.')}</div>
            </div>
            <div className="wfbs-mactions">
              <div className="wfbs-avs">
                <span className="wfbs-av-slot"><span className="wfbs-av">CR<i className="wfbs-av-dot" /></span></span>
                <span className="wfbs-av-slot"><span className="wfbs-av">AE<i className="wfbs-av-dot" /></span></span>
                <span className={`wfbs-av-slot${pendingCls(avatarOn)}`}>
                  <span className="wfbs-av">{ag.ini}<i className="wfbs-av-dot" /></span>
                  {sc.events.map((ev, i) => (
                    <span key={i} className={`wfbs-pop${ev.fail ? ' fail' : ''}${i === popIdx ? ' show' : ''}`}>
                      <i className="wfbs-pop-dot" />
                      <span className="wfbs-pop-text">
                        <strong>{pick(ev.text)}</strong>
                        <small>{pick(ag.name)} · {tr('ahora', 'now')}</small>
                      </span>
                    </span>
                  ))}
                </span>
              </div>
              <span className="wfbs-search"><Icon n="search" />{tr('Buscar…', 'Search…')}</span>
              <span className="wfbs-btn navy"><Icon n="sparkles" />{tr('Asistente', 'Assistant')}</span>
              <span className="wfbs-hicons"><Icon n="moon" /><Icon n="bell" /></span>
            </div>
          </div>
          <div className="wfbs-abody">
            <div className="wfbs-content">
              <div className="wfbs-toolbar">
                <span className="wfbs-btn ghost"><Icon n="filter" />{tr('Filtrar', 'Filter')}</span>
                <span className="wfbs-toggle"><span className="on"><Icon n="overview" /></span><span><Icon n="list" /></span></span>
              </div>
              <div className="wfbs-pinned">{tr('Fijados en la barra: 2 de 3', 'Pinned to the bar: 2 of 3')}</div>
              <div className="wfbs-grid">
                {agentCard(ag, { cls: ` new${pendingCls(cardOn)}` })}
                {BASE_AGENTS.map((a) => <Fragment key={a.ini}>{agentCard(a)}</Fragment>)}
              </div>
            </div>
            {assistant}
          </div>
        </div>
      </div>
    );
    result = `${tr('Agente', 'Agent')} «${pick(ag.name)}» · ${tr('Activo', 'Active')}. ${sc.events.map((ev) => pick(ev.text)).join('. ')}.`;
  } else {
    const shown = t >= tl.nodes ? Math.min(EDITOR_NODES.length, Math.floor((t - tl.nodes) / NODE_GAP) + 1) : 0;
    view = (
      <div className={`wfbs-app editor${appCls}`} key={idx}>
        <div className="wfbs-etop">
          <span className="wfbs-back"><Icon n="chevL" />{tr('Volver', 'Back')}</span>
          <span className="wfbs-etitle">{tr('Ajustar duración por tipo de actividad', 'Adjust duration by activity type')}</span>
          <span className="wfbs-chip"><Icon n="check" />{tr('Vigente · v1', 'Live · v1')}</span>
          <span className="wfbs-ecount">6n · 7e</span>
          <span className="wfbs-etop-actions">
            <span className="wfbs-btn navy"><Icon n="sparkles" />{tr('Asistente', 'Assistant')}</span>
            <span className="wfbs-btn ghost"><Icon n="history" />{tr('Versiones', 'Versions')}</span>
            <span className="wfbs-btn green"><Icon n="save" />{tr('Guardar', 'Save')}</span>
            <span className="wfbs-hicons"><Icon n="more" /></span>
          </span>
        </div>
        <div className="wfbs-ebody">
          <aside className="wfbs-pal">
            <div className="wfbs-pal-head">
              <div><strong>{tr('Nodos', 'Nodes')}</strong><small>{tr('arrastra al lienzo', 'drag onto the canvas')}</small></div>
              <Icon n="chevL" />
            </div>
            {[[L('Lógica', 'Logic'), PAL_LOGIC, 'logic'], [L('Acciones', 'Actions'), PAL_ACTIONS, 'ofs']].map(([label, items, kind], gi) => (
              <div key={gi}>
                <div className="wfbs-pal-label">{pick(label)}</div>
                <ul>
                  {items.map(([ic, text]) => (
                    <li key={ic}><span className="wfbs-pal-ico" data-kind={kind}><Icon n={ic} /></span>{pick(text)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </aside>
          <div className="wfbs-ecanvas">
            <div className="wfbs-board-area" ref={setBoardArea}>
              <div className="wfbs-board" style={{ '--wfbs-scale': boardScale }}>
                {EDITOR_NODES.map((nd, i) => (
                  <div key={i} className={`wfbs-enode${nd.anchorTop ? ' top' : ''}`} style={nd.box}>
                  <div className={`wfbs-ncard${pendingCls(i < shown)}`} data-kind={nd.kind}>
                    <div className="wfbs-nkind"><span className="wfbs-nkind-ico"><Icon n={nd.icon} /></span><span>{pick(nd.label)}</span></div>
                    <div className="wfbs-ntitle">{pick(nd.title)}</div>
                    {nd.meta && <div className="wfbs-nmeta">{pick(nd.meta)}</div>}
                    {nd.outs && (
                      <div className="wfbs-nouts">
                        {nd.outs.map(([o, accent], oi) => <span key={oi} className={accent ? undefined : 'default'}>{pick(o)}</span>)}
                      </div>
                    )}
                  </div>
                  </div>
                ))}
                <svg className="wfbs-wires" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} aria-hidden="true">
                  {WIRES.map((w, i) => (
                    <g key={i} className={shown > w.at ? undefined : 'pending'}>
                      <path d={w.d} pathLength="1" />
                      <polygon points={`${w.end[0] - 7},${w.end[1] - 4} ${w.end[0]},${w.end[1]} ${w.end[0] - 7},${w.end[1] + 4}`} />
                    </g>
                  ))}
                  {PORTS.map(([x, y, at], i) => <circle key={i} cx={x} cy={y} r="3.5" className={shown > at ? undefined : 'pending'} />)}
                </svg>
              </div>
              <span className="wfbs-cv-tools"><span><Icon n="overview" /></span><span><Icon n="exec" /></span></span>
              <span className="wfbs-zoom"><Icon n="plus" /><Icon n="minus" /><Icon n="fit" /><Icon n="lock" /></span>
              <span className={`wfbs-pill${pendingCls(t >= tl.pill)}`}>
                <span className="wfbs-pill-ico"><Icon n="check" /></span>
                <span>{statusText}</span>
              </span>
            </div>
            {assistant}
          </div>
        </div>
      </div>
    );
    result = `${EDITOR_NODES.map((nd) => `${pick(nd.label)}: ${pick(nd.title)}`).join('; ')}. ${statusText}.`;
  }

  return (
    <section id="wfbuilder-showcase" className={`wfbs${frozen ? ' is-frozen' : ''}`} aria-labelledby="wfbs-title">
      <div className="container">
        <div className="wfbs-header">
          <span className="section-label wfbs-label">{tr('Producto propio', 'Our own product')}</span>
          <h2 id="wfbs-title" className="section-title wfbs-title">WFBuilder</h2>
          <p className="wfbs-lead">
            {tr('Describe en lenguaje natural lo que necesitas.', 'Describe what you need in plain language.')}{' '}
            <em>{tr('WFBuilder lo automatiza.', 'WFBuilder automates it.')}</em>
          </p>
          <p className="section-subtitle wfbs-sub">{tr('La plataforma que orquesta tu operación de campo: automatiza procesos con workflows y agentes de IA, integra tu field service con el resto de tus sistemas, calcula consumos e indicadores y reacciona a cada evento en tiempo real. Con aprobación y auditoría en cada cambio.', 'The platform that orchestrates your field operation: it automates processes with workflows and AI agents, integrates your field service with the rest of your systems, calculates consumption and KPIs, and reacts to every event in real time. With approval and audit on every change.')}</p>
        </div>
      </div>

      <div className="wfbs-stage" ref={stageRef}>
        <div role="tabpanel" id="wfbs-panel" aria-labelledby={`wfbs-tab-${idx}`} tabIndex={0} className="wfbs-panel">
          <div className="wfbs-window" aria-hidden="true">{view}{journeyView}</div>
          <div className="wfbs-sr-only">
            <p>{tr('Instrucción', 'Instruction')}: “{phrase}”</p>
            <p>{tr('Asistente', 'Assistant')}: {reply}</p>
            <p>{tr('Resultado', 'Result')}: {result}</p>
            <p>
              {tr('Recorrido en vivo', 'Live journey')}:{' '}
              {j.stages.map((st, i) => `${pick(st.label)} (+${fmt(j.times[i])} s): ${i === j.stages.length - 1 ? pick(j.result) : `${pick(st.title)}${i === 1 ? ` — ${pick(core.done)}` : ''}`}`).join('; ')}.{' '}
              {tr('Tiempo total', 'Total time')}: {fmt(total)} s.
            </p>
          </div>
        </div>

        <div className="wfbs-selector">
          <div role="tablist" aria-label={tr('Escenarios', 'Scenarios')} className="wfbs-tablist" onKeyDown={onTabKeyDown}>
            {SCENARIOS.map((s, i) => (
              <button
                key={i}
                ref={(el) => { tabRefs.current[i] = el; }}
                type="button"
                role="tab"
                id={`wfbs-tab-${i}`}
                aria-selected={i === idx}
                aria-controls="wfbs-panel"
                tabIndex={i === idx ? 0 : -1}
                className="wfbs-seg"
                onClick={() => selectTab(i)}
              >
                <span className="wfbs-seg-bar" aria-hidden="true">
                  {i === idx && !reduced && <span className="wfbs-seg-fill" style={{ transform: `scaleX(${progress})` }} />}
                </span>
                <span className="wfbs-seg-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="wfbs-seg-title">{pick(s.tab)}</span>
                <span className="wfbs-seg-desc">{pick(s.desc)}</span>
              </button>
            ))}
          </div>
          {!reduced && (
            <button
              type="button"
              className="wfbs-pause"
              aria-pressed={paused}
              aria-label={paused ? tr('Reanudar animación', 'Resume animation') : tr('Pausar animación', 'Pause animation')}
              onClick={() => setPaused((p) => !p)}
            >
              {paused
                ? <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="7 4 20 12 7 20" /></svg>
                : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>}
            </button>
          )}
        </div>
      </div>

      <div className="container">
        <div className="wfbs-ctas">
          <Link href="/productos/workflow-builder" className="btn-primary wfbs-cta">
            {tr('Conocer WFBuilder', 'Explore WFBuilder')}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
          </Link>
          <Link href="/servicios#contacto" className="btn-ghost wfbs-cta">{tr('Agendar demo', 'Book a demo')}</Link>
        </div>
      </div>
    </section>
  );
}

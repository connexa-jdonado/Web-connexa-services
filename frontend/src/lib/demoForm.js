import { useState } from 'react';

// Envío de los formularios de demo de /productos/workflow-builder y /productos/fsmtool.
// Usa el mismo endpoint, payload y estados que el formulario de contacto de Servicios.jsx:
//   POST VITE_API_URL + /api/contacto  ·  JSON { nombre, email, empresa, servicio, mensaje }
//   estados: enviando → éxito (solo si el backend responde bien) | error (sin perder los datos).
// El destino del correo lo define el backend (CONTACT_TO), igual que en Servicios.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Mismo criterio que backend/src/middleware/validateContacto.js
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (v) => String(v ?? '').trim();

// Orden en que se enfoca el primer campo con error.
const FIELD_ORDER = ['nombre', 'apellido', 'email'];

// Atributos de un campo con error: aria-invalid más un borde rojo visible
// (mismo rojo que usa Servicios.jsx para su mensaje de error).
export const invalidProps = (fieldErrors, name) => (
  fieldErrors[name] ? { 'aria-invalid': true, style: { borderColor: '#b91c1c' } } : {}
);

// Mapea los campos del formulario de demo al payload del backend. Los formularios tienen
// nombre y apellido por separado y una pregunta de contexto: el nombre completo viaja en
// `nombre` y la pregunta y el caso de uso van dentro de `mensaje`, para no perder ningún dato.
// Las opciones del select llevan su `value` en español, así que la opción elegida viaja siempre
// en español sin importar el idioma de la pantalla (el texto visible sí se traduce).
export function buildDemoPayload(data, { servicio, interesLabel, casoLabel }) {
  const interes = text(data.get('interes'));
  const caso = text(data.get('caso'));
  return {
    nombre: [text(data.get('nombre')), text(data.get('apellido'))].filter(Boolean).join(' '),
    email: text(data.get('email')),
    empresa: text(data.get('empresa')),
    servicio,
    mensaje: [interes && `${interesLabel}: ${interes}`, caso && `${casoLabel}: ${caso}`].filter(Boolean).join('\n'),
  };
}

// Reglas del backend aplicadas antes de enviar, para marcar el campo exacto.
export function validateDemoPayload(payload) {
  const bad = {};
  if (payload.nombre.length < 2) { bad.nombre = true; bad.apellido = true; }
  if (!EMAIL_RE.test(payload.email)) bad.email = true;
  return bad;
}

// Devuelve { ok: true } solo si el backend responde bien; si no, { ok: false, fields }
// con los campos que el backend rechazó (400) cuando los informa.
export async function sendDemoContact(payload) {
  try {
    const res = await fetch(`${API_URL}/api/contacto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { ok: true };
    const fields = {};
    if (res.status === 400) {
      const body = await res.json().catch(() => null);
      const detalles = Array.isArray(body?.detalles) ? body.detalles : [];
      if (detalles.some((d) => /nombre/i.test(d))) { fields.nombre = true; fields.apellido = true; }
      if (detalles.some((d) => /email/i.test(d))) fields.email = true;
    }
    return { ok: false, fields };
  } catch {
    return { ok: false, fields: {} };
  }
}

// Estado y envío de un formulario de demo. Los campos son no controlados y el formulario
// sigue montado mientras no haya éxito, así que ante un error los datos cargados se conservan.
//   error: '' | 'fields' (hay campos para corregir) | 'send' (no se pudo enviar)
export function useDemoForm(options) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget; // se captura antes del await: después deja de estar disponible
    const fail = (kind, fields) => {
      setError(kind);
      setFieldErrors(fields);
      const first = FIELD_ORDER.find((name) => fields[name]);
      if (first) form.elements.namedItem(first)?.focus();
    };
    setError('');
    setFieldErrors({});
    const payload = buildDemoPayload(new FormData(form), options);
    const invalid = validateDemoPayload(payload);
    if (Object.keys(invalid).length) { fail('fields', invalid); return; }
    setSending(true);
    const result = await sendDemoContact(payload);
    setSending(false);
    if (result.ok) { setSent(true); return; }
    fail(Object.keys(result.fields).length ? 'fields' : 'send', result.fields);
  };

  return { sent, sending, error, fieldErrors, handleSubmit };
}

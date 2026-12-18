import { enviarEventoMeta } from './_meta-capi.js';
import { revisarEnvio } from './_antispam.js';
import { randomBytes } from 'node:crypto';
import { enviarAN8n } from './_informe-n8n.js';

// Descarga del "Panorama de las asistencias en LATAM 2026" (edición abierta) a cambio del correo corporativo.
// La página es /informe-asistencias-latam. Ya no hay PDF: se entrega solo el informe digital.
const RESEND_API_URL = 'https://api.resend.com/emails';
// Informe digital (oculto): se entrega con un código personal que mide qué lee y en qué hace clic (n8n F30 → Supabase y Kommo).
const DIGITAL = '/informes/panorama-2026';
const TITULO = 'Panorama de asistencias LATAM 2026';

// Dominios de correo personal: el informe se entrega solo con correo de empresa.
const PERSONALES = new Set([
  'gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.es', 'hotmail.co', 'outlook.com', 'outlook.es', 'live.com', 'live.com.mx',
  'msn.com', 'yahoo.com', 'yahoo.es', 'yahoo.com.mx', 'yahoo.com.co', 'ymail.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com',
  'protonmail.com', 'proton.me', 'gmx.com', 'gmx.es', 'mail.com', 'zoho.com', 'yandex.com', 'tutanota.com', 'hey.com',
]);

// Correos y datos de relleno: dominios de prueba o desechables, y nombres o empresas como "Test" o "Anonimo".
const FALSOS = new Set([
  'mailinator.com', 'yopmail.com', 'guerrillamail.com', 'sharklasers.com', '10minutemail.com', 'tempmail.com', 'temp-mail.org',
  'trashmail.com', 'getnada.com', 'dispostable.com', 'maildrop.cc', 'fakeinbox.com', 'throwawaymail.com', 'emailondeck.com',
  'mohmal.com', 'tempail.com', 'mintemail.com', 'spamgourmet.com', 'moakt.com', 'tmpmail.org',
]);
const DOMINIO_RELLENO = /^(test|testing|example|ejemplo|prueba|pruebas|demo|correo|email|mail|empresa|dominio|domain|abc|asd|asdf|aaa|xxx|none|no)\.[a-z.]+$/;
const TEXTO_RELLENO = /^(test|testing|tester|prueba|pruebas|anonimo|anonima|anonymous|anon|demo|asd|asdf|qwerty|abc|xxx|aaa|n\/?a|ninguno|ninguna|nadie|none|no|x+|\.+|-+)\d*$/;
const sinTildes = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

// Devuelve el campo con dato de relleno ('email', 'nombre' o 'empresa'), o '' si todo se ve real.
export function campoDeRelleno({ email, nombre, empresa }) {
  const dom = (String(email || '').trim().toLowerCase().split('@')[1] || '');
  if (FALSOS.has(dom) || DOMINIO_RELLENO.test(dom)) return 'email';
  if (TEXTO_RELLENO.test(sinTildes(nombre))) return 'nombre';
  if (TEXTO_RELLENO.test(sinTildes(empresa))) return 'empresa';
  return '';
}

export function esDeRelleno(datos) { return !!campoDeRelleno(datos); }

export function esCorporativo(email) {
  const m = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/.exec(String(email || '').trim().toLowerCase());
  return !!m && !PERSONALES.has(m[1]);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const clean = (v, max = 200) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const data = req.body || {};
  const nombre = clean(data.nombre);
  const email = clean(data.email);
  const empresa = clean(data.empresa);
  const tipo = clean(data.tipo, 80);
  const novedades = data.novedades === true;
  if (!nombre || !email || !empresa || !tipo || data.acepto !== true) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Correo no válido' });
  if (!esCorporativo(email)) return res.status(400).json({ error: 'corporativo' });
  const relleno = campoDeRelleno({ email, nombre, empresa });
  if (relleno) return res.status(400).json({ error: 'relleno', campo: relleno });

  // Bots: se les responde como si todo hubiera ido bien, sin avisar ni reportar a Meta.
  const revision = revisarEnvio(req, { ...data, necesidad: tipo });
  if (revision.nivel === 'bloqueado') {
    console.warn('Descarga de informe bloqueada:', revision.motivos.join('; '));
    return res.status(200).json({ ok: true, digital: DIGITAL });
  }

  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
    .map((k) => [k, clean(data[k], 100)]).filter(([, v]) => v);
  const filas = [['Informe', TITULO], ['Nombre', nombre], ['Correo', email], ['Empresa', empresa], ['Tipo de empresa', tipo],
    ['Aceptó términos y política de datos', 'Sí'], ['Quiere recibir información de asistencias', novedades ? 'Sí' : 'No'], ...utm];
  const sospechoso = revision.nivel === 'sospechoso';

  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error('RESEND_API_KEY no configurada');
    const r = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || 'WIP Web <onboarding@resend.dev>',
        to: process.env.CONTACT_TO_EMAIL || 'comercial@wiptool.com',
        reply_to: email,
        subject: `${sospechoso ? '[Posible spam] ' : ''}Descarga del informe LATAM: ${nombre} (${empresa})`,
        html: `<h2>Nueva descarga del ${escapeHtml(TITULO)}</h2>\n${filas.map(([k, v]) => `<p><b>${escapeHtml(k)}:</b> ${escapeHtml(v)}</p>`).join('\n')}`,
      }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
  } catch (err) {
    // La descarga no depende del correo: si falla, el lead queda en los logs de Vercel.
    console.error('Correo de informe no enviado:', err.message, JSON.stringify(Object.fromEntries(filas)));
  }

  if (!sospechoso) {
    await enviarEventoMeta(req, { evento: 'Lead', eventId: data.event_id, email, nombre, url: data.page, datos: { content_name: 'informe', content_category: 'panorama-asistencias-latam-2026' } });
  }
  // Código del lector: el registro crea la oportunidad en Kommo (Seguimiento, tarea a 48 h) y la lectura se suma después.
  const c = 'f' + randomBytes(8).toString('hex');
  if (!sospechoso) await enviarAN8n({ c, evento: 'registro', informe: 'panorama-2026', correo: email, nombre, empresa, tipo, novedades,
    utm: utm.length ? Object.fromEntries(utm) : null });
  return res.status(200).json({ ok: true, digital: DIGITAL + '?c=' + c + '&utm_source=' + encodeURIComponent(Object.fromEntries(utm).utm_source || 'sitio') });
}

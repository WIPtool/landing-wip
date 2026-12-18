import { enviarEventoMeta } from './_meta-capi.js';
import { revisarEnvio } from './_antispam.js';
import { randomBytes } from 'node:crypto';
import { enviarAN8n } from './_informe-n8n.js';

// Descarga del "Panorama de las asistencias en LATAM 2026" (edición abierta) a cambio del correo corporativo.
// La página es /informe-asistencias-latam. Ya no hay PDF: se entrega solo el informe digital.
// El enlace NO se muestra en la página: se envía al correo que dejó el lector, así un correo inventado no recibe nada.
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

export function esDeRelleno({ email, nombre, empresa }) {
  const dom = (String(email || '').trim().toLowerCase().split('@')[1] || '');
  return FALSOS.has(dom) || DOMINIO_RELLENO.test(dom) || TEXTO_RELLENO.test(sinTildes(nombre)) || TEXTO_RELLENO.test(sinTildes(empresa));
}

export function esCorporativo(email) {
  const m = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/.exec(String(email || '').trim().toLowerCase());
  return !!m && !PERSONALES.has(m[1]);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const SITIO = 'https://www.wiptool.com';
const NOMBRE_INFORME = 'Panorama de las asistencias en LATAM 2026-2027';

// Correo que recibe el lector con su enlace personal.
function correoDelInforme(nombre, enlace) {
  const primer = escapeHtml(String(nombre).split(/\s+/)[0] || '');
  const url = escapeHtml(enlace);
  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:0;background:#F6F7F8">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F7F8"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;border:1px solid #E3E6EC">
<tr><td style="padding:28px 32px 0"><img src="${SITIO}/img/informes/wip-logo.png" alt="Wip" height="28" style="display:block;border:0;height:28px"></td></tr>
<tr><td style="padding:22px 32px 6px;font-family:Arial,Helvetica,sans-serif;color:#161D31">
<p style="margin:0 0 14px;font-size:16px;line-height:1.55">Hola ${primer},</p>
<p style="margin:0 0 14px;font-size:16px;line-height:1.55">Aquí tienes tu acceso al informe <b>${NOMBRE_INFORME}</b>. Es una versión digital, se lee bien desde el computador o el celular.</p>
</td></tr>
<tr><td style="padding:8px 32px 8px"><a href="${url}" style="display:inline-block;background:#161D31;color:#DBFF57;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;text-decoration:none;padding:14px 26px;border-radius:999px">Abrir el informe</a></td></tr>
<tr><td style="padding:14px 32px 28px;font-family:Arial,Helvetica,sans-serif;color:#5F6675">
<p style="margin:0 0 14px;font-size:14px;line-height:1.55">El enlace es personal. Guárdalo para volver al informe cuando quieras.</p>
<p style="margin:0;font-size:14px;line-height:1.55">Si quieres ver estas mismas cifras con los datos de tu operación, responde este correo y lo revisamos contigo.</p>
<p style="margin:18px 0 0;font-size:14px;line-height:1.55;color:#161D31">Equipo Wip<br><a href="${SITIO}" style="color:#161D31">www.wiptool.com</a></p>
</td></tr></table>
<p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8E95A2">Recibes este correo porque pediste el informe en wiptool.com.</p>
</td></tr></table></body></html>`;
  const text = `Hola ${String(nombre).split(/\s+/)[0] || ''},\n\nAquí tienes tu acceso al informe ${NOMBRE_INFORME}:\n${enlace}\n\nEl enlace es personal. Guárdalo para volver al informe cuando quieras.\n\nSi quieres ver estas mismas cifras con los datos de tu operación, responde este correo y lo revisamos contigo.\n\nEquipo Wip\nwww.wiptool.com`;
  return { html, text };
}

// Remitente del correo al lector: mismo buzón de los avisos, con el nombre de Wip.
function remitenteLector() {
  if (process.env.INFORME_FROM_EMAIL) return process.env.INFORME_FROM_EMAIL;
  const m = /<([^>]+)>/.exec(process.env.CONTACT_FROM_EMAIL || '');
  return m ? `Wip <${m[1]}>` : (process.env.CONTACT_FROM_EMAIL || 'Wip <onboarding@resend.dev>');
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
  if (esDeRelleno({ email, nombre, empresa })) return res.status(400).json({ error: 'corporativo' });

  // Bots: se les responde como si todo hubiera ido bien, sin avisar ni reportar a Meta.
  const revision = revisarEnvio(req, { ...data, necesidad: tipo });
  if (revision.nivel === 'bloqueado') {
    console.warn('Descarga de informe bloqueada:', revision.motivos.join('; '));
    return res.status(200).json({ ok: true, enviado: true });
  }

  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
    .map((k) => [k, clean(data[k], 100)]).filter(([, v]) => v);
  const filas = [['Informe', TITULO], ['Nombre', nombre], ['Correo', email], ['Empresa', empresa], ['Tipo de empresa', tipo],
    ['Aceptó términos y política de datos', 'Sí'], ['Quiere recibir información de asistencias', novedades ? 'Sí' : 'No'], ...utm];
  const sospechoso = revision.nivel === 'sospechoso';
  const c = 'f' + randomBytes(8).toString('hex');
  const fuente = Object.fromEntries(utm).utm_source || 'sitio';
  const enlace = SITIO + DIGITAL + '?c=' + c + '&utm_source=' + encodeURIComponent(fuente) + '&utm_medium=correo-acceso';

  // Entrega: el enlace solo llega al correo. Si no se puede enviar, se avisa al lector y no se registra el lead.
  let enviado = false;
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) throw new Error('RESEND_API_KEY no configurada');
    const cuerpo = correoDelInforme(nombre, enlace);
    const r = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: remitenteLector(), to: email, reply_to: process.env.CONTACT_TO_EMAIL || 'comercial@wiptool.com',
        subject: `Tu acceso al informe ${NOMBRE_INFORME}`, html: cuerpo.html, text: cuerpo.text,
      }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
    enviado = true;
  } catch (err) {
    console.error('Informe no enviado al lector:', err.message, JSON.stringify(Object.fromEntries(filas)));
  }
  filas.push(['Enlace enviado a su correo', enviado ? 'Sí' : 'NO, falló el envío: escríbele y compártele el informe']);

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

  if (enviado && !sospechoso) {
    await enviarEventoMeta(req, { evento: 'Lead', eventId: data.event_id, email, nombre, url: data.page, datos: { content_name: 'informe', content_category: 'panorama-asistencias-latam-2026' } });
  }
  // Código del lector: el registro crea la oportunidad en Kommo (Seguimiento, tarea a 48 h) y la lectura se suma después.
  if (!enviado) return res.status(502).json({ error: 'envio' });
  if (!sospechoso) await enviarAN8n({ c, evento: 'registro', informe: 'panorama-2026', correo: email, nombre, empresa, tipo, novedades,
    utm: utm.length ? Object.fromEntries(utm) : null });
  return res.status(200).json({ ok: true, enviado: true });
}

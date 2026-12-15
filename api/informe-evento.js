import { CODIGO, enviarAN8n } from './_informe-n8n.js';

// Eventos del informe digital (/informes/panorama-2026): abrir y resumen (al salir: capítulos, clics, segundos).
// Llegan por navigator.sendBeacon; se pasan a n8n F30, que los guarda en Supabase (informe_lector) y avisa en Kommo.
const lista = (v, max) => (Array.isArray(v) ? v.slice(0, max).map((x) => String(x).replace(/[^a-z0-9-]/gi, '').slice(0, 40)).filter(Boolean) : []);

const num = (x, max) => Math.max(0, Math.min(max, Math.round(Number(x) || 0)));
const tiempos = (t) => {
  const r = {};
  if (t && typeof t === 'object') Object.keys(t).slice(0, 20).forEach((k) => { const c = k.replace(/[^a-z0-9-]/gi, '').slice(0, 30); if (c) r[c] = num(t[k], 3600); });
  return r;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  let d = req.body || {};
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = {}; } }
  const c = String(d.c || '');
  if (!CODIGO.test(c) || !['abrir', 'resumen'].includes(d.evento)) return res.status(204).end();
  await enviarAN8n({
    c, evento: d.evento, informe: d.informe === 'panorama-2026-clientes' ? 'panorama-2026-clientes' : 'panorama-2026',
    capitulos: lista(d.capitulos, 20), clics: lista(d.clics, 40), graficas: lista(d.graficas, 10),
    calculadora: d.calculadora === true, segundos: Math.max(0, Math.min(3600, Math.round(Number(d.segundos) || 0))),
    // Quién y cómo: id del navegador (varios por código = se reenvió), equipo, de dónde llegó, hasta dónde bajó,
    // cuánto vio del video y segundos por capítulo.
    v: String(d.v || '').replace(/[^a-z0-9]/gi, '').slice(0, 24),
    dispositivo: ['movil', 'tablet', 'escritorio'].includes(d.dispositivo) ? d.dispositivo : '',
    fuente: String(d.fuente || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 30),
    referido: String(d.referido || '').replace(/[^a-z0-9.-]/gi, '').slice(0, 60),
    profundidad: num(d.profundidad, 100), video: num(d.video, 100), tiempos: tiempos(d.tiempos),
  });
  return res.status(204).end();
}

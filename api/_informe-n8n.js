// Envía los eventos del informe digital a n8n F30 (Lectores del informe → Supabase y Kommo).
// La ruta debe coincidir con RUTA_INFORME de tablero-wip/n8n/armar-f30.cjs.
const N8N_INFORME_URL = process.env.N8N_INFORME_URL || 'https://n8n.wiptool.com/webhook/informe-lector-7c3a9e51d2b84f60';

export const CODIGO = /^[bf][A-Za-z0-9]{6,40}$/;

export async function enviarAN8n(datos) {
  try {
    const r = await fetch(N8N_INFORME_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos), signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error(`n8n ${r.status}`);
    return true;
  } catch (err) {
    console.error('Evento del informe no enviado a n8n:', err.message, datos.evento, datos.c);
    return false;
  }
}

import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
import { dirname, resolve, join } from 'path';
import { existsSync, readdirSync, statSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Paginas generadas por scripts/blog/build.mjs: blog/**/index.html y ebook/**/index.html.
function generatedPages() {
  const out = {};
  const walk = (dir) => {
    const abs = resolve(__dirname, dir);
    if (!existsSync(abs)) return;
    if (existsSync(join(abs, 'index.html'))) out[dir.replace(/[/]/g, '_')] = join(abs, 'index.html');
    for (const d of readdirSync(abs)) if (statSync(join(abs, d)).isDirectory()) walk(dir + '/' + d);
  };
  walk('blog');
  walk('ebook');
  walk('contacto');
  // Paginas de solucion: /software-...
  for (const d of readdirSync(__dirname)) if (d.startsWith('software-') && statSync(resolve(__dirname, d)).isDirectory()) walk(d);
  return out;
}

// En dev, Vite sirve páginas anidadas (equipos/index.html) en /equipos/ (con slash).
// Vercel resuelve /equipos -> equipos/index.html vía cleanUrls en producción;
// este middleware replica ese comportamiento en el servidor local.
function cleanUrlsDev() {
  return {
    name: 'clean-urls-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/academy') {
          req.url = '/academy/';
        } else if (req.url === '/academy/guia-colaborador') {
          req.url = '/academy/guia-colaborador/';
        } else if (req.url === '/academy/guia-operador') {
          req.url = '/academy/guia-operador/';
        } else if (req.url === '/inscripcion' || req.url.startsWith('/inscripcion?')) {
          req.url = '/inscripcion/' + req.url.slice('/inscripcion'.length);
        } else if (req.url === '/equipos') {
          req.url = '/equipos/';
        } else if (req.url === '/cotizaciones/asisya01') {
          req.url = '/cotizaciones/asisya01/';
        } else if (req.url === '/cotizaciones/asisya01/tarifas') {
          req.url = '/cotizaciones/asisya01/tarifas/';
        } else if (req.url === '/cotizaciones/segurosmundial') {
          req.url = '/cotizaciones/segurosmundial/';
        } else if (req.url === '/cotizaciones/porsalud01') {
          req.url = '/cotizaciones/porsalud01/';
        } else if (req.url === '/cotizaciones/auxilia01') {
          req.url = '/cotizaciones/auxilia01/';
        } else if (req.url === '/cotizaciones/proveedoresauxilia') {
          req.url = '/cotizaciones/proveedoresauxilia/';
        } else if (req.url === '/capacitaciones/auxilia') {
          req.url = '/capacitaciones/auxilia/';
        } else if (req.url === '/cotizaciones/instructivoauxilia') {
          req.url = '/cotizaciones/instructivoauxilia/';
        } else if (req.url === '/cotizaciones/auxilia01/procesos') {
          req.url = '/cotizaciones/auxilia01/procesos/';
        } else if (req.url === '/cotizaciones/sotrandes01') {
          req.url = '/cotizaciones/sotrandes01/';
        } else if (req.url === '/cotizaciones/Hisercol01') {
          req.url = '/cotizaciones/Hisercol01/';
        } else if (req.url === '/cotizaciones/Ecoguardian') {
          req.url = '/cotizaciones/Ecoguardian/';
        } else if (req.url === '/cotizaciones/GruasColon') {
          req.url = '/cotizaciones/GruasColon/';
        } else if (req.url === '/cotizaciones/Surtigas') {
          req.url = '/cotizaciones/Surtigas/';
        } else if (req.url === '/cotizaciones/MiguelBustamante') {
          req.url = '/cotizaciones/MiguelBustamante/';
        } else if (req.url === '/cotizaciones/AguaMontana') {
          req.url = '/cotizaciones/AguaMontana/';
        } else if (req.url === '/inversion/onepager') {
          req.url = '/inversion/onepager/';
        } else if (req.url === '/informe-asistencias-latam' || req.url.startsWith('/informe-asistencias-latam?')) {
          req.url = '/informe-asistencias-latam/' + req.url.slice('/informe-asistencias-latam'.length);
        } else if (req.url === '/informes/panorama-2026-clientes' || req.url.startsWith('/informes/panorama-2026-clientes?')) {
          req.url = '/informes/panorama-2026-clientes/' + req.url.slice('/informes/panorama-2026-clientes'.length);
        } else if (req.url === '/informes/panorama-2026' || req.url.startsWith('/informes/panorama-2026?')) {
          req.url = '/informes/panorama-2026/' + req.url.slice('/informes/panorama-2026'.length);
        } else if (req.url === '/informeFixit/WipIA') {
          req.url = '/informeFixit/WipIA/';
        } else if (req.url === '/informeWip/Prelegal') {
          req.url = '/informeWip/Prelegal/';
        } else if (req.url === '/informeWip/AviseAsistencia') {
          req.url = '/informeWip/AviseAsistencia/';
        } else if (/^\/(blog|ebook|contacto|proveedores-de-asistencia|preguntas-frecuentes|software-[\w-]+)(\/[\w-]+)*(\?.*)?$/.test(req.url)) {
          const [p, q] = req.url.split('?');
          req.url = p + '/' + (q ? '?' + q : '');
        }
        next();
      });
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [cleanUrlsDev()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        equipos: resolve(__dirname, 'equipos/index.html'),
        proveedoresDeAsistencia: resolve(__dirname, 'proveedores-de-asistencia/index.html'),
        preguntasFrecuentes: resolve(__dirname, 'preguntas-frecuentes/index.html'),
        cotizacionesAsisya01: resolve(__dirname, 'cotizaciones/asisya01/index.html'),
        cotizacionesAsisya01Tarifas: resolve(__dirname, 'cotizaciones/asisya01/tarifas/index.html'),
        cotizacionesPorsalud01: resolve(__dirname, 'cotizaciones/porsalud01/index.html'),
        cotizacionesSegurosMundial: resolve(__dirname, 'cotizaciones/segurosmundial/index.html'),
        cotizacionesAuxilia01: resolve(__dirname, 'cotizaciones/auxilia01/index.html'),
        cotizacionesProveedoresAuxilia: resolve(__dirname, 'cotizaciones/proveedoresauxilia/index.html'),
        cotizacionesInstructivoAuxilia: resolve(__dirname, 'cotizaciones/instructivoauxilia/index.html'),
        capacitacionesAuxilia: resolve(__dirname, 'capacitaciones/auxilia/index.html'),
        cotizacionesAuxilia01Procesos: resolve(__dirname, 'cotizaciones/auxilia01/procesos/index.html'),
        cotizacionesSotrandes01: resolve(__dirname, 'cotizaciones/sotrandes01/index.html'),
        cotizacionesHisercol01: resolve(__dirname, 'cotizaciones/Hisercol01/index.html'),
        cotizacionesMiguelBustamante: resolve(__dirname, 'cotizaciones/MiguelBustamante/index.html'),
        cotizacionesSurtigas: resolve(__dirname, 'cotizaciones/Surtigas/index.html'),
        cotizacionesGruasColon: resolve(__dirname, 'cotizaciones/GruasColon/index.html'),
        cotizacionesEcoguardian: resolve(__dirname, 'cotizaciones/Ecoguardian/index.html'),
        cotizacionesAguaMontana: resolve(__dirname, 'cotizaciones/AguaMontana/index.html'),
        inversionOnepager: resolve(__dirname, 'inversion/onepager/index.html'),
        informeAsistenciasLatam: resolve(__dirname, 'informe-asistencias-latam/index.html'),
        informesPanorama2026: resolve(__dirname, 'informes/panorama-2026/index.html'),
        informesPanorama2026Clientes: resolve(__dirname, 'informes/panorama-2026-clientes/index.html'),
        informeFixitWipIA: resolve(__dirname, 'informeFixit/WipIA/index.html'),
        informeWipAviseAsistencia: resolve(__dirname, 'informeWip/AviseAsistencia/index.html'),
        informeWipPrelegal: resolve(__dirname, 'informeWip/Prelegal/index.html'),
        politicaPrivacidad: resolve(__dirname, 'politica-privacidad.html'),
        terminosCondiciones: resolve(__dirname, 'terminos-condiciones.html'),
        politicaCookies: resolve(__dirname, 'politica-cookies.html'),
        inscripcion: resolve(__dirname, 'inscripcion/index.html'),
        academy: resolve(__dirname, 'academy/index.html'),
        academyGuiaColaborador: resolve(__dirname, 'academy/guia-colaborador/index.html'),
        academyGuiaOperador: resolve(__dirname, 'academy/guia-operador/index.html'),
        ...generatedPages(),
      },
    },
  },
});

// Arma la edición para clientes del informe "Panorama de las asistencias en LATAM 2026-2027"
// (/informes/panorama-2026-clientes) a partir de la edición externa (/informes/panorama-2026/index.html).
// Mismo contenido y mismas cifras; cambia lo que habla de Wip: en vez de vender, recuerda lo que el cliente ya tiene en su
// plataforma. Sin botones de venta (diagnóstico, demo, video, ver módulo) y con un cierre de "qué hacer este mes".
// La medición es la misma (código ?c= de Brevo), con informe = 'panorama-2026-clientes'.
// Uso: node informes/panorama-2026-clientes/armar.cjs   (cada vez que cambie la edición externa)
const fs = require('fs');
const path = require('path');

const ORIGEN = path.join(__dirname, '..', 'panorama-2026', 'index.html');
const DESTINO = path.join(__dirname, 'index.html');
let s = fs.readFileSync(ORIGEN, 'utf8').replace(/\r\n/g, '\n');

const cambiar = (viejo, nuevo, veces = 1) => {
  const n = s.split(viejo).length - 1;
  if (n !== veces) throw new Error(`Se esperaba ${veces} vez/veces y hay ${n}: ${viejo.slice(0, 90)}`);
  s = s.split(viejo).join(nuevo);
};
const cambiarRe = (re, nuevo, minimo = 1) => {
  const n = (s.match(re) || []).length;
  if (n < minimo) throw new Error(`No se encontró: ${re}`);
  s = s.replace(re, nuevo);
  return n;
};

// Encabezado, pestaña y pie.
cambiar('<title>Panorama de las asistencias en LATAM 2026-2027 | Informe Wip</title>', '<title>Panorama de las asistencias en LATAM 2026-2027 | Edición especial Wip</title>');
cambiar('Informe Wip · Edición completa · Diciembre 2026', 'Informe Wip · Edición especial · Diciembre 2026');
cambiar('<span>Informe Wip · Diciembre 2026</span>', '<span>Informe Wip · Edición especial</span>');
cambiarRe(/\n\s*<a class="cta" href="https:\/\/calendly\.com[^>]*>Agendar diagnóstico<\/a>/, '');

// Medición: misma ruta, otra edición.
cambiar("Object.assign({informe:'panorama-2026', fuente:I.fuente}", "Object.assign({informe:'panorama-2026-clientes', fuente:I.fuente}");
cambiar('var d=Object.assign({c:I.c, evento:evento,', "var d=Object.assign({c:I.c, evento:evento, informe:'panorama-2026-clientes',");

// Bloques "Cómo ayuda Wip": recordatorio de lo que ya tienen, sin botón.
cambiar('<p class="k">Cómo ayuda Wip</p>', '<p class="k">Ya lo tienes en Wip</p>', 8);
const quitarBoton = cambiarRe(/\n?\s*<a class="go" href="https:\/\/(www\.wiptool\.com\/software-empresas-de-asistencia|calendly\.com)[^>]*>[^<]*<\/a>/g, '', 9);
if (quitarBoton !== 9) throw new Error('Botones de venta quitados: ' + quitarBoton);

cambiar('<p>Wip no mueve las grúas, pero hace visible tu red y te ayuda a fortalecerla: asigna por cercanía, cobertura y tarifa, avisa antes de incumplir el ANS y, donde te falte cobertura o calidad, te conecta con proveedores calificados. En las operaciones viales en Wip el técnico ya acepta el servicio en <b>menos de 2 minutos</b>, cuando en sus primeros meses en Wip tardaba más de 20.</p>',
  '<p>La asignación por cercanía, cobertura y tarifa y el aviso antes de incumplir el ANS ya están en tu plataforma: úsalos sobre todo en las franjas donde más tarda el servicio. En las operaciones viales en Wip el técnico ya acepta el servicio en <b>menos de 2 minutos</b>, cuando en sus primeros meses en Wip tardaba más de 20.</p>');
cambiar('<h3 class="sol-t">Gestión de toda tu red de proveedores en tiempo real con Wip</h3><p>Toda tu red conectada y en tiempo real en Wip: ves quién está disponible, en camino o en servicio; cada proveedor recibe los servicios por WhatsApp o desde su acceso y cierra con fotos, firma y tarifa automática. Tú los mides con los mismos indicadores, asignas por desempeño y concilias sus pagos sin cruces manuales.</p>',
  '<h3 class="sol-t">Toda tu red de proveedores, en tiempo real</h3><p>En tu Wip ves quién está disponible, en camino o en servicio. Aprovéchalo para medir a cada proveedor con los mismos indicadores, asignar por desempeño y conciliar sus pagos sin cruces manuales. Si todavía tienes proveedores por fuera, súmalos: reciben los servicios por WhatsApp o desde su acceso.</p>');
cambiar('<p>Wip IA asigna y hace seguimiento con las reglas de tu operación a cualquier hora, y la central de monitoreo reúne servicios, tiempos y evidencias en una sola pantalla.</p>',
  '<p>Wip IA puede asignar y hacer seguimiento con las reglas de tu operación a cualquier hora. Si tu noche todavía depende de llamadas, actívala para esa franja; en la central de monitoreo ves servicios, tiempos y evidencias en una sola pantalla.</p>');
cambiar('<p>El asegurado sigue su asistencia por WhatsApp: sabe quién lo atiende y cuándo llega, comparte su ubicación con un clic y escribe al chat, con el nombre de tu empresa y sin apps.</p>',
  '<p>Con el seguimiento por WhatsApp de tu Wip el asegurado sabe quién lo atiende y cuándo llega, y comparte su ubicación con un clic. Revisa que esté activo en todas tus verticales: es la palanca más directa para cancelar menos de noche.</p>');
cambiar('<p>Vial, jurídica, salud, mascotas, hogar y beneficios con las mismas reglas e indicadores. Con Multiservicios, un evento con varios servicios se crea en un solo paso.</p>',
  '<p>Tu Wip opera vial, jurídica, salud, mascotas, hogar y beneficios con las mismas reglas e indicadores, y con Multiservicios creas en un solo paso un evento con varios servicios. Si sumas una vertical en 2027, no necesitas otro sistema.</p>');
cambiar('<p>En temporada, Wip te ayuda a anticiparte: con Wipi ves la demanda de cada día con solo preguntar y preparas tu red con tiempo. Y si te falta cobertura en algún tipo de servicio, puedes acceder a proveedores que ya están en Wip, por fuera de tu red*.</p>',
  '<p>Para la temporada, en tu Wip pregúntale a Wipi por la demanda de cada día y prepara tu red con tiempo. Y si te falta cobertura en algún tipo de servicio, puedes acceder a proveedores que ya están en Wip, por fuera de tu red*: cuéntale a tu ejecutivo de Wip.</p>');
cambiar('<p>Con Wipi, la IA de Wip, sacas estos indicadores de tu operación con solo preguntar.</p>',
  '<p>Estos cuatro indicadores ya están en tu Wip: pídeselos a Wipi cada mes o míralos en Reportería, sin armar informes a mano.</p>');
cambiar('<p>Vial, jurídica, salud, hogar y mascotas en una sola plataforma: sumas una asistencia o un proveedor nuevo sin cambiar de sistema, y con Wipi ves cada mes cómo se mueve tu mezcla.</p>',
  '<p>Si en 2027 sumas una asistencia o proveedores nuevos, lo haces en la misma plataforma, sin cambiar de sistema, y con Wipi ves cada mes cómo se mueve tu mezcla.</p>');

// Capítulo 08: en vez de agendar diagnóstico, comparar con sus propios números.
cambiar('<div class="nx-t"><p class="nx-k">Siguiente paso</p><h3>Mira estas tendencias en tu operación</h3><p>Diagnóstico de 45 minutos con tus datos: tiempos de llegada frente al sector que analizamos, cancelaciones por franja y proveedor, y dónde ganar minutos en tu red.</p></div>',
  '<div class="nx-t"><p class="nx-k">En tu Wip</p><h3>Compara con tus propios números</h3><p>Pídele a Wipi cuánto tarda hoy tu técnico en aceptar, cuántos servicios finalizas y cuánto cancelas, y ponlo al lado de esta tabla.</p></div>');

// Capítulo 11: lo que ya tienen, sin enlaces de venta.
cambiar('lo que ya no es negociable y cómo lo resuelve Wip.</p>', 'lo que ya no es negociable y lo que ya tienes en Wip para lograrlo.</p>');
cambiar('<p class="s">Si a tu operación le falta alguno de estos puntos, es por donde empezar.</p>',
  '<p class="s">Todos se pueden hacer con tu Wip. Si alguno todavía no lo usas, es por donde empezar este mes.</p>');
cambiar('<p class="tec-k">Cómo lo resuelve Wip</p>\n  <div class="mods rv" style="margin-top:14px">',
  '<p class="tec-k">Ya lo tienes en Wip</p>\n  <p class="sub" style="margin-top:10px;font-size:16px">Cada hallazgo de este informe tiene un módulo en tu plataforma. Si alguno todavía no lo usas, tu ejecutivo de Wip te ayuda a activarlo.</p>\n  <div class="mods rv" style="margin-top:14px">');
cambiarRe(/<a class="mod" href="[^"]*" target="_blank" rel="noopener" data-t="[^"]*">([\s\S]*?)<span class="ir">Ver módulo →<\/span><\/a>/g, '<div class="mod">$1</div>', 8);

// Sin el video comercial.
cambiarRe(/<section class="vid-sec wrap rv"[\s\S]*?<\/section>\n/, '');

// Capítulo 12: qué hacer este mes con lo que ya tienen; el análisis con sus datos como servicio, no como venta.
const a = s.indexOf('<section class="fin" id="siguiente" data-sec="siguiente">');
const b = s.indexOf('</section>', a) + '</section>'.length;
if (a < 0 || b < a) throw new Error('No se encontró el capítulo 12');
s = s.slice(0, a) + `<section class="fin" id="siguiente" data-sec="siguiente">
  <div class="wrap">
    <div class="num" style="color:var(--lime-2)"><span>12</span>Siguiente paso</div>
    <h2 style="margin-top:10px">Lleva estos hallazgos a tu operación</h2>
    <p class="sub">Tres cosas que puedes hacer este mes con lo que ya tienes en Wip.</p>
    <div class="ops">
      <div class="op"><h3>Revisa tus tiempos por franja</h3><p>Pídele a Wipi cuánto tardas de noche frente a la tarde y ajusta tus ANS donde se incumplen.</p></div>
      <div class="op"><h3>Prepara la temporada</h3><p>Confirma tu red para el 21, el 24 y el 28 de diciembre y para el 12 de enero, los días de más demanda.</p></div>
      <div class="op"><h3>Mide a tus proveedores</h3><p>Compara tiempos, cumplimiento y cancelaciones de cada uno y asigna por desempeño.</p></div>
    </div>
    <div class="tuyo">
      <div><h3>Este análisis, con tus datos</h3><p>Si quieres este mismo análisis con los datos de tu operación (tus tiempos por franja, tus proveedores, tus días críticos y tu comparación frente al sector que analizamos), tu ejecutivo de Wip lo prepara contigo.</p></div>
      <a class="go" href="https://api.whatsapp.com/send?phone=+573005124111&amp;text=Hola%2C%20soy%20cliente%20de%20Wip%20y%20quiero%20el%20Panorama%20de%20las%20asistencias%20con%20los%20datos%20de%20mi%20operaci%C3%B3n" target="_blank" rel="noopener" data-t="informe-personalizado">Pedir mi análisis →</a>
    </div>
  </div>
</section>` + s.slice(b);

// Las tarjetas del cierre no son enlaces: sin efecto de botón.
const i = s.lastIndexOf('</style>');
s = s.slice(0, i) + '.fin div.op{cursor:default}.fin div.op:hover{transform:none;box-shadow:0 10px 30px rgba(11,16,32,.08)}.mods div.mod{cursor:default}\n' + s.slice(i);

// Nada de venta debe quedar.
for (const prohibido of ['calendly.com', 'Agendar diagnóstico', 'Ver módulo', 'Cómo ayuda Wip', 'wip-corporativo.mp4']) {
  if (s.includes(prohibido)) throw new Error('Quedó en la edición clientes: ' + prohibido);
}
fs.writeFileSync(DESTINO, s);
console.log('ok · informes/panorama-2026-clientes/index.html');

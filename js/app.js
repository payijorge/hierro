// Estado, guardado, navegación y botones.
import { TIPOS, GRUPOS } from './datos.js';
import * as L from './logica.js';
import * as V from './vistas.js';
import { animar, figura } from './figura.js';

// La app se llamó Hierro: la clave y las versiones siguen con ese nombre para no perder los entrenos.
const CLAVE = 'hierro';
const $ = (id) => document.getElementById(id);
const vista = $('vista'), dialogo = $('dialogo');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const ui = { medida: 'peso', todo: false, tecla: null, editando: null, busca: '', grupo: null, pest: 'tecnica', mes: 0, prMes: 0, prAnio: 0, barras: 'kilos', rango: 7, cuerpo: 'grasa', cambios: null };

/* ---------- Guardado ---------- */
let bloqueado = false;
function cargar() {
  let crudo = null;
  try {
    crudo = localStorage.getItem(CLAVE);
    return crudo ? L.sanear(JSON.parse(crudo)) : L.estadoInicial();
  } catch (err) {
    // Nunca se pisa algo que no se ha podido leer: se aparta para poder rescatarlo.
    console.error(err);
    try { if (crudo) { localStorage.setItem(`${CLAVE}-dañado-${Date.now()}`, crudo); localStorage.removeItem(CLAVE); } } catch { bloqueado = true; }
    setTimeout(() => avisar('No se pudieron leer los datos. Recupera tu copia en Ajustes.', 8000));
    return L.estadoInicial();
  }
}
let e = cargar();
function guardar() {
  if (bloqueado) return avisar('No se puede guardar en este móvil.', 6000);
  try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch (err) {
    console.error(err);
    avisar('No se pudo guardar. Libera espacio en el móvil.', 6000);
  }
}
addEventListener('storage', (ev) => { if (ev.key === CLAVE) { e = cargar(); ui.tecla = null; pintar(); } });

/* ---------- Navegación ---------- */
const partes = () => location.hash.replace(/^#\/?/, '').split('/').map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
const ir = (r) => { location.hash = '#/' + r; };
const cambiarPor = (r) => { history.replaceState(null, '', '#/' + r); pintar(); };
history.scrollRestoration = 'manual';
let rutaAnterior = null, navegado = false, parar = () => {};
const alturas = new Map();

// Los dibujos de las listas largas se hacen al acercarse a ellos.
const pincel = new IntersectionObserver((l) => {
  for (const { target: s, isIntersecting: si } of l) if (si) { pincel.unobserve(s); s.innerHTML = figura(L.buscarEjercicio(e, decodeURIComponent(s.dataset.dib)), undefined, true); }
}, { rootMargin: '500px 0px' });
const dibujar = (donde) => { for (const s of donde.querySelectorAll('[data-dib]')) pincel.observe(s); };

// Solo se mueven los dibujos que se están viendo.
function moverDibujos() {
  parar();
  parar = () => {};
  if (!ui.mueve) return;
  const activos = new Map(), ojo = new IntersectionObserver((l) => {
    for (const { target: s, isIntersecting: si } of l) {
      if (si && !activos.has(s)) activos.set(s, animar(s, L.buscarEjercicio(e, s.dataset.anima)));
      else if (!si) { activos.get(s)?.(); activos.delete(s); }
    }
  });
  for (const s of vista.querySelectorAll('[data-anima]')) ojo.observe(s);
  parar = () => { ojo.disconnect(); for (const p of activos.values()) p(); };
}
function pintar() {
  // Lo que diga Ajustes; si no ha elegido, lo que diga el móvil.
  ui.mueve = e.ajustes.mover ?? !quieto.matches;
  const [ruta, id] = partes(), ahora = Date.now();
  if (ruta !== 'entreno') ui.tecla = null;
  if (ruta !== 'fin') ui.cambios = null;
  if (ruta !== 'rutina') ui.editando = null;
  const v = {
    '': () => V.inicio(e, ui, ahora), entreno: () => e.activa && V.entreno(e, ui, ahora), fin: () => V.fin(e, ui, id, ahora),
    recuperacion: () => V.recuperacion(e, ahora), logros: () => V.logros(e, ahora), calorias: () => V.comoCalorias(e, ahora),
    rutinas: () => V.rutinas(e, ahora), historial: () => V.historial(e, ui), rutina: () => V.rutina(e, ui, id), orden: () => V.orden(e),
    progreso: () => V.progreso(e, ui, id, ahora), sesion: () => V.sesion(e, id),
    ejercicios: () => V.ejercicios(e, ui, id, ahora), ejercicio: () => V.ejercicio(e, ui, id, ahora), ajustes: () => V.ajustes(e, ui, ahora),
  }[ruta]?.();
  if (!v) return cambiarPor('');
  const clave = `${ruta}/${id ?? ''}`, misma = clave === rutaAnterior;
  const foco = misma && document.activeElement?.id;
  const carriles = misma ? [...vista.querySelectorAll('.carril')].map((x) => x.scrollLeft) : [];
  vista.innerHTML = v;
  vista.querySelectorAll('.carril').forEach((x, i) => { x.scrollLeft = carriles[i] || 0; });
  dibujar(vista);
  moverDibujos();
  $('menu').innerHTML = V.menu(ruta, e);
  document.body.classList.toggle('sin-menu', !['', 'rutinas', 'progreso', 'ejercicios'].includes(ruta));
  $('mini').hidden = !e.activa || ruta === 'entreno' || ruta === 'fin';
  if (!$('mini').hidden) $('mini').innerHTML = V.miniEntreno(e, ahora);
  pintarTeclado();
  latir();
  if (foco && foco !== 'vista') $(foco)?.focus({ preventScroll: true });
  if (!misma) {
    scrollTo(0, alturas.get(clave) ?? 0);
    if (rutaAnterior !== null) vista.focus({ preventScroll: true });
  }
  rutaAnterior = clave;
  pantallaEncendida(ruta === 'entreno');
  if (ruta === 'ajustes') globalThis.caches?.keys().then((k) => { const n = k.map((x) => /^hierro-(\d+)$/.exec(x)?.[1]).filter(Boolean).sort((a, b) => a - b).at(-1); if (n && $('version')) $('version').textContent = `Versión ${n}`; }).catch(() => {});
}
addEventListener('hashchange', () => { navegado = true; if (dialogo.open) dialogo.close(); pintar(); });
addEventListener('scroll', () => { if (rutaAnterior !== null) alturas.set(rutaAnterior, scrollY); }, { passive: true });
const volver = () => { if (navegado) history.back(); else cambiarPor({ rutina: 'rutinas', orden: 'rutinas', ejercicio: 'ejercicios', sesion: 'historial', historial: 'rutinas' }[partes()[0]] ?? ''); };
const medirPie = () => document.documentElement.style.setProperty('--pie', `${$('pie').offsetHeight}px`);
new ResizeObserver(medirPie).observe($('pie'));

/* ---------- Avisos y ventanas ---------- */
let reloj;
function avisar(texto, ms = 2600, clase = '') {
  $('aviso').textContent = texto;
  $('aviso').className = `ver ${clase}`;
  clearTimeout(reloj);
  reloj = setTimeout(() => { $('aviso').className = ''; }, ms);
}
let alEscoger = null, filtro = [];
function abrir(contenido) {
  dialogo.innerHTML = contenido;
  dibujar(dialogo);
  dialogo.returnValue = '';
  dialogo.scrollTop = 0;
  if (!dialogo.open) dialogo.showModal();
}
// Muestra una ventana y espera la respuesta. leer() recoge lo escrito antes de que se cierre.
const esperar = (contenido, leer = (v) => v) => new Promise((ok) => {
  abrir(contenido);
  const dejar = new AbortController(), fin = (v) => { dejar.abort(); ok(leer(v)); };
  // Se recoge al pulsar: el evento close llega tarde y se podría perder lo escrito.
  dialogo.addEventListener('submit', (ev) => { ev.preventDefault(); const v = ev.submitter?.value ?? ''; dialogo.close(v); fin(v); }, { signal: dejar.signal });
  dialogo.addEventListener('elegida', (ev) => fin(ev.detail), { signal: dejar.signal });
  // Si ya hay otra ventana abierta, ese aviso era de la anterior.
  dialogo.addEventListener('close', () => { if (!dialogo.open) fin(dialogo.returnValue); }, { signal: dejar.signal });
});
const preguntar = (o) => esperar(V.pregunta(o));
const confirmar = async (titulo, texto, sí, no = 'Cancelar') => (await preguntar({ titulo, texto, botones: [{ texto: sí, valor: 'si', clase: 'peligro' }, { texto: no, valor: '', clase: 'principal' }] })) === 'si';
const elegirEjercicio = (fn, grupos = []) => { alEscoger = fn; filtro = [...grupos]; abrir(V.elegir(e, filtro)); };
const refrescarLista = () => { $('resultados').innerHTML = V.resultados(e, $('busca').value, filtro); dibujar(dialogo); };
dialogo.addEventListener('click', (ev) => { if (ev.target === dialogo) dialogo.close(); });

/* ---------- Pantalla encendida, sonido y relojes ---------- */
let cerrojo = null, quiere = false;
async function pantallaEncendida(si) {
  quiere = si;
  if (!si) { cerrojo?.release(); cerrojo = null; return; }
  if (cerrojo || !('wakeLock' in navigator) || document.hidden) return;
  try {
    cerrojo = await navigator.wakeLock.request('screen');
    cerrojo.addEventListener('release', () => { cerrojo = null; });
    if (!quiere) cerrojo.release();
  } catch { cerrojo = null; }
}
let audio = null;
function pitar() {
  navigator.vibrate?.([200, 100, 200, 100, 400]);
  if (!e.ajustes.sonido || !audio) return;
  [[0, 660], [0.18, 660], [0.36, 990]].forEach(([t, hz]) => {
    const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, a);
    g.gain.exponentialRampToValueAtTime(0.3, a + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, a + 0.16);
    o.connect(g).connect(audio.destination);
    o.start(a);
    o.stop(a + 0.18);
  });
}
function latir() {
  const ahora = Date.now(), a = e.activa, d = a?.descanso;
  if (d && d.fin <= ahora) {
    a.descanso = null;
    guardar();
    if (ahora - d.fin < 4000) { pitar(); avisar('Descanso terminado. A por la siguiente.'); }
  }
  const caja = $('descanso'), hay = !!a?.descanso;
  if (hay && caja.hidden) caja.innerHTML = V.descanso(a.descanso, ahora);
  else if (hay) {
    caja.querySelector('b').textContent = L.crono(a.descanso.fin - ahora);
    caja.querySelector('.barra i').style.width = `${Math.max(0, Math.min(100, ((a.descanso.fin - ahora) / a.descanso.total) * 100))}%`;
  }
  caja.hidden = !hay;
  if (a && !a.editaDe) for (const id of ['reloj', 'reloj-mini']) if ($(id)) $(id).textContent = L.crono(ahora - a.inicio);
}
setInterval(latir, 500);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) pintar();
});

/* ---------- Entreno ---------- */
const cambio = () => { guardar(); pintar(); };
const tipoDe = (x) => L.buscarEjercicio(e, x.ej).tipo;
const aLaVista = (el, block = 'start') => el?.scrollIntoView({ block, behavior: quieto.matches ? 'auto' : 'smooth' });
// Repinta solo un ejercicio: más rápido y sin saltos.
function pintarBloque(i) {
  const nuevo = document.createElement('template');
  nuevo.innerHTML = V.entreno({ ...e }, ui, Date.now());
  $('ej-' + i)?.replaceWith(nuevo.content.getElementById('ej-' + i));
  $('cifras').innerHTML = V.cifrasEntreno(e, Date.now());
  $('anadir-ej').replaceWith(nuevo.content.getElementById('anadir-ej'));
  vista.querySelector('.fija .barra').replaceWith(nuevo.content.querySelector('.fija .barra'));
  moverDibujos();
}
function pintarTeclado() {
  const t = $('teclado');
  if (ui.tecla) t.innerHTML = V.teclado(e, ui);
  t.hidden = !ui.tecla;
  medirPie();
}
const sugerida = (x, j) => L.sugerencia(tipoDe(x), x, j, V.ultimasDe(e, x));

function abrirTecla(i, j, campo) {
  const antes = ui.tecla;
  ui.tecla = { i, j, campo, buf: null };
  if (antes && antes.i !== i) pintarBloque(antes.i);
  pintarBloque(i);
  pintarTeclado();
  const c = $(`c-${i}-${j}-${campo}`), r = c.getBoundingClientRect();
  if (r.bottom > innerHeight - $('pie').offsetHeight - 12 || r.top < 80) aLaVista(c, 'center');
}
function cerrarTecla() {
  const i = ui.tecla?.i;
  ui.tecla = null;
  pintarTeclado();
  if (i != null) pintarBloque(i);
}
function poner(valor, buf = null) {
  const { i, j, campo } = ui.tecla, s = e.activa.ejercicios[i].series[j];
  // En una serie fallada, borrar las repeticiones es que no le salió ninguna.
  s[campo] = valor = s.fallo && campo === 'reps' ? valor ?? 0 : valor;
  if (valor == null) s.hecha = false;
  ui.tecla.buf = buf;
  guardar();
  pintarBloque(i);
  if (buf) $(`c-${i}-${j}-${campo}`).textContent = buf;
}
function teclear(v) {
  const { i, j, campo, buf } = ui.tecla, x = e.activa.ejercicios[i], s = x.series[j], sug = sugerida(x, j);
  if (v === 'ok') {
    if (campo === 'kg') { if (s.kg == null && sug.kg != null) s.kg = sug.kg; guardar(); return abrirTecla(i, j, 'reps'); }
    if (s.fallo && s.kg != null) { s.hecha = true; guardar(); }
    if (s.hecha) return cerrarTecla();
    return marcar(i, j);
  }
  if (v === 'discos') { const kg = s.kg ?? sug.kg; return kg ? abrir(V.discos(kg, e.ajustes.barra)) : avisar('Pon primero el peso'); }
  if (v === 'mas' || v === 'menos') {
    const t = TIPOS[tipoDe(x)], sig = v === 'mas' ? 1 : -1, act = s[campo] ?? sug[campo];
    if (campo === 'reps') return poner(Math.min(999, Math.max(s.fallo ? 0 : 1, (act || 0) + sig * (t.mide === 'segundos' ? 5 : 1))));
    return poner(act == null ? t.inicio : Math.min(2000, Math.max(0, Math.round((act + sig * t.paso) * 100) / 100)));
  }
  const base = v === 'borrar' ? (buf ?? L.num(s[campo] ?? sug[campo]).replace('.', '')).slice(0, -1) : (buf ?? '') + v;
  if (!(campo === 'kg' ? /^\d{0,4}(,\d{0,2})?$/ : /^\d{0,3}$/).test(base)) return;
  const n = L.leerNumero(base);
  poner(campo === 'reps' && !n ? null : n == null ? null : Math.min(2000, n), base);
}
const pedirKilos = (x, i, j) => { abrirTecla(i, j, 'kg'); avisar(L.esAsistida(tipoDe(x)) ? '¿Con cuántos kilos de ayuda?' : '¿Con cuánto peso?'); };
const desmarcar = (i, s) => { L.desmarcar(s); guardar(); pintarBloque(i); };
function marcar(i, j) {
  const x = e.activa.ejercicios[i], s = x.series[j];
  if (s.hecha && !s.fallo) return desmarcar(i, s);
  if (s.fallo) L.desmarcar(s);
  const sug = sugerida(x, j), kg = s.kg ?? sug.kg, reps = s.reps ?? sug.reps;
  if (kg == null) return pedirKilos(x, i, j);
  apuntarSerie(i, j, { kg, reps });
}
// La X: la intentó y no le salió. Se pregunta siempre cuántas hizo, porque lo escrito puede ser lo que quería hacer.
async function fallar(i, j) {
  const x = e.activa.ejercicios[i], s = x.series[j];
  if (s.hecha && s.fallo) return desmarcar(i, s);
  const sug = sugerida(x, j), kg = s.kg ?? sug.kg;
  if (kg == null) return pedirKilos(x, i, j);
  const r = await esperar(V.fallo(tipoDe(x), kg, Math.max(s.reps ?? 0, sug.reps ?? 0, x.max)));
  if (!r || e.activa?.ejercicios[i]?.series[j] !== s) return;
  apuntarSerie(i, j, { kg, reps: +r, fallo: true });
}
// Añade una bajada. Si la serie ya está hecha, se abre el teclado para apuntarla; si no, se queda preparada.
function bajarPeso(i, j) {
  const x = e.activa.ejercicios[i];
  if (x.series.length >= 60) return;
  const k = L.ponerBajada(x, j);
  ui.tecla = null;
  guardar();
  pintarTeclado();
  if (x.series[k - 1].hecha) abrirTecla(i, k, 'kg'); else pintarBloque(i);
}
function apuntarSerie(i, j, datos) {
  const a = e.activa, x = a.ejercicios[i], s = x.series[j];
  Object.assign(s, datos, { hecha: true });
  a.ultima = Date.now();
  navigator.vibrate?.(30);
  const tipo = tipoDe(x), antes = L.historial(e, x.ej, a.inicio).flatMap((h) => h.series);
  const record = antes.length && s.t !== 'e' && !L.esBajada(s) && L.esRecord(tipo, s, [...antes, ...x.series.filter((y, k) => k < j && y.hecha)]);
  const quedan = a.ejercicios.some((y) => y.series.some((z) => !z.hecha));
  const sig = x.series[j + 1], seg = L.esBajada(sig) && !sig.hecha ? 0 : x.esc && sig?.t === 'e' && !sig.hecha ? x.esc.desc : s.t === 'C' ? Math.min(45, x.desc) : x.desc;
  if (e.ajustes.auto && !a.editaDe && seg && quedan) { a.descanso = { fin: Date.now() + seg * 1000, total: seg * 1000 }; $('descanso').hidden = true; }
  if (!quedan && e.ajustes.auto) a.descanso = null;
  guardar();
  ui.tecla = null;
  pintarTeclado();
  latir();
  pintarBloque(i);
  // Lo pidió él: enterarse al momento de si va mejor o peor, sin tener que ir a compararlo.
  const dif = !a.editaDe && L.compararSerie(s, V.anteriorDe(x, j, V.ultimasDe(e, x)), tipo);
  if (record) avisar(`Récord: ${L.textoSerie(tipo, s)}${dif && dif.estado === 'mas' ? `. ${dif.frase}` : ''}`, 3600, 'oro');
  else if (s.fallo) avisar(dif ? `Fallo apuntado. ${dif.frase}` : 'Fallo apuntado', 3000);
  else if (dif && !L.esTramo(s) && !L.esBajada(s)) avisar(dif.frase, 3000, dif.estado);
  if (x.series.every((y) => y.hecha)) { const k = a.ejercicios.findIndex((y, n) => n > i && y.series.some((z) => !z.hecha)); if (k >= 0) setTimeout(() => aLaVista($('mejora-' + i) ?? $('ej-' + k)), 350); else if (a.grupos && !quedan) setTimeout(() => aLaVista($('anadir-ej'), 'center'), 350); }
}
// Marca de golpe la escalera que toca, para no andar con el móvil entre tramo y tramo.
function escaleraHecha(i) {
  const x = e.activa.ejercicios[i], j = x.series.findIndex((s) => L.esTramo(s) && !s.hecha);
  if (j < 0) return;
  if ((x.series[j].kg ?? sugerida(x, j).kg) == null) return pedirKilos(x, i, j);
  let k = j;
  while (x.series[k + 1]?.t === 'e' && !x.series[k + 1].hecha) {
    const s = x.series[k], sug = sugerida(x, k);
    Object.assign(s, { kg: s.kg ?? sug.kg, reps: s.reps ?? sug.reps, hecha: true });
    k++;
  }
  marcar(i, k);
}
// Pregunta cómo es la escalera. Devuelve null si se cancela.
const pedirEscalera = (x) => esperar(V.escalera(x), (v) => (v === 'si' ? leerEscalera() : v || null));
function leerEscalera() {
  const n = (id, min, max, d) => { const v = parseInt($(id).value, 10); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
  const de = n('e-de', 1, 50, 3), a = n('e-a', 1, 50, 7);
  return { esc: { de, a: Math.min(de + 19, Math.max(de - 19, a)), desc: n('e-desc', 0, 600, 15) }, veces: n('e-veces', 1, 10, 1) };
}
const firma = (l) => JSON.stringify(l.map((x) => [x.ej, x.series, x.min, x.max, x.esc ?? 0]));

async function terminar() {
  const a = e.activa;
  if (!L.hechasDe(a)) return descartar();
  const faltan = a.ejercicios.reduce((t, x) => t + x.series.filter((s) => !s.hecha).length, 0);
  if (faltan && !a.editaDe) {
    const r = await preguntar({ titulo: '¿Terminar ya?', texto: `${faltan === 1 ? 'Queda 1 serie' : `Quedan ${faltan} series`} sin hacer. Se guarda lo que has hecho.`,
      botones: [{ texto: 'Terminar y guardar', valor: 'si', clase: 'principal' }, { texto: 'Seguir entrenando', valor: '', clase: '' }] });
    if (r !== 'si') return;
  }
  const { id, editaDe } = a, rut = e.rutinas.find((r) => r.id === a.rutinaId);
  const hoy = a.ejercicios.map(L.comoPlan);
  e = L.cerrarActiva(e, Date.now());
  guardar();
  if (editaDe) { avisar('Cambios guardados'); return cambiarPor(e.sesiones.some((s) => s.id === id) ? 'sesion/' + id : 'historial'); }
  ui.cambios = rut && firma(hoy) !== firma(rut.ejercicios) ? { id: rut.id, nombre: rut.nombre, ejercicios: hoy } : null;
  cambiarPor('fin/' + id);
}
async function descartar() {
  const a = e.activa;
  if ((a.editaDe || L.hechasDe(a)) && !await confirmar(a.editaDe ? '¿Salir sin guardar los cambios?' : '¿Descartar el entreno?', a.editaDe ? 'El entreno se queda como estaba.' : 'Se pierden las series de hoy.', a.editaDe ? 'Salir sin guardar' : 'Descartar', 'Seguir')) return;
  e.activa = null;
  guardar();
  cambiarPor('');
}
async function menuEjercicio(i) {
  const a = e.activa, x = a.ejercicios[i], ej = L.buscarEjercicio(e, x.ej), n = a.ejercicios.length;
  const v = await esperar(V.opciones(ej.nombre, [
    { v: 'como', t: 'Cómo se hace', icono: 'lupa' }, { v: 'cambiar', t: 'Cambiar por otro', sub: 'Si la máquina está ocupada', icono: 'cambiar' },
    ...(L.esLibre(ej.tipo) || L.esAsistida(ej.tipo) ? [] : [{ v: 'calentar', t: 'Añadir calentamiento', sub: 'Calcula las series según tu peso', icono: 'llama' }]),
    { v: 'nota', t: 'Nota', sub: 'Se queda para la próxima vez', icono: 'nota' },
    ...(i > 0 ? [{ v: 'subir', t: 'Subir', icono: 'arriba' }] : []), ...(i < n - 1 ? [{ v: 'bajar', t: 'Bajar', icono: 'abajo' }] : []),
    { v: 'quitar', t: 'Quitar del entreno', icono: 'quitar', clase: 'peligro' }]));
  if (v === 'como') { ui.pest = 'tecnica'; ir('ejercicio/' + encodeURIComponent(x.ej)); }
  if (v === 'nota') await editarNota(x.ej);
  if (v === 'subir' || v === 'bajar') { moverEn(a.ejercicios, i, v === 'subir' ? -1 : 1); cambio(); }
  if (v === 'calentar') {
    const kg = L.efectivas(x.series).map((s, k) => s.kg ?? L.sugerencia(ej.tipo, { ...x, series: L.efectivas(x.series) }, k, V.ultimasDe(e, x)).kg)[0];
    const l = L.calentamiento(ej.tipo, kg, e.ajustes.barra);
    if (!kg) return avisar('Pon primero el peso de la primera serie');
    if (!l.length) return avisar('Con ese peso no hace falta calentar más');
    x.series = [...l.map((s) => ({ t: 'C', ...s, hecha: false })), ...x.series.filter((s) => s.t !== 'C' || s.hecha)];
    cambio();
  }
  if (v === 'quitar') {
    if (x.series.some((s) => s.hecha) && !await confirmar(`¿Quitar ${ej.nombre}?`, 'Se borran sus series de este entreno.', 'Quitar', 'Dejarlo')) return;
    a.ejercicios.splice(i, 1);
    cambio();
  }
  if (v === 'cambiar') elegirEjercicio((id) => {
    const nuevo = L.nuevoEnActiva({ ej: id, series: Math.max(1, L.cuentan(x.series.filter((s) => !s.hecha))), min: x.min, max: x.max, desc: x.desc, esc: x.esc });
    // Lo ya hecho se conserva con su nombre; el nuevo ocupa las series que faltaban.
    x.series = x.series.filter((s) => s.hecha);
    a.ejercicios.splice(x.series.length ? i + 1 : i, x.series.length ? 0 : 1, nuevo);
    cambio();
  });
}
async function editarNota(ej) {
  const r = await esperar(V.pedirTexto({ titulo: 'Nota', texto: 'Por ejemplo: asiento en el 4, agarre ancho.', valor: e.notas[ej] ?? '' }), (v) => (v === 'si' ? $('n-texto').value.trim() : null));
  if (r === null) return;
  if (r) e.notas[ej] = r; else delete e.notas[ej];
  cambio();
}

/* ---------- Copias ---------- */
function exportar() {
  const h = new Date(), dd = (n) => String(n).padStart(2, '0');
  const url = URL.createObjectURL(new Blob([JSON.stringify({ ...e, ultimaCopia: Date.now() })], { type: 'application/json' }));
  Object.assign(document.createElement('a'), { href: url, download: `chango-mati-${h.getFullYear()}-${dd(h.getMonth() + 1)}-${dd(h.getDate())}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  e.ultimaCopia = Date.now();
  cambio();
  avisar('Copia guardada en Descargas');
}
async function importar(archivo) {
  let nuevo;
  try { nuevo = L.sanear(JSON.parse(await archivo.text())); } catch (err) { return avisar(err instanceof SyntaxError ? 'Ese archivo no es una copia de la app.' : err.message, 5000); }
  const r = await preguntar({ titulo: '¿Usar esta copia?', texto: `Tiene ${nuevo.sesiones.length} entrenos. Sustituye a los ${e.sesiones.length} que hay ahora en el móvil.`,
    botones: [{ texto: 'Usar la copia', valor: 'si', clase: 'principal' }, { texto: 'Cancelar', valor: '', clase: '' }] });
  if (r !== 'si') return;
  e = nuevo;
  bloqueado = false;
  cambio();
  avisar('Copia recuperada');
}

/* ---------- Botones ---------- */
const rutinaAbierta = () => e.rutinas.find((r) => r.id === partes()[1]);
const moverEn = (l, i, s) => { const j = i + s; if (j >= 0 && j < l.length) [l[i], l[j]] = [l[j], l[i]]; };
const nuevoOrden = () => { e.cola = [...e.rotacion]; cambio(); };
const leerPeso = (v) => (v === 'si' ? L.leerNumero($('n-valor').value) : v === 'quitar' ? 0 : null);
const empezar = (activa) => {
  // Uno abierto sin ninguna serie hecha no es un entreno: se cambia por el nuevo.
  if (e.activa && !L.sinEstrenar(e.activa)) { avisar('Ya tienes un entreno abierto'); return ir('entreno'); }
  e.activa = activa;
  ui.tecla = null;
  guardar();
  alturas.delete('entreno/');
  ir('entreno');
  navigator.storage?.persist?.().catch(() => {});
};
const musculosElegidos = () => [...dialogo.querySelectorAll('.musculos [aria-pressed="true"]')].map((b) => b.dataset.v);
const anadirHoy = () => elegirEjercicio((id) => { e.activa.ejercicios.push(L.nuevoEnActiva(L.comoUltima(e, id))); cambio(); aLaVista($('ej-' + (e.activa.ejercicios.length - 1))); }, e.activa.grupos);

const acciones = {
  volver,
  empezar: (d) => empezar(L.nuevaActiva(e.rutinas.find((r) => r.id === d.id), Date.now())),
  // El botón del centro: seguir lo que haya a medias o elegir qué toca hoy.
  central: () => (e.activa && !L.sinEstrenar(e.activa) ? ir('entreno') : abrir(V.queEntrenas(e, Date.now(), e.activa?.grupos ?? []))),
  musculo: (d, b) => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); $('que-si').textContent = V.textoQue(musculosElegidos(), $('que-si').dataset.a === 'cambiar-hoy'); },
  'empezar-hoy': () => {
    const g = musculosElegidos();
    dialogo.close();
    // La lista se abre ya en la pantalla del entreno: al cambiar de pantalla se cierran las ventanas.
    addEventListener('hashchange', anadirHoy, { once: true });
    empezar(L.nuevaLibre(g, Date.now()));
  },
  'que-hoy': () => abrir(V.queEntrenas(e, Date.now(), e.activa.grupos, true)),
  'cambiar-hoy': () => { const g = musculosElegidos(); dialogo.close(); Object.assign(e.activa, { grupos: g, nombre: L.nombreDe(g) }); cambio(); },
  'hacer-rutina': (d) => {
    const s = e.sesiones.find((x) => x.id === d.id), id = 'r' + Date.now();
    e.rutinas.push({ id, nombre: s.nombre, lema: '', ejercicios: s.ejercicios.map(L.comoPlan) });
    s.rutinaId = id;
    cambio();
    avisar('Guardada en Rutinas');
  },
  celda: (d) => abrirTecla(+d.i, +d.j, d.campo),
  tecla: (d) => teclear(d.v),
  'cerrar-teclado': cerrarTecla,
  visto: (d) => marcar(+d.i, +d.j),
  fallo: (d) => fallar(+d.i, +d.j),
  'menu-serie': async (d) => {
    const x = e.activa.ejercicios[+d.i], s = x.series[+d.j];
    const tramo = L.esTramo(s), baja = L.esBajada(s), sigue = +d.j > 0 && x.series[+d.j - 1].t !== 'C' && !L.esBajada(x.series[+d.j + 1]), tipo = tipoDe(x);
    const v = baja ? await esperar(V.opciones('Bajada del dropset', [{ v: 'baja', t: 'Bajar otra vez', sub: 'Menos peso, sin descansar', icono: 'abajo' }, { v: 'N', t: 'Es una serie aparte', letra: 'N' }, { v: 'borrar', t: 'Borrar bajada', icono: 'quitar', clase: 'peligro' }])) : await esperar(V.opciones(tramo ? `Tramo ${L.posicionTramo(x.series, +d.j) + 1} de la escalera` : `Serie ${+d.j + 1}`, tramo ? [{ v: 'borrar', t: 'Borrar tramo', icono: 'quitar', clase: 'peligro' }] : [
      { v: 'N', t: 'Normal', letra: 'N', activa: s.t === 'N' }, { v: 'C', t: 'Calentamiento', sub: 'No cuenta para récords ni volumen de trabajo', letra: 'C', activa: s.t === 'C' },
      ...(s.t === 'C' || TIPOS[tipo].mide || x.esc ? [] : [{ v: 'baja', t: 'Dropset', sub: 'Bajas el peso y sigues sin descansar', icono: 'abajo' }, ...(sigue ? [{ v: 'd', t: 'Es una bajada de la serie de arriba', sub: 'Las junta en un solo dropset', icono: 'arriba' }] : [])]),
      { v: 'F', t: 'Al fallo', sub: 'Hasta no poder hacer otra', letra: 'F', activa: s.t === 'F' },
      { v: 'borrar', t: 'Borrar serie', icono: 'quitar', clase: 'peligro' }]));
    if (!v) return;
    if (v === 'baja') return bajarPeso(+d.i, +d.j);
    if (v === 'borrar') { x.series.splice(+d.j, 1); if (s.t === 'E' && x.series[+d.j]?.t === 'e') x.series[+d.j].t = 'E'; if (!baja && L.esBajada(x.series[+d.j])) x.series[+d.j].t = 'N'; } else s.t = v;
    L.enderezar(x.series);
    ui.tecla = null;
    cambio();
  },
  'menu-ejercicio': (d) => menuEjercicio(+d.i),
  nota: (d) => editarNota(e.activa.ejercicios[+d.i].ej),
  descanso: async (d) => {
    const x = e.activa.ejercicios[+d.i];
    if (!e.ajustes.auto) {
      const v = +await esperar(V.opciones('¿Cuánto tiempo?', [15, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300].map((n) => ({ v: n, t: L.crono(n * 1000), activa: e.ajustes.cuenta === n }))));
      if (!v || !e.activa) return;
      e.ajustes.cuenta = v;
      e.activa.descanso = { fin: Date.now() + v * 1000, total: v * 1000 };
      $('descanso').hidden = true;
      guardar();
      return latir();
    }
    const v = await esperar(V.opciones('Descanso entre series', [0, 15, 30, 45, 60, 75, 90, 120, 150, 180, 240].map((n) => ({ v: n, t: n ? L.crono(n * 1000) : 'Sin descanso', activa: x.desc === n }))));
    if (v === '') return;
    x.desc = +v;
    const r = e.rutinas.find((y) => y.id === e.activa.rutinaId)?.ejercicios.find((y) => y.ej === x.ej);
    if (r) r.desc = +v;
    cambio();
  },
  unilateral: (d) => {
    const x = e.activa.ejercicios[+d.i];
    x.ej = L.cambiarLado(x.ej);
    ui.tecla = null;
    cambio();
    if (L.esUni(x.ej)) avisar(`Apunta las repeticiones de ${L.miembroDe(L.buscarEjercicio(e, x.ej)) === 'pierna' ? 'una sola pierna' : 'un solo brazo'}`, 4000);
  },
  escalera: async (d) => {
    const x = e.activa.ejercicios[+d.i], r = await pedirEscalera({ ...x, veces: Math.max(1, L.cuentan(x.series.filter(L.esTramo))) });
    if (!r) return;
    if (r === 'quitar') L.quitarEscalera(x); else L.ponerEscalera(x, r.esc, r.veces);
    ui.tecla = null;
    cambio();
  },
  'escalera-hecha': (d) => escaleraHecha(+d.i),
  'rej-esc': async (d) => {
    const x = rutinaAbierta().ejercicios[+d.i], r = await pedirEscalera({ ...x, veces: x.series });
    if (!r) return;
    if (r === 'quitar') { delete x.esc; x.series = 3; } else Object.assign(x, { esc: r.esc, series: r.veces });
    cambio();
  },
  'rej-uni': (d) => { const x = rutinaAbierta().ejercicios[+d.i]; x.ej = L.cambiarLado(x.ej); cambio(); },
  'mas-descanso': (d) => { const t = e.activa.descanso; if (!t) return; t.fin += +d.s * 1000; t.total = Math.max(t.total, t.fin - Date.now()); guardar(); latir(); },
  saltar: () => { e.activa.descanso = null; guardar(); latir(); },
  'otra-serie': (d) => { const x = e.activa.ejercicios[+d.i]; if (x.series.length < 60) L.anadirSerie(x); guardar(); pintarBloque(+d.i); },
  // Dropset: la bajada va detrás de su serie. Solo pregunta en cuál si puede ser en dos.
  dropset: async (d) => {
    const i = +d.i, x = e.activa.ejercicios[i], { sitios } = L.paraBajar(x), num = (j) => L.cuentan(x.series.slice(0, j + 1));
    let j = sitios[0];
    if (sitios.length > 1) {
      const v = await esperar(V.opciones('¿En qué serie es el dropset?', sitios.map((k) => ({ v: k, t: `Serie ${num(k)}`, sub: x.series[k].hecha ? `La que acabas de hacer: ${L.textoSerie(tipoDe(x), x.series[k])}` : 'La que toca ahora' }))));
      if (v === '' || !e.activa) return;
      j = +v;
    }
    bajarPeso(i, j);
  },
  'anadir-activa': anadirHoy,
  terminar, descartar,
  'guardar-cambios': () => { const r = e.rutinas.find((x) => x.id === ui.cambios.id); if (r) r.ejercicios = ui.cambios.ejercicios; ui.cambios = null; cambio(); avisar('Rutina actualizada'); },

  'orden-mover': (d) => { moverEn(e.rotacion, +d.i, +d.s); nuevoOrden(); },
  'orden-quitar': (d) => { e.rotacion.splice(+d.i, 1); nuevoOrden(); },
  'orden-anadir': (d) => { e.rotacion.push(d.id); nuevoOrden(); avisar('Añadida al final'); },
  'nueva-rutina': () => { const id = 'r' + Date.now(); e.rutinas.push({ id, nombre: 'Rutina nueva', lema: '', ejercicios: [] }); guardar(); ui.editando = id; ir('rutina/' + id); },
  'editar-rutina': () => { ui.editando = ui.editando ? null : partes()[1]; pintar(); scrollTo(0, 0); },
  'rej-mover': (d) => { moverEn(rutinaAbierta().ejercicios, +d.i, +d.s); cambio(); },
  'rej-quitar': (d) => { rutinaAbierta().ejercicios.splice(+d.i, 1); cambio(); },
  'rej-anadir': () => { const r = rutinaAbierta(); elegirEjercicio((id) => { r.ejercicios.push(L.deEntrada(L.buscarEjercicio(e, id))); cambio(); }); },
  'borrar-rutina': async () => {
    const r = rutinaAbierta();
    if (!await confirmar(`¿Borrar ${r.nombre}?`, 'Los entrenos que ya hiciste con ella no se borran.', 'Borrar rutina', 'Dejarla')) return;
    e.rutinas = e.rutinas.filter((x) => x !== r);
    e.rotacion = e.rotacion.filter((x) => x !== r.id);
    e.cola = e.cola.filter((x) => x !== r.id);
    guardar();
    cambiarPor('rutinas');
  },

  medida: (d) => { ui.medida = d.v; pintar(); },
  barras: (d) => { ui.barras = d.v; pintar(); },
  rango: (d) => { ui.rango = +d.v; pintar(); },
  mes: (d) => { ui.mes = Math.min(0, ui.mes + +d.s); pintar(); },
  'pr-mes': (d) => { ui.prMes = Math.min(0, ui.prMes + +d.s); pintar(); }, 'pr-anio': (d) => { ui.prAnio = Math.min(0, ui.prAnio + +d.s); pintar(); },
  pest: (d) => { ui.pest = d.v; pintar(); },
  todo: () => { ui.todo = true; pintar(); },
  corregir: (d) => {
    if (e.activa) return avisar('Termina antes el entreno que tienes abierto');
    e.activa = L.editarSesion(e.sesiones.find((x) => x.id === d.id));
    guardar();
    cambiarPor('entreno');
  },
  'borrar-sesion': async (d) => {
    if (!await confirmar('¿Borrar este entreno?', 'También desaparece de tu progreso.', 'Borrar entreno', 'Dejarlo')) return;
    e.sesiones = e.sesiones.filter((s) => s.id !== d.id);
    guardar();
    volver();
  },
  pesarse: async () => {
    const n = await esperar(V.pedirNumero({ titulo: 'Tu peso hoy', valor: [...e.pesos].sort((a, b) => a.t - b.t).at(-1)?.kg }), leerPeso);
    if (n === null) return;
    if (n < 20 || n > 400) return avisar('Ese peso no parece correcto');
    e.pesos = [...e.pesos.filter((p) => L.diasEntre(p.t, Date.now())), { t: Date.now(), kg: n }];
    cambio();
  },
  'peso-meta': async () => {
    const n = await esperar(V.pedirNumero({ titulo: 'Peso objetivo', valor: e.ajustes.pesoMeta, quitar: e.ajustes.pesoMeta && 'Quitar objetivo' }), leerPeso);
    if (n === null) return;
    if (n && (n < 20 || n > 400)) return avisar('Ese peso no parece correcto');
    e.ajustes.pesoMeta = n || null;
    cambio();
  },
  perfil: async () => {
    const kg = [...e.pesos].sort((a, b) => a.t - b.t).at(-1)?.kg;
    const n = await esperar(V.pedirPerfil(e.perfil, kg), (v) => (v === 'si' ? { sexo: $('p-sexo').value, altura: L.leerNumero($('p-altura').value), nace: L.leerNumero($('p-nace').value), kg: L.leerNumero($('p-kg').value) } : null));
    if (!n) return;
    e.perfil = { sexo: n.sexo, altura: n.altura, nace: n.nace };
    if (n.kg !== kg) e.pesos = [...e.pesos.filter((p) => L.diasEntre(p.t, Date.now())), { t: Date.now(), kg: n.kg }];
    cambio();
    avisar('Datos guardados');
  },
  medirse: async () => {
    const m = await esperar(V.pedirMedidas(e.perfil, [...e.medidas].sort((a, b) => a.t - b.t).at(-1)), (v) => (v === 'si' ? Object.fromEntries(['cintura', 'cuello', 'cadera'].filter((k) => $('m-' + k)).map((k) => [k, L.leerNumero($('m-' + k).value)])) : null));
    if (!m) return;
    if (L.grasaCon(e.perfil, m) == null) return avisar('Esas medidas no cuadran. Repásalas.', 4000);
    e.medidas = [...e.medidas.filter((p) => L.diasEntre(p.t, Date.now())), { t: Date.now(), ...m }];
    cambio();
  },
  'borrar-medida': (d) => { e.medidas = e.medidas.filter((p) => p.t !== +d.t); cambio(); },
  cuerpo: (d) => { ui.cuerpo = d.v; pintar(); },
  'borrar-peso': (d) => { e.pesos = e.pesos.filter((p) => p.t !== +d.t); cambio(); },
  numero: (d) => { const c = $('n-valor'); c.value = L.num(Math.max(0, Math.round(((L.leerNumero(c.value) ?? 75) + +d.s) * 10) / 10), 1); },
  meta: (d) => { e.ajustes.meta = +d.v; cambio(); },
  barra: (d) => { e.ajustes.barra = +d.v; cambio(); },
  auto: (d) => { e.ajustes.auto = d.v === 'true'; cambio(); },
  mover: (d) => { e.ajustes.mover = d.v === 'true'; cambio(); },
  sonido: (d) => { e.ajustes.sonido = d.v === 'true'; cambio(); if (e.ajustes.sonido) pitar(); },
  exportar,

  grupo: (d) => { ui.grupo = ui.grupo === d.v ? null : d.v; pintar(); },
  'crear-suelto': () => { alEscoger = (id) => ir('ejercicio/' + id); abrir(V.crear('', ui.grupo)); },
  'borrar-propio': async (d) => {
    if (!await confirmar('¿Borrar este ejercicio?', 'Se quita de tus rutinas. En los entrenos ya hechos saldrá sin nombre.', 'Borrar', 'Dejarlo')) return;
    e.propios = e.propios.filter((x) => x.id !== d.id);
    for (const r of e.rutinas) r.ejercicios = r.ejercicios.filter((x) => L.baseDe(x.ej) !== d.id);
    guardar();
    cambiarPor('ejercicios');
  },

  cerrar: () => dialogo.close(),
  opcion: (d) => { dialogo.close(d.v); dialogo.dispatchEvent(new CustomEvent('elegida', { detail: d.v })); },
  filtro: (d, b) => { filtro = filtro.includes(d.v) ? filtro.filter((g) => g !== d.v) : [...filtro, d.v]; b.setAttribute('aria-pressed', filtro.includes(d.v)); refrescarLista(); },
  escoger: (d) => { dialogo.close(); alEscoger(d.id); },
  'crear-ejercicio': () => abrir(V.crear($('busca').value.trim(), filtro[0])),
  'guardar-ejercicio': () => {
    const nombre = $('c-nombre').value.trim(), grupo = $('c-grupo').value;
    if (!nombre) return $('c-nombre').focus();
    const id = 'p' + Date.now(), elegido = $('c-tipo').value;
    // El cardio y los estiramientos van por tiempo aunque no lo haya cambiado.
    const tipo = GRUPOS[grupo].musculos.length || TIPOS[elegido].mide ? elegido : grupo === 'cardio' ? 'cardio' : 'aguante';
    e.propios.push({ id, nombre, grupo, tipo, desc: 90, p: GRUPOS[grupo].musculos.slice(0, 1), s: [], tec: [], evita: '' });
    guardar();
    dialogo.close();
    alEscoger(id);
  },
};

let repetido = false;
document.addEventListener('click', (ev) => {
  audio ??= 'AudioContext' in window ? new AudioContext() : null;
  if (audio?.state === 'suspended') audio.resume();
  const enlace = ev.target.closest('a[href^="#/"]');
  if (enlace) {
    if (enlace.hash.startsWith('#/ejercicio/')) { ui.pest = enlace.dataset.pest || 'tecnica'; ui.prAnio = 0; }
    if (enlace.closest('.tramos')) { ev.preventDefault(); const y = scrollY; cambiarPor(enlace.hash.slice(2)); scrollTo(0, Math.min(y, 0)); }
    return;
  }
  const g = ev.target.closest('#barras [data-k]');
  if (g) {
    for (const x of g.parentNode.querySelectorAll('.sel')) x.classList.remove('sel');
    g.classList.add('sel');
    $('lectura').innerHTML = V.lecturaBarra(L.porSemanas(e, Date.now(), 12, ui.barras), ui.barras, +g.dataset.k);
    return;
  }
  const b = ev.target.closest('[data-a]');
  if (!b || b.disabled) return;
  if (repetido) { repetido = false; return; }
  acciones[b.dataset.a]?.(b.dataset, b);
});

// Mantener pulsado + o - repite.
let espera, ritmo;
const soltar = () => { clearTimeout(espera); clearInterval(ritmo); };
document.addEventListener('pointerdown', (ev) => {
  repetido = false;
  soltar();
  const b = ev.target.closest('[data-v="mas"],[data-v="menos"],[data-a="numero"]');
  if (b) espera = setTimeout(() => { ritmo = setInterval(() => { repetido = true; if (b.isConnected) acciones[b.dataset.a](b.dataset); else soltar(); }, 110); }, 400);
});
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, soltar);
document.addEventListener('contextmenu', (ev) => { if (ev.target.closest('#teclado,.numero')) ev.preventDefault(); });

/* ---------- Campos y teclado físico ---------- */
document.addEventListener('focusin', (ev) => { if (ev.target.matches('.numero input, .objetivo input')) ev.target.select(); });
document.addEventListener('keydown', (ev) => {
  if (ui.tecla && !dialogo.open) {
    const v = /^\d$/.test(ev.key) ? ev.key : { ',': ',', '.': ',', Backspace: 'borrar', Enter: 'ok', '+': 'mas', '-': 'menos', ArrowUp: 'mas', ArrowDown: 'menos' }[ev.key];
    if (v) { ev.preventDefault(); return teclear(v); }
    if (ev.key === 'Escape') return cerrarTecla();
  }
  if (ev.key === 'Enter' && ev.target.matches('main input[type="text"]')) ev.target.blur();
  if (ev.target.id === 'grafica' && ['ArrowLeft', 'ArrowRight'].includes(ev.key)) {
    ev.preventDefault();
    const n = JSON.parse(ev.target.dataset.p).length;
    senalar(ev.target, +(ev.target.dataset.k ?? n - 1) + (ev.key === 'ArrowLeft' ? -1 : 1));
  }
});
document.addEventListener('input', (ev) => {
  const t = ev.target, c = t.dataset.c;
  if (c === 'escalera') $('e-ver').textContent = V.verEscalera(leerEscalera().esc);
  if (c === 'busca') refrescarLista();
  else if (c === 'busca-l') { ui.busca = t.value; $('biblioteca').innerHTML = V.biblioteca(e, ui, partes()[1], Date.now()); dibujar(vista); }
  else if (c === 'r-nombre') { rutinaAbierta().nombre = t.value.trim() || 'Rutina'; guardar(); }
});
document.addEventListener('change', (ev) => {
  const t = ev.target, d = t.dataset;
  if (d.c === 'importar') { const f = t.files[0]; t.value = ''; if (f) importar(f); }
  if (d.c === 'objetivo') {
    const x = rutinaAbierta().ejercicios[+d.i], n = L.leerNumero(t.value);
    if (n != null && (n >= 1 || d.campo === 'desc')) {
      x[d.campo] = Math.min({ series: 20, desc: 600 }[d.campo] ?? 600, Math.round(n));
      if (d.campo === 'min') x.max = Math.max(x.max, x.min);
      if (d.campo === 'max') x.min = Math.min(x.min, x.max);
    }
    guardar();
    for (const c of t.closest('.objetivo').querySelectorAll('input')) c.value = x[c.dataset.campo];
  }
});

/* ---------- Tocar la gráfica ---------- */
function senalar(svg, i) {
  const p = JSON.parse(svg.dataset.p), k = Math.min(p.length - 1, Math.max(0, i));
  for (const c of ['x1', 'x2']) $('mira').setAttribute(c, p[k].x);
  $('sel').setAttribute('cx', p[k].x);
  $('sel').setAttribute('cy', p[k].y);
  $('lectura').innerHTML = V.lectura(svg.dataset.unidad, p[k]);
  svg.dataset.k = k;
}
const apuntar = (ev) => {
  const svg = ev.target.closest?.('#grafica');
  if (!svg) return;
  const r = svg.getBoundingClientRect(), px = ((ev.clientX - r.left) / r.width) * 340, p = JSON.parse(svg.dataset.p);
  senalar(svg, p.reduce((m, q, i) => (Math.abs(q.x - px) < Math.abs(p[m].x - px) ? i : m), 0));
};
document.addEventListener('pointerdown', apuntar);
document.addEventListener('pointermove', apuntar);

pintar();

// Pide al móvil que no borre los entrenos si se queda sin espacio.
navigator.storage?.persist?.().catch(() => {});

// En el ordenador (localhost) no se activa, para ver los cambios al momento. Con ?sw se fuerza.
if ('serviceWorker' in navigator && (location.hostname !== 'localhost' || location.search.includes('sw'))) {
  const sw = navigator.serviceWorker;
  let nueva = false, habia = !!sw.controller;
  // La versión nueva entra sola, pero nunca en mitad de un entreno ni mientras se escribe.
  const ocupado = () => dialogo.open || ui.tecla || ui.editando || ['entreno', 'fin'].includes(partes()[0]) || ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
  const estrenar = () => { if (nueva && !ocupado()) { nueva = false; location.reload(); } };
  sw.addEventListener('controllerchange', () => { nueva = habia; habia = true; estrenar(); });
  addEventListener('hashchange', estrenar);
  sw.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    // Al volver a la app sin haberla cerrado, el móvil no busca cambios: se le pide.
    document.addEventListener('visibilitychange', () => { estrenar(); if (!document.hidden && navigator.onLine) r.update().catch(() => {}); });
  }).catch(console.error);
}

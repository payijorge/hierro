// Estado, guardado, navegación y botones.
import { TIPOS, GRUPOS, PROGRAMAS } from './datos.js';
import * as L from './logica.js';
import * as V from './vistas.js';
import { animar } from './figura.js';

// La app se llamó Hierro: la clave y las versiones siguen con ese nombre para no perder los entrenos.
const CLAVE = 'hierro';
const $ = (id) => document.getElementById(id);
const vista = $('vista'), dialogo = $('dialogo');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const ui = { medida: 'peso', todo: false, tecla: null, editando: null, busca: '', grupo: null, pest: 'tecnica', mes: 0, barras: 'series', rango: 7, cambios: null, hoy: [], foco: null, sel: null };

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
// La barra de arriba del móvil se tiñe del color de la pantalla.
const tinte = () => { document.querySelector('meta[name="theme-color"]').content = vista.querySelector('[data-tinte]')?.dataset.tinte ?? '#0c1a20'; };
const enPortada = (ruta) => ruta === '' && e.activa && !L.sinEstrenar(e.activa);
const guardarCarriles = () => [...vista.querySelectorAll('.carril')].map((x) => x.scrollLeft);
const ponerCarriles = (l) => vista.querySelectorAll('.carril').forEach((x, i) => { x.scrollLeft = l[i] || 0; });
function pintar() {
  // Lo que diga Ajustes; si no ha elegido, lo que diga el móvil.
  ui.mueve = e.ajustes.mover ?? !quieto.matches;
  const [ruta, id] = partes(), ahora = Date.now();
  if (ruta !== 'entreno') ui.tecla = null;
  else if (e.activa) ui.foco = V.focoDe(e.activa, ui);
  if (ruta !== 'fin') ui.cambios = null;
  if (ruta !== 'rutina') ui.editando = null;
  const v = {
    '': () => V.inicio(e, ui, ahora), entreno: () => e.activa && V.entreno(e, ui, ahora), fin: () => V.fin(e, ui, id, ahora),
    recuperacion: () => V.recuperacion(e, ahora), logros: () => V.logros(e, ahora),
    rutinas: () => V.rutinas(e), rutina: () => V.rutina(e, ui, id), programa: () => V.programa(e, id), orden: () => V.orden(e),
    progreso: () => V.progreso(e, ui, id, ahora), sesion: () => V.sesion(e, id),
    ejercicios: () => V.ejercicios(e, ui), ejercicio: () => V.ejercicio(e, ui, id), ajustes: () => V.ajustes(e, ui, ahora),
  }[ruta]?.();
  if (!v) return cambiarPor('');
  const clave = `${ruta}/${id ?? ''}`, misma = clave === rutaAnterior;
  const foco = misma && document.activeElement?.id;
  const carriles = misma ? guardarCarriles() : [];
  vista.innerHTML = v;
  ponerCarriles(carriles);
  if (ruta === 'entreno') centrarBurbuja();
  tinte();
  moverDibujos();
  $('menu').innerHTML = V.menu(ruta);
  document.body.classList.toggle('sin-menu', ['entreno', 'fin'].includes(ruta));
  $('mini').hidden = !e.activa || ruta === 'entreno' || ruta === 'fin' || enPortada(ruta);
  if (!$('mini').hidden) $('mini').innerHTML = V.miniEntreno(e, ahora);
  pintarTeclado();
  latir();
  if (foco && foco !== 'vista') $(foco)?.focus({ preventScroll: true });
  if (!misma) {
    if (ruta === 'entreno') encajar(); else scrollTo(0, alturas.get(clave) ?? 0);
    if (rutaAnterior !== null) vista.focus({ preventScroll: true });
  }
  rutaAnterior = clave;
  pantallaEncendida(ruta === 'entreno');
  if (ruta === 'ajustes') globalThis.caches?.keys().then((k) => { const n = k.map((x) => /^hierro-(\d+)$/.exec(x)?.[1]).filter(Boolean).sort((a, b) => a - b).at(-1); if (n && $('version')) $('version').textContent = `Versión ${n}`; }).catch(() => {});
}
addEventListener('hashchange', () => { navegado = true; if (dialogo.open) dialogo.close(); pintar(); });
addEventListener('scroll', () => { if (rutaAnterior !== null) alturas.set(rutaAnterior, scrollY); }, { passive: true });
const volver = () => { if (navegado) history.back(); else cambiarPor({ rutina: 'rutinas', programa: 'rutinas', orden: 'rutinas', ejercicio: 'ejercicios', sesion: 'progreso' }[partes()[0]] ?? ''); };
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
  // Si ya hay otra ventana abierta, ese aviso era de la anterior.
  dialogo.addEventListener('close', () => { if (!dialogo.open) fin(dialogo.returnValue); }, { signal: dejar.signal });
});
const preguntar = (o) => esperar(V.pregunta(o));
const confirmar = async (titulo, texto, sí, no = 'Cancelar') => (await preguntar({ titulo, texto, botones: [{ texto: sí, valor: 'si', clase: 'peligro' }, { texto: no, valor: '', clase: 'crema' }] })) === 'si';
const elegirEjercicio = (fn, grupos = []) => { alEscoger = fn; filtro = [...grupos]; abrir(V.elegir(e, filtro)); };
const refrescarLista = () => { $('resultados').innerHTML = V.resultados(e, $('busca').value, filtro); };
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
// Repinta el entreno sin moverlo de sitio.
function pintarEntreno() {
  const carriles = guardarCarriles();
  ui.foco = V.focoDe(e.activa, ui);
  vista.innerHTML = V.entreno(e, ui, Date.now());
  ponerCarriles(carriles);
  tinte();
  moverDibujos();
}
// Deja a la vista el ejercicio en el que está, en la fila de arriba.
function centrarBurbuja() {
  const b = vista.querySelector('.burbujas [aria-current]');
  if (b) b.parentNode.scrollLeft = b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2;
}
const verEjercicio = (i) => { ui.foco = i; ui.sel = null; ui.tecla = null; pintarTeclado(); pintarEntreno(); centrarBurbuja(); encajar(); };
// Baja lo justo para que se vea entero el botón de serie hecha.
const encajar = () => { const b = $('hecha'); scrollTo(0, 0); if (b) scrollTo(0, Math.max(0, Math.min(150, b.getBoundingClientRect().bottom - innerHeight + $('pie').offsetHeight + 14))); };
// Al cambiar un número solo se tocan los números: así se puede dejar pulsado + o −.
function pintarNumeros() {
  const x = e.activa.ejercicios[ui.foco], j = V.serieDe(x, ui);
  for (const c of ['kg', 'reps']) if ($('v-' + c)) $('v-' + c).textContent = V.numero(x.series[j][c] ?? sugerida(x, j)[c]);
  $('fichas').innerHTML = V.fichas(e, ui.foco, ui);
}
// Chispas de colores al acabar una serie o batir un récord. No tapan ni paran nada.
function chispas(el, colores, n = 14, lejos = 90) {
  if (quieto.matches || !el?.animate) return;
  const r = el.getBoundingClientRect(), caja = document.createElement('div');
  caja.className = 'chispas';
  caja.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
  document.body.append(caja);
  for (let k = 0; k < n; k++) {
    const p = document.createElement('i'), a = (k / n) * Math.PI * 2 + Math.random() * 0.4, d = lejos * (0.6 + Math.random() * 0.7);
    p.style.background = colores[k % colores.length];
    caja.append(p);
    p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d * 1.5}px,${Math.sin(a) * d}px) rotate(${200 * (k % 2 ? 1 : -1)}deg) scale(.4)`, opacity: 0 }], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
  }
  setTimeout(() => caja.remove(), 1100);
}
const TODOS = Object.keys(GRUPOS).map(V.colorDe);
function pintarTeclado() {
  const t = $('teclado');
  if (ui.tecla) t.innerHTML = V.teclado(e, ui);
  t.hidden = !ui.tecla;
  medirPie();
}
const sugerida = (x, j) => L.sugerencia(tipoDe(x), x, j, V.ultimasDe(e, x));

function abrirTecla(i, j, campo) {
  ui.tecla = { i, j, campo, buf: null };
  ui.foco = i;
  ui.sel = j;
  pintarEntreno();
  pintarTeclado();
  const hueco = innerHeight - $('pie').offsetHeight - 8, c = $('v-' + campo).closest('.mandos').getBoundingClientRect();
  if (c.bottom > hueco || c.top < 60) scrollBy(0, c.bottom - hueco);
}
function cerrarTecla() {
  ui.tecla = null;
  pintarTeclado();
  pintarEntreno();
}
function poner(valor, buf = null) {
  const { i, j, campo } = ui.tecla, s = e.activa.ejercicios[i].series[j];
  s[campo] = valor;
  if (valor == null) s.hecha = false;
  ui.tecla.buf = buf;
  guardar();
  pintarNumeros();
  if (buf) $('v-' + campo).textContent = buf;
}
// Un toque de + o −: lo que toque según sea barra, mancuerna, máquina...
function sumar(x, j, campo, sig) {
  const t = TIPOS[tipoDe(x)], act = x.series[j][campo] ?? sugerida(x, j)[campo];
  if (campo === 'reps') return Math.min(999, Math.max(1, (act || 0) + sig));
  return act == null ? t.inicio : Math.min(2000, Math.max(0, Math.round((act + sig * t.paso) * 100) / 100));
}
function teclear(v) {
  const { i, j, campo, buf } = ui.tecla, x = e.activa.ejercicios[i], s = x.series[j], sug = sugerida(x, j);
  if (v === 'ok') {
    if (campo === 'kg') { if (s.kg == null && sug.kg != null) s.kg = sug.kg; guardar(); return abrirTecla(i, j, 'reps'); }
    if (s.hecha) return cerrarTecla();
    return marcar(i, j);
  }
  if (v === 'discos') { const kg = s.kg ?? sug.kg; return kg ? abrir(V.discos(kg, e.ajustes.barra)) : avisar('Pon primero el peso'); }
  if (v === 'mas' || v === 'menos') return poner(sumar(x, j, campo, v === 'mas' ? 1 : -1));
  const base = v === 'borrar' ? (buf ?? L.num(s[campo] ?? sug[campo]).replace('.', '')).slice(0, -1) : (buf ?? '') + v;
  if (!(campo === 'kg' ? /^\d{0,4}(,\d{0,2})?$/ : /^\d{0,3}$/).test(base)) return;
  const n = L.leerNumero(base);
  poner(campo === 'reps' && !n ? null : n == null ? null : Math.min(2000, n), base);
}
function marcar(i, j) {
  const a = e.activa, x = a.ejercicios[i], s = x.series[j];
  if (s.hecha) { s.hecha = false; ui.sel = j; guardar(); return pintarEntreno(); }
  const sug = sugerida(x, j), kg = s.kg ?? sug.kg, reps = s.reps ?? sug.reps;
  if (kg == null) { abrirTecla(i, j, 'kg'); return avisar('¿Con cuánto peso?'); }
  Object.assign(s, { kg, reps, hecha: true });
  a.ultima = Date.now();
  navigator.vibrate?.(30);
  const tipo = tipoDe(x), antes = L.historial(e, x.ej, a.inicio).flatMap((h) => h.series);
  const record = antes.length && s.t !== 'e' && L.esRecord(tipo, s, [...antes, ...x.series.filter((y, k) => k < j && y.hecha)]);
  const quedan = a.ejercicios.some((y) => y.series.some((z) => !z.hecha));
  const sig = x.series[j + 1], seg = x.esc && sig?.t === 'e' && !sig.hecha ? x.esc.desc : s.t === 'C' ? Math.min(45, x.desc) : x.desc;
  if (e.ajustes.auto && !a.editaDe && seg && quedan) { a.descanso = { fin: Date.now() + seg * 1000, total: seg * 1000 }; $('descanso').hidden = true; }
  if (!quedan && e.ajustes.auto) a.descanso = null;
  guardar();
  ui.tecla = null;
  ui.sel = null;
  pintarTeclado();
  latir();
  const boton = $('hecha');
  chispas(boton, record ? TODOS : [V.colorDe(L.buscarEjercicio(e, x.ej).grupo), '#fff4dc'], record ? 36 : 14, record ? 170 : 80);
  pintarEntreno();
  if (record) avisar(`Récord: ${L.textoSerie(tipo, s)}`, 3200, 'oro');
}
// Marca de golpe la escalera que toca, para no andar con el móvil entre tramo y tramo.
function escaleraHecha(i) {
  const x = e.activa.ejercicios[i], j = x.series.findIndex((s) => L.esTramo(s) && !s.hecha);
  if (j < 0) return;
  if ((x.series[j].kg ?? sugerida(x, j).kg) == null) { abrirTecla(i, j, 'kg'); return avisar('¿Con cuánto peso?'); }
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
      botones: [{ texto: 'Terminar y guardar', valor: 'si', clase: 'crema' }, { texto: 'Seguir entrenando', valor: '', clase: '' }] });
    if (r !== 'si') return;
  }
  const { id, editaDe } = a, rut = e.rutinas.find((r) => r.id === a.rutinaId);
  const hoy = a.ejercicios.map(L.comoPlan);
  e = L.cerrarActiva(e, Date.now());
  guardar();
  if (editaDe) { avisar('Cambios guardados'); return cambiarPor(e.sesiones.some((s) => s.id === id) ? 'sesion/' + id : 'progreso/historial'); }
  ui.cambios = rut && firma(hoy) !== firma(rut.ejercicios) ? { id: rut.id, nombre: rut.nombre, ejercicios: hoy } : null;
  cambiarPor('fin/' + id);
  setTimeout(() => chispas(vista.querySelector('.festejo h1'), TODOS, 48, 240), 250);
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
    ...(ej.tipo === 'corporal' ? [] : [{ v: 'calentar', t: 'Añadir calentamiento', sub: 'Calcula las series según tu peso', icono: 'llama' }]),
    { v: 'nota', t: 'Nota', sub: 'Se queda para la próxima vez', icono: 'nota' },
    ...(i > 0 ? [{ v: 'subir', t: 'Subir', icono: 'arriba' }] : []), ...(i < n - 1 ? [{ v: 'bajar', t: 'Bajar', icono: 'abajo' }] : []),
    { v: 'quitar', t: 'Quitar del entreno', icono: 'quitar', clase: 'peligro' }]));
  if (v === 'como') { ui.pest = 'tecnica'; ir('ejercicio/' + encodeURIComponent(x.ej)); }
  if (v === 'nota') await editarNota(x.ej);
  if (v === 'subir' || v === 'bajar') { moverEn(a.ejercicios, i, v === 'subir' ? -1 : 1); ui.foco = i + (v === 'subir' ? -1 : 1); cambio(); }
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
    ui.foco = ui.sel = null;
    cambio();
  }
  if (v === 'cambiar') elegirEjercicio((id) => {
    const nuevo = L.nuevoEnActiva({ ej: id, series: Math.max(1, L.cuentan(x.series.filter((s) => !s.hecha))), min: x.min, max: x.max, desc: x.desc, esc: x.esc });
    // Lo ya hecho se conserva con su nombre; el nuevo ocupa las series que faltaban.
    x.series = x.series.filter((s) => s.hecha);
    const donde = x.series.length ? i + 1 : i;
    a.ejercicios.splice(donde, x.series.length ? 0 : 1, nuevo);
    ui.foco = donde;
    ui.sel = null;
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
    botones: [{ texto: 'Usar la copia', valor: 'si', clase: 'crema' }, { texto: 'Cancelar', valor: '', clase: '' }] });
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
  ui.tecla = ui.foco = ui.sel = null;
  ui.hoy = [];
  guardar();
  alturas.delete('entreno/');
  ir('entreno');
  navigator.storage?.persist?.().catch(() => {});
};
const musculosElegidos = () => [...(dialogo.open ? dialogo : vista).querySelectorAll('.muro [aria-pressed="true"]')].map((b) => b.dataset.v);
const anadirHoy = () => elegirEjercicio((id) => { e.activa.ejercicios.push(L.nuevoEnActiva(L.comoUltima(e, id))); guardar(); verEjercicio(e.activa.ejercicios.length - 1); }, e.activa.grupos);

const acciones = {
  volver,
  empezar: (d) => empezar(L.nuevaActiva(e.rutinas.find((r) => r.id === d.id), Date.now())),
  musculo: (d, b) => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    const g = musculosElegidos(), boton = (dialogo.open ? dialogo : vista).querySelector('#que-si');
    if (!dialogo.open) ui.hoy = g;
    navigator.vibrate?.(15);
    boton.outerHTML = V.botonQue(g, dialogo.open);
  },
  'empezar-hoy': () => {
    const g = musculosElegidos();
    // La lista se abre ya en la pantalla del entreno: al cambiar de pantalla se cierran las ventanas.
    addEventListener('hashchange', anadirHoy, { once: true });
    empezar(L.nuevaLibre(g, Date.now()));
  },
  'que-hoy': () => abrir(V.queEntrenas(e, Date.now(), e.activa.grupos)),
  'cambiar-hoy': () => { const g = musculosElegidos(); dialogo.close(); Object.assign(e.activa, { grupos: g, nombre: L.nombreDe(g) }); cambio(); },
  'hacer-rutina': (d) => {
    const s = e.sesiones.find((x) => x.id === d.id), id = 'r' + Date.now();
    e.rutinas.push({ id, nombre: s.nombre, lema: '', ejercicios: s.ejercicios.map(L.comoPlan) });
    s.rutinaId = id;
    cambio();
    avisar('Guardada en Rutinas');
  },
  foco: (d) => verEjercicio(+d.i),
  'ver-serie': (d) => { ui.sel = +d.j; ui.tecla = null; pintarTeclado(); pintarEntreno(); },
  'cerrar-serie': () => { ui.sel = null; ui.tecla = null; pintarTeclado(); pintarEntreno(); },
  paso: (d) => {
    const x = e.activa.ejercicios[ui.foco], j = V.serieDe(x, ui);
    if (ui.tecla) ui.tecla.buf = null;
    x.series[j][d.campo] = sumar(x, j, d.campo, +d.s);
    guardar();
    pintarNumeros();
  },
  celda: (d) => abrirTecla(+d.i, +d.j, d.campo),
  tecla: (d) => teclear(d.v),
  'cerrar-teclado': cerrarTecla,
  visto: (d) => marcar(+d.i, +d.j),
  'menu-serie': async (d) => {
    const x = e.activa.ejercicios[+d.i], s = x.series[+d.j];
    const tramo = L.esTramo(s), v = await esperar(V.opciones(tramo ? `Tramo ${L.posicionTramo(x.series, +d.j) + 1} de la escalera` : `Serie ${+d.j + 1}`, tramo ? [{ v: 'borrar', t: 'Borrar tramo', icono: 'quitar', clase: 'peligro' }] : [
      { v: 'N', t: 'Normal', letra: 'N', activa: s.t === 'N' }, { v: 'C', t: 'Calentamiento', sub: 'No cuenta para récords ni volumen de trabajo', letra: 'C', activa: s.t === 'C' },
      { v: 'D', t: 'Descendente', sub: 'Bajas el peso y sigues sin descansar', letra: 'D', activa: s.t === 'D' }, { v: 'F', t: 'Al fallo', sub: 'Hasta no poder hacer otra', letra: 'F', activa: s.t === 'F' },
      { v: 'borrar', t: 'Borrar serie', icono: 'quitar', clase: 'peligro' }]));
    if (!v) return;
    if (v === 'borrar') { x.series.splice(+d.j, 1); if (s.t === 'E' && x.series[+d.j]?.t === 'e') x.series[+d.j].t = 'E'; ui.sel = null; } else s.t = v;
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
    ui.tecla = ui.sel = null;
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
  'otra-serie': (d) => { const x = e.activa.ejercicios[+d.i]; if (x.series.length < 60) L.anadirSerie(x); ui.sel = null; guardar(); pintarEntreno(); },
  'anadir-activa': anadirHoy,
  terminar, descartar,
  'guardar-cambios': () => { const r = e.rutinas.find((x) => x.id === ui.cambios.id); if (r) r.ejercicios = ui.cambios.ejercicios; ui.cambios = null; cambio(); avisar('Rutina actualizada'); },

  'orden-mover': (d) => { moverEn(e.rotacion, +d.i, +d.s); nuevoOrden(); },
  'orden-quitar': (d) => { e.rotacion.splice(+d.i, 1); nuevoOrden(); },
  'orden-anadir': (d) => { e.rotacion.push(d.id); nuevoOrden(); avisar('Añadida al final'); },
  'usar-programa': async (d) => {
    const p = PROGRAMAS.find((x) => x.id === d.id);
    const r = await preguntar({ titulo: `¿Usar «${p.nombre}»?`, texto: 'Cambia el orden de tus entrenos y añade las rutinas que falten. Las que ya tienes no se tocan.',
      botones: [{ texto: 'Usar', valor: 'si', clase: 'crema' }, { texto: 'Cancelar', valor: '', clase: '' }] });
    if (r !== 'si') return;
    for (const x of p.rutinas) if (p.orden.includes(x.id) && !e.rutinas.some((y) => y.id === x.id)) e.rutinas.push(structuredClone(x));
    e.rotacion = [...p.orden];
    e.cola = [...p.orden];
    guardar();
    cambiarPor('');
    avisar(`Listo: ${p.nombre}`);
  },
  'nueva-rutina': () => { const id = 'r' + Date.now(); e.rutinas.push({ id, nombre: 'Rutina nueva', lema: '', ejercicios: [] }); guardar(); ui.editando = id; ir('rutina/' + id); },
  'editar-rutina': () => { ui.editando = ui.editando ? null : partes()[1]; pintar(); scrollTo(0, 0); },
  'rej-mover': (d) => { moverEn(rutinaAbierta().ejercicios, +d.i, +d.s); cambio(); },
  'rej-quitar': (d) => { rutinaAbierta().ejercicios.splice(+d.i, 1); cambio(); },
  'rej-anadir': () => { const r = rutinaAbierta(); elegirEjercicio((id) => { r.ejercicios.push({ ej: id, series: 3, min: 8, max: 12, desc: L.buscarEjercicio(e, id).desc }); cambio(); }); },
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
  pest: (d) => { ui.pest = d.v; pintar(); },
  todo: () => { ui.todo = true; pintar(); },
  corregir: (d) => {
    if (e.activa) return avisar('Termina antes el entreno que tienes abierto');
    e.activa = L.editarSesion(e.sesiones.find((x) => x.id === d.id));
    ui.foco = 0;
    ui.sel = null;
    guardar();
    cambiarPor('entreno');
  },
  'borrar-sesion': async (d) => {
    if (!await confirmar('¿Borrar este entreno?', 'También desaparece de tu progreso.', 'Borrar entreno', 'Dejarlo')) return;
    e.sesiones = e.sesiones.filter((s) => s.id !== d.id);
    guardar();
    cambiarPor('progreso/historial');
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
  opcion: (d) => dialogo.close(d.v),
  filtro: (d, b) => { filtro = filtro.includes(d.v) ? filtro.filter((g) => g !== d.v) : [...filtro, d.v]; b.setAttribute('aria-pressed', filtro.includes(d.v)); refrescarLista(); },
  escoger: (d) => { dialogo.close(); alEscoger(d.id); },
  'crear-ejercicio': () => abrir(V.crear($('busca').value.trim(), filtro[0])),
  'guardar-ejercicio': () => {
    const nombre = $('c-nombre').value.trim(), grupo = $('c-grupo').value;
    if (!nombre) return $('c-nombre').focus();
    const id = 'p' + Date.now();
    e.propios.push({ id, nombre, grupo, tipo: $('c-tipo').value, desc: 90, p: [GRUPOS[grupo].musculos[0]], s: [], tec: [], evita: '' });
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
    if (enlace.hash.startsWith('#/ejercicio/')) ui.pest = enlace.dataset.pest || 'tecnica';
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
  const b = ev.target.closest('[data-v="mas"],[data-v="menos"],[data-a="numero"],[data-a="paso"]');
  if (b) espera = setTimeout(() => { ritmo = setInterval(() => { repetido = true; if (b.isConnected) acciones[b.dataset.a](b.dataset); else soltar(); }, 110); }, 400);
});
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, soltar);
document.addEventListener('contextmenu', (ev) => { if (ev.target.closest('#teclado,.numero,.mandos')) ev.preventDefault(); });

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
  else if (c === 'busca-l') { ui.busca = t.value; $('biblioteca').innerHTML = V.biblioteca(e, ui); }
  else if (c === 'r-nombre') { rutinaAbierta().nombre = t.value.trim() || 'Rutina'; guardar(); }
});
document.addEventListener('change', (ev) => {
  const t = ev.target, d = t.dataset;
  if (d.c === 'importar') { const f = t.files[0]; t.value = ''; if (f) importar(f); }
  if (d.c === 'objetivo') {
    const x = rutinaAbierta().ejercicios[+d.i], n = L.leerNumero(t.value);
    if (n != null && (n >= 1 || d.campo === 'desc')) {
      x[d.campo] = Math.min({ series: 20, desc: 600 }[d.campo] ?? 100, Math.round(n));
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

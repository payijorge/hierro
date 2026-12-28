// Pantallas. Cada función recibe el estado y devuelve HTML; no cambia nada.
import { TIPOS, GRUPOS, MUSCULOS, PROGRAMAS, RANGOS } from './datos.js';
import * as L from './logica.js';
import { cuerpo, zona } from './cuerpo.js';
import { figura, fase } from './figura.js';

/* ---------- HTML seguro: todo lo que se inserta se escapa salvo otro html`` ---------- */
class Crudo { constructor(s) { this.s = s; } toString() { return this.s; } }
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const meter = (x) => {
  if (x == null || x === false || x === true) return '';
  if (x instanceof Crudo) return x.s;
  if (Array.isArray(x)) return x.map(meter).join('');
  return String(x).replace(/[&<>"']/g, (c) => ESC[c]);
};
export const html = (t, ...v) => new Crudo(t.reduce((a, s, i) => a + s + (i < v.length ? meter(v[i]) : ''), ''));
const crudo = (s) => new Crudo(s);
const si = (c, t) => c && crudo(t);

const trazo = (d, c = '') => crudo(`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
export const IC = {
  mas: trazo('M12 5v14M5 12h14'), menos: trazo('M5 12h14'), hecho: trazo('M5 12.5l4.5 4.5L19 7.5'),
  atras: trazo('M15 5l-7 7 7 7'), sigue: trazo('M9 5l7 7-7 7'), arriba: trazo('M6 14l6-6 6 6'), abajo: trazo('M6 10l6 6 6-6'),
  quitar: trazo('M6 6l12 12M18 6L6 18'), ajustes: trazo('M10.1 5.2L10.4 2.5L13.6 2.5L13.9 5.2L15.5 5.8L17.5 4.2L19.8 6.5L18.2 8.5L18.8 10.1L21.5 10.4L21.5 13.6L18.8 13.9L18.2 15.5L19.8 17.5L17.5 19.8L15.5 18.2L13.9 18.8L13.6 21.5L10.4 21.5L10.1 18.8L8.5 18.2L6.5 19.8L4.2 17.5L5.8 15.5L5.2 13.9L2.5 13.6L2.5 10.4L5.2 10.1L5.8 8.5L4.2 6.5L6.5 4.2L8.5 5.8ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'), puntos: trazo('M12 5.500v.01M12 12v.01M12 18.500v.01', 'gordo'),
  inicio: trazo('M4 11l8-7 8 7v8.500a.5.5 0 0 1-.5.5H15v-6H9v6H4.500a.5.5 0 0 1-.5-.5z'), rutinas: trazo('M9 4h6v3H9zM9 5.500H6V20h12V5.500h-3M9 12h6M9 16h4'),
  progreso: trazo('M4 20V13M10 20V8M16 20v-9M22 20H2M20 20V4'), pesa: trazo('M2.500 12h19M6 7v10M9 5v14M15 5v14M18 7v10'),
  llama: trazo('M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.500-6.500C10 9 11 9 12 3z'), trofeo: trazo('M7 4h10v5a5 5 0 0 1-10 0zM7 5H3.500c0 3.500 1.500 5 4 5M17 5h3.500c0 3.500-1.500 5-4 5M12 14v4M8 20h8'),
  reloj: trazo('M12 8v5l3 2M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9.500 2h5'), borrar: trazo('M9 5h11v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5'),
  uno: trazo('M12 4v16M17 8l4 4-4 4M21 12h-6M7 9v6'), escalera: trazo('M3 20h5v-5h5v-5h5V5h3'),
  nota: trazo('M5 4h14v11l-5 5H5zM14 20v-5h5'), cambiar: trazo('M4 8h14l-3-3M20 16H6l3 3'), lupa: trazo('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500'),
};

const fmt = (o) => new Intl.DateTimeFormat('es-ES', o);
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const fechaLarga = (ms) => mayus(fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(ms));
const fechaCorta = (ms) => fmt({ day: 'numeric', month: 'short' }).format(ms).replace('.', '');
const nombreMes = (ms) => mayus(fmt({ month: 'long', year: 'numeric' }).format(ms).replace(' de ', ' '));
const plural = (n, uno, varios) => `${L.num(n)} ${n === 1 ? uno : varios}`;

/* ---------- Color: cada músculo tiene el suyo y tiñe todo lo que toca ---------- */
const CREMA = '#fff4dc';
export const colorDe = (g) => GRUPOS[g]?.color ?? CREMA;
// style con el color del músculo; dentro se usa como var(--c) y var(--f).
const tono = (g) => GRUPOS[g] && crudo(`style="--c:${GRUPOS[g].color};--f:${GRUPOS[g].fuerte}"`);
// Varios músculos a la vez: franjas de sus colores, sin mezclarlos.
const franjas = (gs, max = 3) => {
  const c = gs.slice(0, max).map(colorDe), n = c.length;
  return crudo(`style="--c:${c[0] ?? CREMA};--franjas:${n ? `linear-gradient(105deg,${c.map((x, i) => `${x} ${Math.round((i / n) * 100)}% ${Math.round(((i + 1) / n) * 100)}%`).join()})` : `linear-gradient(${CREMA},${CREMA})`}"`);
};
const mini = (ej, k) => html`<span class="mini" ${tono(ej.grupo)}>${crudo(figura(ej, k))}</span>`;
const rueda = () => html`<a class="redondo rueda" href="#/ajustes" aria-label="Ajustes">${IC.ajustes}</a>`;
// Las pantallas del menú de abajo no llevan flecha de volver y sí la rueda de ajustes.
const cab = (titulo, extra, volver = true) => html`<header class="cab ${volver ? '' : 'raiz'}">${volver && html`<button class="redondo" data-a="volver" aria-label="Volver">${IC.atras}</button>`}<h1>${titulo}</h1>${extra}${!volver && rueda()}</header>`;
const chips = (accion, lista, activo, rotulo) => html`<div class="chips" role="group" aria-label="${rotulo}">${lista.map(([v, t]) => html`<button data-a="${accion}" data-v="${String(v)}" aria-pressed="${String(String(v) === String(activo))}">${t}</button>`)}</div>`;
const ejs = (r) => (r.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios');
const mapa = (series, o) => crudo(cuerpo(L.calorDe(series), o));
const leyenda = (gs) => html`<ul class="leyenda">${Object.keys(GRUPOS).filter((g) => gs.includes(g)).map((g) => html`<li ${tono(g)}>${GRUPOS[g].nombre}</li>`)}</ul>`;

function emblema(rango, nivel, tam = 44) {
  const id = 'r' + rango.nombre;
  return crudo(`<svg class="emblema" width="${tam}" height="${tam}" viewBox="0 0 100 100" role="img" aria-label="Nivel ${nivel}, rango ${rango.nombre}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${rango.a}"/><stop offset="1" stop-color="${rango.b}"/></linearGradient><linearGradient id="${id}b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${rango.a}"/><stop offset="1" stop-color="${rango.b}"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${id})"/><circle cx="50" cy="50" r="40" fill="url(#${id}b)"/><circle cx="50" cy="50" r="33" fill="#0c1a20"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="50" cy="6" r="2.200" fill="#0c1a20" opacity=".55" transform="rotate(${a} 50 50)"/>`).join('')}<text x="50" y="51" fill="${rango.a}">${nivel}</text></svg>`);
}

const PADRE = { recuperacion: '', logros: '', rutina: 'rutinas', programa: 'rutinas', orden: 'rutinas', ejercicio: 'ejercicios', sesion: 'progreso' };
export const menu = (ruta) => {
  const en = PADRE[ruta] ?? ruta;
  return html`${[['', 'Entrenar', IC.pesa], ['ejercicios', 'Ejercicios', IC.lupa], ['rutinas', 'Rutinas', IC.rutinas], ['progreso', 'Progreso', IC.progreso]].map(([r, n, i]) => html`<a href="#/${r}" ${si(en === r, 'aria-current="page"')}>${i}<span>${n}</span></a>`)}`;
};

/* ---------- Inicio ---------- */
// El muro de músculos: se toca lo que se va a entrenar.
function muro(e, ahora, elegidos) {
  const f = L.fatiga(e, ahora), u = L.ultimaDeGrupo(e);
  return html`<div class="muro" role="group" aria-label="Músculos de hoy">${Object.entries(GRUPOS).map(([g, x]) => {
    const cansado = L.descansado(f, x.musculos) < 50;
    return html`<button class="g-${g}" data-a="musculo" data-v="${g}" aria-pressed="${String(elegidos.includes(g))}" ${tono(g)}>${crudo(zona(g))}<b>${x.nombre}</b><small>${cansado ? 'Cansado' : u[g] ? L.haceCuanto(u[g], ahora) : 'Sin estrenar'}</small><i class="marca-si">${IC.hecho}</i></button>`;
  })}</div>`;
}
export const botonQue = (g, cambiando) => html`<button class="boton grande ${g.length || cambiando ? 'franjas' : ''}" id="que-si" data-a="${cambiando ? 'cambiar-hoy' : 'empezar-hoy'}" ${franjas(g)}>${cambiando ? 'Guardar' : g.length ? `Empezar ${L.nombreDe(g).toLowerCase()}` : 'Empezar sin elegir'}${!cambiando && g.length > 0 && IC.sigue}</button>`;

function frase(e, ahora) {
  if (!e.sesiones.length) return 'Toca los músculos que vayas a hacer y empieza.';
  if (e.sesiones.some((s) => !L.diasEntre(s.inicio, ahora))) return 'Hoy ya has entrenado. Si quieres más, aquí estoy.';
  const [g, t] = Object.entries(L.ultimaDeGrupo(e)).filter(([, x]) => L.diasEntre(x, ahora) <= 45).sort((a, b) => a[1] - b[1])[0] ?? [];
  const d = g && L.diasEntre(t, ahora);
  return d >= 3 ? `Lo que más espera: ${GRUPOS[g].nombre.toLowerCase()}, ${d} días.` : 'Toca lo que vayas a hacer. Puedes elegir varios.';
}
export function inicio(e, ui, ahora) {
  const c = L.carrera(e, ahora), r = L.racha(e, ahora);
  const a = e.activa && !L.sinEstrenar(e.activa) ? e.activa : null;
  const f = L.fatiga(e, ahora), semana = L.sesionesDeSemana(e, ahora), lunes = L.inicioSemana(ahora);
  const ult = [...e.sesiones].sort((x, y) => y.inicio - x.inicio)[0];
  const calientes = Object.entries(f).filter(([, v]) => v > 0.05).sort((x, y) => y[1] - x[1]);
  const pesos = L.tendencia(e.pesos);
  const pide = e.sesiones.length >= 8 && (!e.ultimaCopia || L.diasEntre(e.ultimaCopia, ahora) >= 30);
  const series = a && a.ejercicios.reduce((n, x) => n + x.series.length, 0);
  return html`
    <header class="arriba">
      <a class="nivel" href="#/logros">${emblema(c.rango, c.nivel)}<span><b>${c.rango.nombre}</b><i class="barra"><i style="width:${Math.round((c.tiene / c.pide) * 100)}%"></i></i></span></a>
      <a class="racha ${r ? 'viva' : ''}" href="#/logros" aria-label="Racha: ${plural(r, 'semana', 'semanas')}">${IC.llama}<b>${r}</b></a>
      ${rueda()}
    </header>
    ${a ? html`<a class="seguir" href="#/entreno" ${franjas(L.gruposHechos(e, a.ejercicios))}>
      <small>Lo tienes a medias</small><h1>${a.nombre}</h1>
      <span class="tira">${a.ejercicios.slice(0, 5).map((x) => mini(L.buscarEjercicio(e, x.ej)))}</span>
      <i class="barra"><i style="width:${series ? Math.round((L.hechasDe(a) / series) * 100) : 0}%"></i></i>
      <span class="boton">Seguir entrenando${IC.sigue}</span></a>`
      : html`<div class="saludo"><h1>¿Qué toca hoy?</h1><p>${frase(e, ahora)}</p></div>${muro(e, ahora, ui.hoy)}${botonQue(ui.hoy)}`}
    <section class="tarjeta">
      <div class="titulo"><h2>Esta semana</h2><span class="dato"><b>${semana.length}</b> de ${e.ajustes.meta} entrenos</span></div>
      <ol class="semana">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => {
        const t = L.sumarDias(lunes, i), h = semana.filter((s) => L.inicioDia(s.inicio) === t), hoy = L.inicioDia(ahora) === t;
        return html`<li class="${hoy ? 'hoy' : ''}"><span>${d}</span>${h.length ? html`<a class="franjas" href="#/sesion/${h[0].id}" ${franjas(L.gruposHechos(e, h.flatMap((s) => s.ejercicios)))} aria-label="${fechaLarga(t)}: ${h[0].nombre}">${new Date(t).getDate()}</a>` : html`<i>${new Date(t).getDate()}</i>`}</li>`;
      })}</ol></section>
    <div class="duo">
      <a class="tarjeta" href="#/recuperacion"><h2>Tu cuerpo</h2>${crudo(cuerpo(f))}<p>${calientes.length && calientes[0][1] > 0.3 ? html`<b>${MUSCULOS[calientes[0][0]].nombre}</b>, lo más cansado` : 'Descansado del todo'}</p></a>
      <a class="tarjeta" href="#/progreso/cuerpo"><h2>Tu peso</h2>${pesos.length ? html`<p class="kilos"><b>${L.num(pesos.at(-1).media, 1)}</b> kg</p>${chispa(pesos.map((p) => p.media))}<p>Tendencia</p>` : html`<p class="kilos"><b>?</b></p><p>Apúntalo y verás si bajas de verdad</p>`}</a>
    </div>
    ${ult && html`<section><div class="titulo"><h2>Lo último que hiciste</h2></div>${tarjetaSesion(e, ult, ahora)}</section>`}
    ${pide && html`<p class="recuerdo">Tus datos solo están en este móvil. <a href="#/ajustes">Guarda una copia</a></p>`}`;
}

export const miniEntreno = (e, ahora) => html`<a class="franjas" href="#/entreno" ${franjas(e.activa.ejercicios.length ? L.gruposHechos(e, e.activa.ejercicios) : e.activa.grupos ?? [])}><span class="crece"><b>${e.activa.nombre}</b><small><span id="reloj-mini">${e.activa.editaDe ? 'Corrigiendo' : L.crono(ahora - e.activa.inicio)}</span>, ${plural(L.hechasDe(e.activa), 'serie', 'series')}</small></span><b>Volver</b>${IC.arriba}</a>`;

function tarjetaSesion(e, s, ahora) {
  const r = L.resumen(e, s), d = new Date(s.inicio);
  return html`<a class="tarjeta sesion" href="#/sesion/${s.id}">
    <span class="sello franjas" ${franjas(L.gruposHechos(e, s.ejercicios))}><b>${d.getDate()}</b><small>${fmt({ month: 'short' }).format(d).replace('.', '')}</small></span>
    <span class="crece"><h3>${s.nombre}</h3><small>${mayus(L.haceCuanto(s.inicio, ahora))}, ${L.duracion(r.ms)}</small><small>${plural(r.series, 'serie', 'series')}, ${L.num(r.kilos, 0)} kg</small></span>
    ${r.records.length > 0 && html`<span class="medalla" aria-label="${plural(r.records.length, 'récord', 'récords')}">${IC.trofeo}${r.records.length}</span>`}</a>`;
}

export function recuperacion(e, ahora) {
  const f = L.fatiga(e, ahora);
  const g = Object.entries(GRUPOS).map(([k, x]) => [k, x, L.descansado(f, x.musculos)]).sort((a, b) => a[2] - b[2]);
  return html`${cab('Tu cuerpo')}
    <p class="entrada">Cada músculo se enciende de su color cuando lo entrenas y se va apagando según descansa.</p>
    <div class="mapa-grande">${crudo(cuerpo(f, { etiqueta: 'Mapa de músculos cansados' }))}</div>
    <ul class="depositos">${g.map(([k, x, d]) => html`<li ${tono(k)}><b>${x.nombre}</b><i class="barra"><i style="width:${d}%"></i></i><span>${d >= 90 ? 'Listo' : d >= 50 ? 'Casi listo' : 'Cansado'}</span></li>`)}</ul>
    <p class="nota">Es una estimación según las series que has hecho y las horas que han pasado. Si algo te duele, hazte caso a ti.</p>`;
}

/* ---------- Entreno en marcha ---------- */
const PISTA = {
  primera: () => 'Primera vez: empieza con un peso que controles.',
  repetir: (x) => `Repite peso y saca una repetición más. Con ${x.max} en todas, subes.`,
  subir: (x, p) => `Hoy sube a ${L.num(p.series[0].kg)} kg: llegaste a ${x.max} en todas.`,
  escalera: (x, p) => (!p.series.length ? 'Primera escalera: pon un peso con el que te salgan unas 12 seguidas.' : p.series[0].kg ? `La última vez, con ${L.num(p.series[0].kg)} kg. Si te sobró, sube un poco.` : `Si la última vez te sobró, llega hasta ${Math.max(x.esc.de, x.esc.a) + 1}.`),
  lastre: (x) => `Llegaste a ${x.max} en todas: haz más o añade lastre.`,
};
// Las escaleras se comparan con escaleras y lo normal con lo normal.
export const ultimasDe = (e, x) => L.historial(e, x.ej, e.activa.inicio).filter((h) => h.series.some(L.esTramo) === !!x.esc).at(-1)?.series ?? [];
const textoEsc = (c) => `de ${c.de} a ${c.a}`;

const botonUni = (ej, accion, i) => L.admiteUni(ej) && html`<button class="lado" data-a="${accion}" data-i="${i}" aria-pressed="${String(!!ej.uni)}">${IC.uno}Unilateral</button>`;
const botonEsc = (x, accion, i) => html`<button class="lado" data-a="${accion}" data-i="${i}" aria-pressed="${String(!!x.esc)}">${IC.escalera}Escalera</button>`;

// Qué ejercicio y qué serie se están viendo. Sin elegir nada, lo primero que falte.
export function focoDe(a, ui) {
  if (a.ejercicios[ui.foco]) return ui.foco;
  const k = a.ejercicios.findIndex((x) => !x.series.length || x.series.some((s) => !s.hecha));
  return k < 0 ? a.ejercicios.length - 1 : k;
}
export const serieDe = (x, ui) => (x.series[ui.sel] ? ui.sel : x.series.findIndex((s) => !s.hecha));
const nombreSerie = (x, j) => {
  const s = x.series[j], hasta = x.series.slice(0, j + 1);
  if (s.t === 'C') return html`Calentamiento`;
  if (L.esTramo(s)) return html`Tramo ${L.posicionTramo(x.series, j) + 1} <span>de ${L.tramosDe(x.esc ?? { de: 1, a: 1 }).length}</span>`;
  return html`Serie ${L.cuentan(hasta)} <span>de ${L.cuentan(x.series)}</span>`;
};
const valorDe = (e, x, j, campo) => x.series[j][campo] ?? L.sugerencia(L.buscarEjercicio(e, x.ej).tipo, x, j, ultimasDe(e, x))[campo];
export const numero = (v) => (v == null ? '?' : L.num(v));

// Las series en fichas: de un vistazo se ve lo hecho y lo que falta. Tocar una la abre.
export function fichas(e, i, ui) {
  const x = e.activa.ejercicios[i], ej = L.buscarEjercicio(e, x.ej), sel = serieDe(x, ui);
  const todas = L.historial(e, x.ej, e.activa.inicio).flatMap((h) => h.series);
  return html`${x.series.map((s, j) => {
    const rec = s.hecha && s.t !== 'e' && L.esRecord(ej.tipo, s, [...todas, ...(todas.length ? x.series.slice(0, j).filter((y) => y.hecha) : [])]);
    const n = L.esTramo(s) ? L.posicionTramo(x.series, j) + 1 : s.t === 'N' ? L.cuentan(x.series.slice(0, j + 1)) : s.t;
    const reps = s.reps ?? valorDe(e, x, j, 'reps');
    return html`<li class="${L.esTramo(s) ? 'tramo' : ''} ${s.t === 'E' ? 'abre' : ''}" ${L.esTramo(s) && crudo(`style="--n:${Math.min(6, L.posicionTramo(x.series, j))}"`)}><button data-a="ver-serie" data-j="${j}" class="${s.hecha ? 'hecha' : ''} ${j === sel ? 'sel' : ''}" aria-label="${L.TIPOS_SERIE[s.t]} ${n}, ${s.hecha ? `hecha: ${L.textoSerie(ej.tipo, s)}` : 'sin hacer'}${rec ? ', récord' : ''}">${s.hecha ? html`<b>${L.esTramo(s) || (ej.tipo === 'corporal' && !s.kg) ? s.reps : `${L.num(s.kg)}×${s.reps}`}</b>` : html`<b>${L.esTramo(s) ? reps : n}</b>`}${rec && html`<i class="copa">${IC.trofeo}</i>`}</button></li>`;
  })}<li><button class="mas" data-a="otra-serie" data-i="${i}" aria-label="${x.esc ? 'Añadir otra escalera' : 'Añadir serie'}">${IC.mas}</button></li>`;
}

function panel(e, x, i, ui) {
  const a = e.activa, ej = L.buscarEjercicio(e, x.ej), j = serieDe(x, ui);
  const lista = html`<ol class="fichas" id="fichas">${fichas(e, i, ui)}</ol>`;
  if (j < 0) {
    const k = a.ejercicios.findIndex((y, n) => n !== i && y.series.some((s) => !s.hecha)), sig = k >= 0 && L.buscarEjercicio(e, a.ejercicios[k].ej);
    return html`<section class="panel" id="panel">${lista}
      ${a.editaDe ? html`<p class="nota centro">Toca una serie para corregirla.</p>` : x.series.length ? html`<p class="conseguido">${IC.hecho}Ejercicio hecho</p>` : html`<p class="nota centro">Añade una serie con el botón +.</p>`}
      ${sig ? html`<button class="boton grande color" data-a="foco" data-i="${k}" ${tono(sig.grupo)}><span><small>Siguiente</small>${sig.nombre}</span>${IC.sigue}</button>`
        : html`<button class="boton grande ${a.editaDe ? '' : 'color'}" data-a="anadir-activa">${IC.mas}Añadir otro ejercicio</button>${!a.editaDe && html`<button class="boton" data-a="terminar">Terminar entreno</button>`}`}</section>`;
  }
  const s = x.series[j], ultimas = ultimasDe(e, x), ant = s.t === 'C' ? null : L.efectivas(ultimas)[L.efectivas(x.series.slice(0, j + 1)).length - 1];
  const mando = (campo, unidad, rot) => {
    const sel = ui.tecla?.campo === campo;
    return html`<div class="mando"><button class="cifra ${sel ? 'sel' : ''}" data-a="celda" data-i="${i}" data-j="${j}" data-campo="${campo}" aria-label="${rot}: ${numero(valorDe(e, x, j, campo))}. Escribir"><b id="v-${campo}">${numero(valorDe(e, x, j, campo))}</b><small>${unidad}</small></button>
      <span class="masmenos"><button data-a="paso" data-campo="${campo}" data-s="-1" aria-label="Menos ${rot.toLowerCase()}">${IC.menos}</button><button data-a="paso" data-campo="${campo}" data-s="1" aria-label="Más ${rot.toLowerCase()}">${IC.mas}</button></span></div>`;
  };
  return html`<section class="panel" id="panel">${lista}
    <div class="titulo"><div><h2>${nombreSerie(x, j)}</h2>${ant && html`<small>La última vez: <b>${L.textoSerie(ej.tipo, ant)}</b></small>`}</div><button class="lado" data-a="menu-serie" data-i="${i}" data-j="${j}">${L.esTramo(s) ? 'Opciones' : L.TIPOS_SERIE[s.t]}${IC.abajo}</button></div>
    <div class="mandos">${mando('kg', ej.tipo === 'corporal' ? 'kg añadidos' : 'kg', 'Peso')}${mando('reps', ej.uni ? `rep. por ${L.miembroDe(ej)}` : 'repeticiones', 'Repeticiones')}</div>
    ${s.hecha ? html`<div class="par"><button class="boton grande color" data-a="cerrar-serie">Vale</button><button class="boton grande" data-a="visto" data-i="${i}" data-j="${j}">Desmarcar</button></div>`
      : html`<button class="boton grande color" id="hecha" data-a="visto" data-i="${i}" data-j="${j}">${IC.hecho}${L.esTramo(s) ? 'Tramo hecho' : 'Serie hecha'}</button>
      ${L.esTramo(s) && html`<button class="boton" data-a="escalera-hecha" data-i="${i}">Escalera entera hecha</button>`}`}</section>`;
}

export const cifrasEntreno = (e, ahora) => {
  const a = e.activa, h = a.ejercicios.reduce((n, x) => n + L.cuentan(x.series.filter((s) => s.hecha)), 0), t = a.ejercicios.reduce((n, x) => n + L.cuentan(x.series), 0);
  return html`<span id="reloj">${a.editaDe ? L.duracion(a.fin - a.inicio) : L.crono(ahora - a.inicio)}</span>${t > 0 && html`, ${h} de ${plural(t, 'serie', 'series')}`}`;
};
export function entreno(e, ui, ahora) {
  const a = e.activa, i = focoDe(a, ui), x = a.ejercicios[i], ej = x && L.buscarEjercicio(e, x.ej), g = ej?.grupo ?? a.grupos?.[0];
  const p = x && L.propuesta(ej.tipo, { ...x, series: x.objetivo }, ultimasDe(e, x));
  return html`<div class="tenido" ${tono(g)}><div class="escenario" data-tinte="${colorDe(g)}">
      <header class="cab"><button class="redondo" data-a="volver" aria-label="Minimizar entreno">${IC.abajo}</button><div class="crece"><h1>${a.nombre}</h1><small id="cifras">${cifrasEntreno(e, ahora)}</small></div><button class="boton mini-b" data-a="terminar">${a.editaDe ? 'Guardar' : 'Terminar'}</button></header>
      ${x && html`<nav class="carril burbujas" aria-label="Ejercicios de hoy">${a.ejercicios.map((y, k) => {
        const o = L.buscarEjercicio(e, y.ej), h = y.series.filter((s) => s.hecha).length, n = y.series.length, listo = n > 0 && h === n;
        return html`<button data-a="foco" data-i="${k}" class="${listo ? 'listo' : ''}" ${si(k === i, 'aria-current="true"')} aria-label="${o.nombre}, ${h} de ${n} series" style="--c:${colorDe(o.grupo)};--f:${colorDe(o.grupo)};--p:${n ? Math.round((h / n) * 100) : 0}%">${crudo(figura(o))}${listo && html`<i>${IC.hecho}</i>`}</button>`;
      })}<button class="otro" id="anadir-ej" data-a="anadir-activa" aria-label="Añadir otro ejercicio">${IC.mas}</button></nav>`}
      ${x ? html`<a class="escena" href="#/ejercicio/${encodeURIComponent(x.ej)}" aria-label="Cómo se hace ${ej.nombre}"><svg class="fig" viewBox="0 0 200 200" aria-hidden="true" data-anima="${x.ej}">${crudo(figura(ej, ui.mueve ? fase(performance.now()) : undefined, true))}</svg></a>
        <div class="titulo-ej"><div class="crece"><h2>${ej.nombre}</h2><p class="pista">${a.editaDe ? `${x.min} a ${x.max} repeticiones` : PISTA[p.modo](x, p)}</p></div><button class="redondo" data-a="menu-ejercicio" data-i="${i}" aria-label="Opciones de ${ej.nombre}">${IC.puntos}</button></div>
        ${e.notas[x.ej] && html`<button class="apunte" data-a="nota" data-i="${i}">${IC.nota}<span>${e.notas[x.ej]}</span></button>`}`
        : html`<div class="hueco">${g ? crudo(zona(g)) : ''}<h2>¿Con qué empiezas?</h2><p>Añade el primer ejercicio. Al terminarlo, añades el siguiente.</p><button class="boton grande" id="anadir-ej" data-a="anadir-activa">${IC.mas}Añadir ejercicio</button></div>`}
    </div>
    ${x && html`${panel(e, x, i, ui)}
    <div class="ajustes-ej"><button class="lado" data-a="descanso" data-i="${i}">${IC.reloj}${!e.ajustes.auto ? 'Cuenta atrás' : x.desc ? `Descanso ${L.crono(x.desc * 1000)}` : 'Sin descanso'}</button>${botonUni(ej, 'unilateral', i)}${botonEsc(x, 'escalera', i)}<button class="lado" data-a="nota" data-i="${i}">${IC.nota}Nota</button></div>`}
    ${a.grupos && html`<button class="hoy-toca" data-a="que-hoy">${a.grupos.length ? `Hoy: ${L.nombreDe(a.grupos).toLowerCase()}` : 'Sin músculos elegidos'}<b>Cambiar</b></button>`}
    <button class="texto peligro" data-a="descartar">${a.editaDe ? 'Salir sin guardar' : 'Descartar entreno'}</button></div>`;
}
export function teclado(e, ui) {
  const { i, j, campo } = ui.tecla, x = e.activa.ejercicios[i], ej = L.buscarEjercicio(e, x.ej);
  const t = (v, c, r) => html`<button data-a="tecla" data-v="${v}" class="${c || ''}" ${r && html`aria-label="${r}"`}>${c === 'fn' || c === 'ok' ? '' : v}</button>`;
  const fn = (v, i2, r, c = 'fn') => html`<button data-a="tecla" data-v="${v}" class="${c}" aria-label="${r}">${i2}</button>`;
  return html`<div class="tec-cab"><span><b>${ej.nombre}</b><small>${campo === 'kg' ? TIPOS[ej.tipo].ayuda : ej.uni ? `repeticiones con cada ${L.miembroDe(ej)}` : 'repeticiones'}, serie ${j + 1}</small></span><button class="redondo" data-a="cerrar-teclado" aria-label="Cerrar teclado">${IC.abajo}</button></div>
    <div class="teclas">${t(1)}${t(2)}${t(3)}${fn('menos', IC.menos, 'Bajar')}${t(4)}${t(5)}${t(6)}${fn('mas', IC.mas, 'Subir')}${t(7)}${t(8)}${t(9)}${campo === 'kg' && ej.tipo === 'barra' ? fn('discos', html`${IC.pesa}<small>Discos</small>`, 'Calcular discos') : html`<span></span>`}${campo === 'kg' ? t(',') : html`<span></span>`}${t(0)}${fn('borrar', IC.borrar, 'Borrar')}${campo === 'kg' ? fn('ok', 'Rep.', 'Pasar a repeticiones', 'ok') : fn('ok', IC.hecho, 'Serie hecha', 'ok')}</div>`;
}
export const descanso = (d, ahora) => html`<i class="barra"><i style="width:${Math.max(0, Math.min(100, ((d.fin - ahora) / d.total) * 100))}%"></i></i><button data-a="mas-descanso" data-s="-15" aria-label="Quitar 15 segundos">−15</button><div role="timer"><small>Descanso</small><b>${L.crono(d.fin - ahora)}</b></div><button data-a="mas-descanso" data-s="15" aria-label="Añadir 15 segundos">+15</button><button class="saltar" data-a="saltar">Saltar</button>`;

export function fin(e, ui, id, ahora) {
  const s = e.sesiones.find((x) => x.id === id);
  if (!s) return null;
  const r = L.resumen(e, s), gana = L.experienciaDe(r), c = L.carrera(e, ahora), antes = L.nivelDe(Math.max(0, c.xp - gana)), gs = L.gruposHechos(e, s.ejercicios);
  const sube = antes.nivel < c.nivel, sig = e.rutinas.find((x) => x.id === L.rutinaQueToca(e));
  const previa = e.sesiones.filter((x) => x.rutinaId && x.rutinaId === s.rutinaId && x.inicio < s.inicio).sort((a, b) => b.inicio - a.inicio)[0];
  const dif = previa && L.volumenSesion(e, previa) ? Math.round((r.kilos / L.volumenSesion(e, previa) - 1) * 100) : null;
  return html`<div class="fin"><div class="festejo franjas" data-tinte="${colorDe(gs[0])}" ${franjas(gs)}><p>${s.nombre}</p><h1>¡Hecho!</h1>
      <dl><div><dd>${L.duracion(r.ms)}</dd><dt>de entreno</dt></div><div><dd>${r.series}</dd><dt>series</dt></div><div><dd>${L.num(r.kilos, 0)}</dd><dt>kg movidos</dt></div></dl></div>
    ${dif !== null && html`<p class="compara">${dif === 0 ? 'Mismo volumen que la última vez.' : html`<b>${dif > 0 ? '+' : '−'}${Math.abs(dif)} %</b> de volumen que la última vez.`}</p>`}
    <div class="mapa-grande enciende">${mapa(L.seriesPorMusculo(e, s.ejercicios))}</div>
    ${r.records.length > 0 && html`<section class="tarjeta"><div class="titulo"><h2>${plural(r.records.length, 'récord nuevo', 'récords nuevos')}</h2><span class="medalla">${IC.trofeo}</span></div><ul class="records">${r.records.map((x) => html`<li>${mini(L.buscarEjercicio(e, x.id))}<span class="crece">${x.nombre}<small>antes ${L.textoSerie(x.tipo, x.antes)}</small></span><b>${L.textoSerie(x.tipo, x.serie)}</b></li>`)}</ul></section>`}
    <section class="tarjeta subida">${emblema(c.rango, c.nivel, 72)}<div class="crece"><b>${sube ? `Subes al nivel ${c.nivel}` : `Nivel ${c.nivel}, ${c.rango.nombre}`}</b><i class="barra"><i class="crecebarra" style="--de:${sube ? 0 : Math.round((antes.tiene / antes.pide) * 100)}%;width:${Math.round((c.tiene / c.pide) * 100)}%"></i></i><small>+${gana} de experiencia</small></div></section>
    ${ui.cambios && html`<section class="tarjeta"><h2>Has cambiado la rutina</h2><p class="nota">¿Quieres que ${ui.cambios.nombre} se quede como la has hecho hoy?</p><button class="boton" data-a="guardar-cambios">Guardar en la rutina</button></section>`}
    <a class="boton grande crema" href="#/">Listo</a>${!s.rutinaId && html`<button class="boton" data-a="hacer-rutina" data-id="${s.id}">Guardar como rutina</button>`}${e.rotacion.includes(s.rutinaId) && sig && html`<p class="nota centro">El próximo día toca ${sig.nombre}.</p>`}</div>`;
}

/* ---------- Rutinas ---------- */
export function rutinas(e) {
  const orden = e.rotacion.map((id) => e.rutinas.find((r) => r.id === id)).filter(Boolean), toca = L.rutinaQueToca(e);
  const g = (r) => L.gruposHechos(e, r.ejercicios);
  return html`${cab('Rutinas', html`<button class="redondo" data-a="nueva-rutina" aria-label="Nueva rutina">${IC.mas}</button>`, false)}
    <p class="entrada">Entrenos ya montados, para el día que no quieras pensar.</p>
    ${e.rutinas.map((r) => html`<article class="rut" ${tono(g(r)[0])}><a href="#/rutina/${r.id}">${g(r)[0] && crudo(zona(g(r)[0]))}${r.id === toca && html`<span class="etiqueta">Siguiente</span>`}<h2>${r.nombre}</h2><p>${r.lema || L.nombreDe(g(r).slice(0, 3))}</p><small>${r.ejercicios.length} ${ejs(r)}, ${L.duracionPrevista(r)} min</small></a>
        <button class="boton" data-a="empezar" data-id="${r.id}">Empezar</button></article>`)}
    <section class="tarjeta"><div class="titulo"><h2>En qué orden</h2><a href="#/orden" class="accion">Cambiar</a></div>
      ${orden.length ? html`<ol class="orden">${orden.map((r) => html`<li class="franjas" ${franjas(g(r), 1)}>${r.nombre}</li>`)}</ol>` : html`<p class="nota">Sin orden: eliges tú cada día.</p>`}
      <p class="nota">Solo por si quieres seguirlo. Si te saltas una, te espera.</p></section>
    <section><div class="titulo"><h2>Programas</h2></div>${PROGRAMAS.map((p) => html`<a class="tarjeta programa" href="#/programa/${p.id}"><i class="franjas" ${franjas([...new Set(p.orden.flatMap((id) => g(p.rutinas.find((r) => r.id === id)).slice(0, 1)))], 4)}></i><div class="crece"><h3>${p.nombre}</h3><small>${p.dias}</small></div>${IC.sigue}</a>`)}</section>`;
}
export function programa(e, id) {
  const p = PROGRAMAS.find((x) => x.id === id);
  if (!p) return null;
  return html`${cab(p.nombre)}<p class="entrada">${p.texto}</p><ul class="datos"><li><b>${p.dias}</b></li><li><b>${new Set(p.orden).size}</b> rutinas</li></ul>
    <button class="boton grande crema" data-a="usar-programa" data-id="${id}">Usar este programa</button>
    ${[...new Set(p.orden)].map((rid) => { const r = p.rutinas.find((x) => x.id === rid); return html`<section class="tarjeta"><div class="titulo"><div><h2>${r.nombre}</h2><small>${r.lema}</small></div></div><ul class="plan">${r.ejercicios.map((x) => filaPlan(e, x))}</ul></section>`; })}`;
}
const textoPlan = (x) => (x.esc ? `${plural(x.series, 'escalera', 'escaleras')} ${textoEsc(x.esc)}` : `${plural(x.series, 'serie', 'series')} de ${x.min} a ${x.max}`);
const filaPlan = (e, x) => { const ej = L.buscarEjercicio(e, x.ej); return html`<li><a href="#/ejercicio/${encodeURIComponent(x.ej)}">${mini(ej)}<span class="crece">${ej.nombre}<small>${textoPlan(x)}</small></span></a></li>`; };

const mover = (que, i, n, nombre) => html`<span class="mover">
  <button class="redondo" data-a="${que}-mover" data-i="${i}" data-s="-1" aria-label="Subir ${nombre}" ${si(i === 0, 'disabled')}>${IC.arriba}</button>
  <button class="redondo" data-a="${que}-mover" data-i="${i}" data-s="1" aria-label="Bajar ${nombre}" ${si(i === n - 1, 'disabled')}>${IC.abajo}</button>
  <button class="redondo" data-a="${que}-quitar" data-i="${i}" aria-label="Quitar ${nombre}">${IC.quitar}</button></span>`;
export function orden(e) {
  const l = e.rotacion;
  return html`${cab('Orden de rutinas')}<p class="nota">Al llegar al final vuelve a empezar. Puedes repetir rutinas.</p>
    <ol class="tarjeta edita">${l.map((id, i) => { const r = e.rutinas.find((x) => x.id === id); return html`<li><span class="pos">${i + 1}</span><span class="crece">${r.nombre}</span>${mover('orden', i, l.length, r.nombre)}</li>`; })}</ol>
    <section><div class="titulo"><h2>Añadir al final</h2></div><div class="carril">${e.rutinas.map((r) => html`<button class="carta" data-a="orden-anadir" data-id="${r.id}">${mapa(L.seriesPorMusculo(e, r.ejercicios))}<b>${r.nombre}</b></button>`)}</div></section>`;
}
export function rutina(e, ui, id) {
  const r = e.rutinas.find((x) => x.id === id);
  if (!r) return null;
  const gs = L.gruposHechos(e, r.ejercicios);
  if (ui.editando !== id) return html`<div class="tenido" ${tono(gs[0])}><div class="escenario con-zona" data-tinte="${colorDe(gs[0])}"><header class="cab"><button class="redondo" data-a="volver" aria-label="Volver">${IC.atras}</button><span class="crece"></span><button class="boton mini-b" data-a="editar-rutina">Editar</button></header>
    ${gs[0] && crudo(zona(gs[0]))}<h1>${r.nombre}</h1><p>${r.ejercicios.length} ${ejs(r)}, ${r.ejercicios.reduce((t, x) => t + x.series, 0)} series, ${L.duracionPrevista(r)} min</p>
    <button class="boton grande" data-a="empezar" data-id="${id}">Empezar</button></div>
    ${r.ejercicios.length ? html`<ul class="tarjeta plan">${r.ejercicios.map((x) => filaPlan(e, x))}</ul>` : html`<p class="vacio">Esta rutina está vacía. Pulsa Editar y añade ejercicios.</p>`}</div>`;
  const campo = (i, c, v, t) => html`<label>${t}<input type="text" inputmode="numeric" autocomplete="off" data-c="objetivo" data-i="${i}" data-campo="${c}" value="${v}"></label>`;
  return html`${cab('Editar rutina', html`<button class="boton mini-b crema" data-a="editar-rutina">Listo</button>`)}
    <label class="campo">Nombre<input id="r-nombre" type="text" maxlength="40" autocomplete="off" data-c="r-nombre" value="${r.nombre}"></label>
    ${r.ejercicios.map((x, i) => { const ej = L.buscarEjercicio(e, x.ej); return html`<section class="tarjeta edita-ej"><div class="linea">${mini(ej)}<h2 class="crece">${ej.nombre}</h2></div><div class="objetivo">${campo(i, 'series', x.series, 'Series')}${campo(i, 'min', x.min, 'Rep. mín.')}${campo(i, 'max', x.max, 'Rep. máx.')}${campo(i, 'desc', x.desc, 'Desc. (s)')}</div><div class="ajustes-ej">${botonUni(ej, 'rej-uni', i)}${botonEsc(x, 'rej-esc', i)}</div>${x.esc && html`<p class="nota">${textoPlan(x)}, con ${x.esc.desc} s entre tramos.</p>`}${mover('rej', i, r.ejercicios.length, ej.nombre)}</section>`; })}
    <button class="boton" data-a="rej-anadir">${IC.mas}Añadir ejercicio</button><button class="texto peligro" data-a="borrar-rutina">Borrar rutina</button>`;
}

/* ---------- Ejercicios ---------- */
const filtros = (activo, accion) => html`<div class="carril filtros" role="group" aria-label="Músculo">${Object.entries(GRUPOS).sort(([a], [b]) => (Array.isArray(activo) ? activo.includes(b) - activo.includes(a) : 0)).map(([g, x]) => html`<button data-a="${accion}" data-v="${g}" aria-pressed="${String([].concat(activo ?? []).includes(g))}" ${tono(g)}>${x.nombre}</button>`)}</div>`;
export function ejercicios(e, ui) {
  return html`${cab('Ejercicios', html`<button class="redondo" data-a="crear-suelto" aria-label="Crear ejercicio propio">${IC.mas}</button>`, false)}
    <label class="busca">${IC.lupa}<input id="busca-l" type="search" placeholder="Buscar" aria-label="Buscar ejercicio" autocomplete="off" data-c="busca-l" value="${ui.busca}"></label>
    ${filtros(ui.grupo, 'grupo')}<div class="rejilla" id="biblioteca">${biblioteca(e, ui)}</div>`;
}
const orden7 = Object.keys(GRUPOS);
const lamina = (x) => html`<span class="lamina">${crudo(figura(x))}</span><b>${x.nombre}</b><small>${TIPOS[x.tipo].nombre}</small>`;
export const biblioteca = (e, ui) => {
  const l = [...L.filtrarEjercicios(e, ui.busca, ui.grupo)].sort((a, b) => orden7.indexOf(a.grupo) - orden7.indexOf(b.grupo));
  return l.length ? html`${l.map((x) => html`<a href="#/ejercicio/${encodeURIComponent(x.id)}" ${tono(x.grupo)}>${lamina(x)}</a>`)}` : html`<p class="vacio">No hay ninguno con ese nombre.</p>`;
};
function seriesHechas(tipo, series) {
  let n = 0;
  return L.agrupar(series).map((s) => { if (s.t !== 'C') n++; return html`<li class="${s.lista.length > 1 ? 'larga' : ''}"><span class="num t${s.t}">${s.t === 'N' ? n : s.t.toUpperCase()}</span>${s.lista.length > 1 ? L.textoSerie(tipo, { kg: s.kg, reps: s.lista.join('-') }) : L.textoSerie(tipo, s)}</li>`; });
}
export function ejercicio(e, ui, id) {
  const ej = L.buscarEjercicio(e, id);
  if (!L.existeEjercicio(e, id)) return null;
  const h = L.historial(e, id), propio = e.propios.some((x) => x.id === id);
  const pest = ui.pest;
  const calor = { ...Object.fromEntries(ej.s.map((m) => [m, 0.35])), ...Object.fromEntries(ej.p.map((m) => [m, 1])) };
  return html`<div class="tenido" ${tono(ej.grupo)}><div class="escenario" data-tinte="${colorDe(ej.grupo)}"><header class="cab"><button class="redondo" data-a="volver" aria-label="Volver">${IC.atras}</button><span class="crece"></span>${propio && html`<button class="redondo" data-a="borrar-propio" data-id="${id}" aria-label="Borrar ejercicio">${IC.quitar}</button>`}</header>
    <div class="escena"><svg class="fig" viewBox="0 0 200 200" role="img" aria-label="Movimiento de ${ej.nombre}" data-anima="${id}">${crudo(figura(ej, undefined, true))}</svg></div>
    <h1>${ej.nombre}</h1><p>${GRUPOS[ej.grupo].nombre}, ${TIPOS[ej.tipo].nombre.toLowerCase()}</p></div>
    <div class="tramos" role="group" aria-label="Apartado">${[['tecnica', 'Técnica'], ['progreso', 'Progreso'], ['historial', 'Historial']].map(([v, t]) => html`<button data-a="pest" data-v="${v}" aria-pressed="${String(pest === v)}">${t}</button>`)}</div>
    ${pest === 'tecnica' ? html`
      ${ej.tec.length > 0 && html`<ol class="pasos">${ej.tec.map((t) => html`<li>${t}</li>`)}</ol><p class="evita"><b>Evita:</b> ${ej.evita}</p>`}
      <section class="tarjeta trabaja">${crudo(cuerpo(calor, { etiqueta: 'Músculos que trabaja' }))}<div><h2>Trabaja</h2><p><b>${ej.p.map((m) => MUSCULOS[m].nombre).join(', ')}</b></p>${ej.s.length > 0 && html`<p class="nota">Ayudan: ${ej.s.map((m) => MUSCULOS[m].nombre.toLowerCase()).join(', ')}.</p>`}<p class="nota">Se apunta en ${TIPOS[ej.tipo].ayuda}${ej.uni && `, con las repeticiones de un solo lado`}.</p></div></section>
      ${L.admiteUni(ej) && html`<a class="boton" href="#/ejercicio/${encodeURIComponent(L.cambiarLado(id))}">${ej.uni ? 'Ver el normal' : `Ver unilateral, a ${L.miembroDe(ej) === 'pierna' ? 'una pierna' : 'un brazo'}`}</a>`}`
      : !h.length ? html`<p class="vacio">Aparecerá aquí cuando lo hagas en un entreno.</p>`
        : pest === 'progreso' ? progresoEj(e, ui, ej, h)
          : html`<ul class="hist">${[...h].reverse().map((x) => html`<li class="tarjeta"><a href="#/sesion/${x.sesion.id}"><b>${x.sesion.nombre}</b><small>${fechaLarga(x.sesion.inicio)}</small></a><ol>${seriesHechas(ej.tipo, x.series)}</ol></li>`)}</ul>`}</div>`;
}
function progresoEj(e, ui, ej, h) {
  const todas = h.flatMap((x) => x.series), mejor = L.mejorSerie(ej.tipo, todas), pes = L.masPesada(todas);
  const sinPeso = todas.every((s) => !s.kg), ms = Object.entries(L.MEDIDAS).filter(([m]) => (sinPeso ? m === 'reps' : ej.tipo !== 'corporal' || m !== 'fuerza'));
  const m = ms.some(([k]) => k === ui.medida) ? ui.medida : ms[0][0], d = L.linea(e, ej.id, m);
  if (!mejor) return html`<p class="vacio">Solo hay series de calentamiento.</p>`;
  return html`${chips('medida', ms, m, 'Qué se mide')}${d.puntos.length > 1 ? grafica(d) : html`<p class="vacio">Con otro entreno más aparecerá la gráfica.</p>`}
    ${m === 'fuerza' && html`<p class="nota">Lo que podrías levantar a una sola repetición, calculado con tus series.</p>`}
    <dl class="cuadros"><div><dt>Mejor serie</dt><dd>${L.textoSerie(ej.tipo, mejor)}</dd></div>${!sinPeso && html`<div><dt>Más peso</dt><dd>${L.num(pes.kg)} kg</dd></div>`}${ej.tipo !== 'corporal' && html`<div><dt>Fuerza estimada</dt><dd>${L.num(L.fuerza(mejor), 1)} kg</dd></div>`}<div><dt>Entrenos</dt><dd>${h.length}</dd></div></dl>`;
}

/* ---------- Progreso ---------- */
export function progreso(e, ui, sub, ahora) {
  const v = { general: general, musculos: musculos, cuerpo: corporal, historial: listado }[sub] ?? general;
  return html`${cab('Progreso', null, false)}<nav class="tramos" aria-label="Apartado">${[['general', 'General'], ['musculos', 'Músculos'], ['cuerpo', 'Cuerpo'], ['historial', 'Historial']].map(([k, t]) => html`<a href="#/progreso/${k}" ${si((sub || 'general') === k, 'aria-current="true"')}>${t}</a>`)}</nav>${v(e, ui, ahora)}`;
}
const delta = (a, b) => (b ? Math.round((a / b - 1) * 100) : null);
function general(e, ui, ahora) {
  const d = L.inicioMes(ahora, ui.mes), h = L.inicioMes(ahora, ui.mes + 1), ses = L.entre(e, d, h);
  const t = L.totales(e, ses);
  // El mes en curso se compara con los mismos días del mes anterior.
  const dias = L.diasEntre(d, Math.min(ahora, h)), pd = L.inicioMes(ahora, ui.mes - 1);
  const a = L.totales(e, L.entre(e, pd, ui.mes === 0 ? Math.min(d, L.sumarDias(pd, dias + 1)) : d));
  const primero = (new Date(d).getDay() + 6) % 7, nd = L.diasEntre(d, h), porDia = new Map(ses.map((s) => [new Date(s.inicio).getDate(), s]));
  const cuadro = (r, v, x, y) => { const p = delta(x, y); return html`<div><dt>${r}</dt><dd>${v}</dd>${p !== null && html`<small class="${p > 0 ? 'bien' : ''}">${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)} %</small>`}</div>`; };
  const sem = L.porSemanas(e, ahora, 12, ui.barras), delMes = L.gruposHechos(e, ses.flatMap((s) => s.ejercicios));
  const ids = [...new Set([...e.sesiones].sort((x, y) => y.inicio - x.inicio).flatMap((s) => s.ejercicios.map((x) => x.ej)))];
  return html`<section class="tarjeta"><div class="titulo mes"><button class="redondo" data-a="mes" data-s="-1" aria-label="Mes anterior">${IC.atras}</button><h2>${nombreMes(d)}</h2><button class="redondo" data-a="mes" data-s="1" aria-label="Mes siguiente" ${si(ui.mes >= 0, 'disabled')}>${IC.sigue}</button></div>
      <div class="calendario">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => html`<span>${x}</span>`)}${Array.from({ length: primero }, () => html`<i></i>`)}${Array.from({ length: nd }, (_, i) => { const s = porDia.get(i + 1), hoy = L.sumarDias(d, i) === L.inicioDia(ahora); return s ? html`<a href="#/sesion/${s.id}" class="franjas ${hoy ? 'hoy' : ''}" ${franjas(L.gruposHechos(e, s.ejercicios))} aria-label="${i + 1}: ${s.nombre}">${i + 1}</a>` : html`<b class="${hoy ? 'hoy' : ''}">${i + 1}</b>`; })}</div>${delMes.length > 0 && leyenda(delMes)}</section>
    <dl class="cuadros">${cuadro('Entrenos', t.entrenos, t.entrenos, a.entrenos)}${cuadro('Volumen', L.compacto(t.kilos), t.kilos, a.kilos)}${cuadro('Series', t.series, t.series, a.series)}${cuadro('Tiempo', L.duracion(t.minutos * 60000), t.minutos, a.minutos)}</dl>
    ${a.entrenos > 0 && html`<p class="nota">Comparado con ${ui.mes === 0 ? 'los mismos días del mes anterior' : 'el mes anterior'}.</p>`}
    <section class="tarjeta"><h2>Por semana</h2>${chips('barras', [['series', 'Series'], ['kilos', 'Volumen'], ['entrenos', 'Entrenos'], ['minutos', 'Minutos']], ui.barras, 'Qué se mide')}${barras(sem, ui.barras)}${ui.barras === 'series' && leyenda(Object.keys(GRUPOS).filter((g) => sem.some((x) => x.g[g])))}</section>
    <section><div class="titulo"><h2>Cuánto has subido</h2></div>${ids.length ? html`<ul class="tarjeta lista-ej">${ids.map((id) => { const ej = L.buscarEjercicio(e, id), sin = L.historial(e, id).every((x) => x.series.every((s) => !s.kg)), l = L.linea(e, id, sin ? 'reps' : ej.tipo === 'corporal' ? 'peso' : 'fuerza'); if (!l.puntos.length) return ''; const p = delta(l.puntos.at(-1).v, l.puntos[0].v); return html`<li ${tono(ej.grupo)}><a href="#/ejercicio/${encodeURIComponent(id)}" data-pest="progreso">${mini(ej)}<span class="crece">${ej.nombre}<small class="${p > 0 ? 'bien' : ''}">${l.puntos.length < 2 ? 'un entreno' : p === 0 || p === null ? 'igual que al empezar' : `${p > 0 ? '+' : '−'}${Math.abs(p)} % desde el principio`}</small></span>${chispa(l.puntos.map((x) => x.v))}</a></li>`; })}</ul>` : html`<p class="vacio">Aquí verás cuánto subes en cada ejercicio. Aparece con tu primer entreno.</p>`}</section>`;
}
function musculos(e, ui, ahora) {
  const n = ui.rango, ses = L.entre(e, n === 7 ? L.inicioSemana(ahora) : L.sumarDias(ahora, -n), ahora + 1), sem = n === 7 ? 1 : n / 7;
  const g = L.seriesGrupo(e, ses), m = {};
  for (const s of ses) for (const [k, v] of Object.entries(L.seriesPorMusculo(e, s.ejercicios))) m[k] = (m[k] || 0) + v;
  const filas = Object.entries(GRUPOS).map(([k, x]) => ({ ...x, k, v: Math.round((g[k] / sem) * 2) / 2 })), total = filas.reduce((t, x) => t + Math.min(1, x.v / x.meta), 0) / filas.length;
  const falta = filas.filter((x) => x.v < x.meta).sort((a, b) => a.v / a.meta - b.v / b.meta);
  return html`${chips('rango', [[7, 'Esta semana'], [30, '30 días'], [90, '90 días']], n, 'Periodo')}
    <div class="mapa-grande">${mapa(m, { etiqueta: 'Músculos entrenados' })}</div>
    <section class="tarjeta"><div class="titulo"><h2>Series ${n === 7 ? 'esta semana' : 'por semana'}</h2><span class="dato"><b>${Math.round(total * 100)} %</b></span></div>
      <ul class="tubos">${filas.map((x) => html`<li ${tono(x.k)} class="${x.v >= x.meta ? 'lleno' : ''}" aria-label="${x.nombre}: ${L.num(x.v, 1)} de ${x.meta} series"><b>${L.num(x.v, 1)}</b><i><i style="height:${Math.min(100, Math.round((x.v / x.meta) * 100))}%"></i></i><small>${x.nombre === 'Abdomen' ? 'Abs' : x.nombre}</small><small>de ${x.meta}</small></li>`)}</ul>
      <p class="nota">${falta.length ? `Lo que menos llevas: ${falta.slice(0, 2).map((x) => x.nombre.toLowerCase()).join(' y ')}.` : 'Todo cubierto.'} Una serie cuenta media para los músculos que solo ayudan.</p></section>`;
}
function corporal(e, ui, ahora) {
  const t = L.tendencia(e.pesos), r = L.ritmo(e.pesos, ahora), meta = e.ajustes.pesoMeta, u = t.at(-1);
  return html`${u ? html`${t.length < 2 ? html`<div class="peso-cab"><p><b class="enorme">${L.num(u.kg, 1)}</b> kg</p><small>Apúntalo unos días más y verás la gráfica.</small></div>` : html`<div class="titulo peso-cab"><h2>Tendencia</h2><small>último ${L.haceCuanto(u.t, ahora)}</small></div>`}
      ${t.length > 1 && grafica({ unidad: 'kg', suelto: true, meta, puntos: t.slice(-60).map((p) => ({ t: p.t, v: p.media, x: p.kg, mejor: `pesaste ${L.num(p.kg, 1)} kg` })) })}
      <dl class="cuadros"><div><dt>Ritmo</dt><dd>${r === null ? '–' : `${r > 0 ? '+' : r < 0 ? '−' : ''}${L.num(Math.abs(r))} kg`}</dd><small>${r === null ? 'faltan días' : 'por semana'}</small></div><div><dt>Desde el inicio</dt><dd>${u.media === t[0].media ? '0' : `${u.media > t[0].media ? '+' : '−'}${L.num(Math.abs(u.media - t[0].media), 1)}`} kg</dd></div><div><dt>Objetivo</dt><dd>${meta ? `${L.num(meta, 1)} kg` : '–'}</dd>${meta && html`<small>${Math.abs(u.media - meta) < 0.1 ? 'conseguido' : `faltan ${L.num(Math.abs(u.media - meta), 1)} kg`}</small>`}</div></dl>`
    : html`<p class="vacio">Pésate siempre igual: por la mañana y antes de desayunar. La app suaviza los altibajos y te enseña si bajas de verdad.</p>`}
    <button class="boton grande crema" data-a="pesarse">Apuntar peso</button><button class="boton" data-a="peso-meta">${meta ? 'Cambiar objetivo' : 'Poner un objetivo'}</button>
    ${t.length > 0 && html`<section class="tarjeta"><h2>Registros</h2><ul class="registros">${[...t].reverse().slice(0, 30).map((p) => html`<li><span class="crece">${fechaLarga(p.t)}</span><b>${L.num(p.kg, 1)} kg</b><button class="redondo" data-a="borrar-peso" data-t="${p.t}" aria-label="Borrar ${L.num(p.kg, 1)} kg del ${fechaCorta(p.t)}">${IC.quitar}</button></li>`)}</ul></section>`}`;
}
function listado(e, ui, ahora) {
  const o = [...e.sesiones].sort((a, b) => b.inicio - a.inicio), l = ui.todo ? o : o.slice(0, 12);
  return o.length ? html`<section>${l.map((s) => tarjetaSesion(e, s, ahora))}${o.length > l.length && html`<button class="boton" data-a="todo">Ver los ${o.length} entrenos</button>`}</section>` : html`<p class="vacio">Todavía no has guardado ningún entreno.</p>`;
}
export function sesion(e, id) {
  const s = e.sesiones.find((x) => x.id === id);
  if (!s) return null;
  const r = L.resumen(e, s);
  const gs = L.gruposHechos(e, s.ejercicios);
  return html`<header class="cab"><button class="redondo" data-a="volver" aria-label="Volver">${IC.atras}</button></header><div class="ficha franjas" ${franjas(gs)}><p>${fechaLarga(s.inicio)}</p><h1>${s.nombre}</h1></div><div class="mapa-grande">${mapa(L.seriesPorMusculo(e, s.ejercicios))}</div>
    <dl class="cifras fila-cifras"><div><dt>Tiempo</dt><dd>${L.duracion(r.ms)}</dd></div><div><dt>Volumen</dt><dd>${L.num(r.kilos, 0)} kg</dd></div><div><dt>Récords</dt><dd>${r.records.length}</dd></div></dl>${leyenda(gs)}
    ${s.ejercicios.map((x) => { const ej = L.buscarEjercicio(e, x.ej); return html`<section class="tarjeta"><a class="linea" href="#/ejercicio/${encodeURIComponent(x.ej)}">${mini(ej)}<h2 class="crece">${ej.nombre}</h2></a><ol class="series-hechas">${seriesHechas(ej.tipo, x.series)}</ol></section>`; })}
    <button class="boton" data-a="corregir" data-id="${id}">Corregir</button><button class="texto peligro" data-a="borrar-sesion" data-id="${id}">Borrar entreno</button>`;
}
export function logros(e, ahora) {
  const c = L.carrera(e, ahora), r = L.racha(e, ahora);
  return html`${cab('Tu nivel')}<div class="rango">${emblema(c.rango, c.nivel, 148)}<h2>${c.rango.nombre}</h2><i class="barra"><i style="width:${Math.round((c.tiene / c.pide) * 100)}%"></i></i><p class="nota">${L.num(c.pide - c.tiene)} de experiencia para el nivel ${c.nivel + 1}</p></div>
    <ol class="rangos">${RANGOS.map((x) => html`<li class="${c.nivel >= x.nivel ? 'si' : ''}">${emblema(x, x.nivel, 46)}<small>${x.nombre}</small></li>`)}</ol>
    <p class="nota">Cada entreno da 50, cada serie 5 y cada récord 25.</p>
    <section class="tarjeta fuego">${IC.llama}<div class="crece"><b>${plural(r, 'semana', 'semanas')} de racha</b><small>Cuentan las semanas con ${Math.min(3, e.ajustes.meta)} entrenos o más.</small></div></section>
    ${c.logros.map((l) => html`<section class="tarjeta logro"><div class="titulo"><h2>${l.nombre}</h2><b>${L.num(l.valor, 1)}</b></div><ol class="medallas">${l.metas.map((m) => html`<li class="${l.valor >= m ? 'si' : ''}" aria-label="${L.num(m)} ${l.unidad}${l.valor >= m ? ', conseguido' : ''}">${L.num(m)}</li>`)}</ol>${l.siguiente && html`<p class="nota">Siguiente: ${L.num(l.siguiente)} ${l.unidad}.</p>`}</section>`)}`;
}
export function ajustes(e, ui, ahora) {
  return html`${cab('Ajustes')}
    <h3 class="apartado">Entreno</h3>
    <section class="tarjeta"><h2>Entrenos por semana</h2>${chips('meta', [2, 3, 4, 5, 6].map((n) => [n, n]), e.ajustes.meta, 'Meta semanal')}</section>
    <section class="tarjeta"><h2>Peso de la barra</h2><p class="nota">Para calcular los discos y el calentamiento.</p>${chips('barra', [[20, '20 kg'], [15, '15 kg'], [10, '10 kg']], e.ajustes.barra, 'Peso de la barra')}</section>
    <h3 class="apartado">Descansos</h3>
    <section class="tarjeta"><h2>Cuenta atrás del descanso</h2>${chips('auto', [[false, 'Solo si la pongo yo'], [true, 'Sola en cada serie']], e.ajustes.auto, 'Cuenta atrás')}</section>
    <section class="tarjeta"><h2>Aviso del descanso</h2>${chips('sonido', [[true, 'Sonido y vibración'], [false, 'Solo vibración']], e.ajustes.sonido, 'Aviso')}</section>
    <h3 class="apartado">Aspecto</h3>
    <section class="tarjeta"><h2>Dibujos de los ejercicios</h2>${chips('mover', [[true, 'En movimiento'], [false, 'Quietos']], ui.mueve, 'Dibujos')}</section>
    <h3 class="apartado">Tus datos</h3>
    <section class="tarjeta"><h2>Copia de seguridad</h2><p class="nota">Tus datos solo están en este móvil. Guarda una copia de vez en cuando por si lo pierdes o lo cambias. ${e.ultimaCopia ? `Última copia: ${L.haceCuanto(e.ultimaCopia, ahora)}.` : 'Todavía no has guardado ninguna.'}</p>
      <button class="boton" data-a="exportar">Guardar copia</button><label class="boton">Recuperar copia<input class="oculto" type="file" accept=".json,application/json" data-c="importar"></label></section>
    <div class="marca"><img src="iconos/vulcano-192.png" width="96" height="96" alt=""><b>Chango&gt;Mati</b><small>Y punto.</small><small id="version"></small></div>`;
}

/* ---------- Gráficas ---------- */
function chispa(v) {
  const u = v.slice(-14);
  if (u.length < 2) return '';
  const a = Math.min(...u), b = Math.max(...u), pt = u.map((y, i) => `${(3 + (i / (u.length - 1)) * 58).toFixed(1)},${(b === a ? 12 : 21 - ((y - a) / (b - a)) * 18).toFixed(1)}`);
  return html`<svg class="chispa" viewBox="0 0 66 24" aria-hidden="true"><polyline points="${pt.join(' ')}"/><circle cx="${pt.at(-1).split(',')[0]}" cy="${pt.at(-1).split(',')[1]}" r="3"/></svg>`;
}
function marcas(min, max, cero) {
  if (cero) min = 0; else if (max - min < 4) { const c = (max + min) / 2; min = Math.max(0, c - 2); max = c + 2; }
  const bruto = (max - min || 1) / 3, p = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= bruto - 1e-9);
  const t = [];
  for (let y = Math.floor(min / paso) * paso; ; y += paso) { t.push(Math.round(y * 100) / 100); if (y >= max - 1e-9) break; }
  return t;
}
const UNI = { kilos: 'kg', series: 'series', entrenos: 'entrenos', minutos: 'min' };
// Una semana en colores: cada tramo es un músculo, siempre en el mismo orden.
function columna(x, bx, y1, Y) {
  let n = 0;
  const l = Object.keys(GRUPOS).filter((g) => x.g[g]);
  return l.map((g, i) => { const abajo = Y(n), arriba = Y(n += x.g[g]), alto = Math.max(1, abajo - arriba - (i ? 2 : 0)); return html`<rect class="trozo" x="${bx}" y="${arriba.toFixed(1)}" width="17" height="${alto.toFixed(1)}" rx="${Math.min(3, alto / 2)}" fill="${colorDe(g)}"/>`; });
}
function barras(d, medida) {
  const w = 340, h = 172, x0 = 38, y1 = h - 22, t = marcas(0, Math.max(1, ...d.map((x) => x.v)), true), Y = (v) => y1 - (v / t.at(-1)) * (y1 - 8), col = (w - x0) / d.length, u = d.length - 1;
  const eje = (v) => (v >= 10000 ? `${L.num(v / 1000, 1)}K` : L.num(v));
  return html`<div class="lectura" id="lectura" aria-live="polite">${lecturaBarra(d, medida, u)}</div><svg class="grafica barras" id="barras" viewBox="0 0 ${w} ${h}" role="img" aria-label="Últimas 12 semanas en ${UNI[medida]}: ${d.map((x) => L.num(x.v)).join(', ')}">
    ${t.map((v) => html`<line class="reja" x1="${x0}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ejey" x="${x0 - 6}" y="${Y(v) + 4}">${eje(v)}</text>`)}
    ${d.map((x, i) => { const bx = x0 + i * col + (col - 17) / 2, y = Y(x.v), r = Math.min(4, y1 - y); return html`<g data-k="${i}" class="${i === u ? 'sel' : ''}"><rect class="zona" x="${x0 + i * col}" y="0" width="${col}" height="${y1}"/>${x.v > 0 && (medida === 'series' ? columna(x, bx, y1, Y) : html`<path d="M${bx} ${y1}V${y + r}q0 ${-r} ${r} ${-r}h${17 - 2 * r}q${r} 0 ${r} ${r}V${y1}z"/>`)}</g>${(u - i) % 3 === 0 && html`<text class="ejex" x="${bx + 8.5}" y="${h - 5}">${i === u ? 'Ahora' : fechaCorta(x.t)}</text>`}`; })}</svg>`;
}
export const lecturaBarra = (d, m, i) => html`<b>${L.num(d[i].v)} ${UNI[m]}</b><span>${i === d.length - 1 ? 'Esta semana' : `Semana del ${fechaCorta(d[i].t)}`}${m === 'series' && d[i].v > 0 && `: ${Object.keys(GRUPOS).filter((g) => d[i].g[g]).map((g) => `${GRUPOS[g].nombre.toLowerCase()} ${d[i].g[g]}`).join(', ')}`}</span>`;
export function grafica(d) {
  const p = d.puntos, w = 340, h = 196, x0 = 38, x1 = w - 12, y0 = 12, y1 = h - 24;
  const vs = p.flatMap((q) => [q.v, ...(d.suelto ? [q.x] : [])]).concat(d.meta ? [d.meta] : []), t = marcas(Math.min(...vs), Math.max(...vs));
  const X = (q) => x0 + 6 + ((q.t - p[0].t) / (p.at(-1).t - p[0].t || 1)) * (x1 - x0 - 6), Y = (v) => y1 - ((v - t[0]) / (t.at(-1) - t[0])) * (y1 - y0);
  const pt = p.map((q) => [X(q).toFixed(1), Y(q.v).toFixed(1)]), u = pt.at(-1), ln = pt.map((q) => q.join()).join(' ');
  return html`<div class="lectura" id="lectura" aria-live="polite">${lectura(d.unidad, p.at(-1))}</div>
    <svg class="grafica toca" id="grafica" tabindex="0" viewBox="0 0 ${w} ${h}" role="img" data-unidad="${d.unidad}" data-p="${JSON.stringify(p.map((q, i) => ({ t: q.t, v: q.v, mejor: q.mejor, x: +pt[i][0], y: +pt[i][1] })))}" aria-label="De ${L.num(p[0].v)} a ${L.num(p.at(-1).v)} ${d.unidad} en ${p.length} registros">
      <defs><linearGradient id="fundido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--c)" stop-opacity="0"/></linearGradient></defs>
      ${t.map((v) => html`<line class="reja" x1="${x0}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ejey" x="${x0 - 6}" y="${Y(v) + 4}">${v >= 10000 ? `${L.num(v / 1000, 1)}K` : L.num(v)}</text>`)}
      ${d.meta && html`<line class="meta" x1="${x0}" x2="${w}" y1="${Y(d.meta)}" y2="${Y(d.meta)}"/><text class="ejex fin" x="${w}" y="${Y(d.meta) - 5}">Objetivo ${L.num(d.meta, 1)}</text>`}
      <polygon fill="url(#fundido)" points="${pt[0][0]},${y1} ${ln} ${u[0]},${y1}"/>
      ${d.suelto && p.map((q) => html`<circle class="suelto" cx="${X(q)}" cy="${Y(q.x)}" r="2.500"/>`)}
      <text class="ejex ini" x="${x0}" y="${h - 5}">${fechaCorta(p[0].t)}</text><text class="ejex fin" x="${w}" y="${h - 5}">${fechaCorta(p.at(-1).t)}</text>
      <polyline class="trazo" points="${ln}"/>${!d.suelto && p.length <= 16 && pt.map((q) => html`<circle class="punto" cx="${q[0]}" cy="${q[1]}" r="4"/>`)}
      <line class="mira" id="mira" x1="${u[0]}" x2="${u[0]}" y1="${y0}" y2="${y1}"/><circle class="punto sel" id="sel" cx="${u[0]}" cy="${u[1]}" r="6"/></svg>`;
}
export const lectura = (unidad, q) => html`<b>${L.num(q.v, 1)} ${unidad}</b><span>${fechaCorta(q.t)}, ${q.mejor}</span>`;

/* ---------- Ventanas ---------- */
export const pregunta = (o) => html`<form method="dialog"><h2>${o.titulo}</h2>${o.texto && html`<p class="nota">${o.texto}</p>`}${o.botones.map((b) => html`<button class="boton ${b.clase}" value="${b.valor}">${b.texto}</button>`)}</form>`;
export const opciones = (titulo, l) => html`<div><header class="cab"><h2>${titulo}</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header><ul class="opciones">${l.map((o) => html`<li><button data-a="opcion" data-v="${o.v}" class="${o.clase || ''}" aria-pressed="${String(!!o.activa)}">${o.icono ? IC[o.icono] : o.letra ? html`<span class="num t${o.letra}">${o.letra}</span>` : ''}<span class="crece">${o.t}${o.sub && html`<small>${o.sub}</small>`}</span>${o.activa && IC.hecho}</button></li>`)}</ul></div>`;
export const elegir = (e, grupos) => html`<div class="elegir"><header class="cab"><h2>Elige ejercicio</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header>
  <label class="busca">${IC.lupa}<input id="busca" type="search" placeholder="Buscar" aria-label="Buscar ejercicio" autocomplete="off" data-c="busca"></label>${filtros(grupos, 'filtro')}<div class="rejilla" id="resultados">${resultados(e, '', grupos)}</div></div>`;
// Cambiar los músculos de hoy con el entreno ya abierto.
export const queEntrenas = (e, ahora, elegidos) => html`<div class="que"><header class="cab"><h2>¿Qué toca hoy?</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header>${muro(e, ahora, elegidos)}${botonQue(elegidos, true)}</div>`;
export function resultados(e, texto, grupo) {
  const t = texto.trim(), l = L.porCostumbre(e, L.filtrarEjercicios(e, texto, grupo));
  return html`${l.map((x) => html`<button data-a="escoger" data-id="${x.id}" ${tono(x.grupo)}>${lamina(x)}</button>`)}${!l.length && html`<p class="nota">No está en la lista.</p>`}<button class="boton" data-a="crear-ejercicio">${t ? `Crear «${t}»` : 'Crear ejercicio propio'}</button>`;
}
export const crear = (nombre, grupo) => html`<div><h2>Ejercicio propio</h2><label class="campo">Nombre<input id="c-nombre" type="text" maxlength="50" autocomplete="off" value="${nombre}"></label>
  <label class="campo">Músculo<select id="c-grupo">${Object.entries(GRUPOS).map(([g, x]) => html`<option value="${g}" ${si(g === grupo, 'selected')}>${x.nombre}</option>`)}</select></label>
  <label class="campo">Se hace con<select id="c-tipo">${Object.entries(TIPOS).map(([k, t]) => html`<option value="${k}">${t.nombre}</option>`)}</select></label>
  <button class="boton crema" data-a="guardar-ejercicio">Crear</button><button class="boton" data-a="cerrar">Cancelar</button></div>`;
export const verEscalera = (c) => { const t = L.tramosDe(c); return `${t.join(', ')}: ${t.reduce((a, b) => a + b, 0)} repeticiones en total.`; };
export function escalera(x) {
  const c = x.esc ?? { de: 3, a: 7, desc: 15 }, n = (id, t, v) => html`<label>${t}<input id="${id}" type="text" inputmode="numeric" autocomplete="off" maxlength="3" data-c="escalera" value="${v}"></label>`;
  return html`<form method="dialog"><h2>Escalera</h2><p class="nota">Tramos seguidos con el mismo peso y casi sin descanso. Toda la escalera cuenta como una serie.</p>
    <div class="objetivo">${n('e-de', 'Empieza en', c.de)}${n('e-a', 'Acaba en', c.a)}${n('e-desc', 'Descanso (s)', c.desc)}${n('e-veces', 'Escaleras', x.esc ? x.veces : 1)}</div>
    <p class="nota" id="e-ver">${verEscalera(c)}</p>
    <button class="boton crema" value="si">${x.esc ? 'Cambiar' : 'Poner escalera'}</button>${x.esc && html`<button class="boton" value="quitar">Quitar escalera</button>`}<button class="boton" value="">Cancelar</button></form>`;
}
export const pedirNumero = (o) => html`<form method="dialog"><h2>${o.titulo}</h2>${o.texto && html`<p class="nota">${o.texto}</p>`}<div class="numero"><button type="button" data-a="numero" data-s="-0.1" aria-label="Bajar">${IC.menos}</button><label><input id="n-valor" type="text" inputmode="decimal" autocomplete="off" value="${L.num(o.valor, 1)}" placeholder="0" aria-label="${o.titulo}"><span>kg</span></label><button type="button" data-a="numero" data-s="0.1" aria-label="Subir">${IC.mas}</button></div><button class="boton crema" value="si">Guardar</button>${o.quitar && html`<button class="boton" value="quitar">${o.quitar}</button>`}</form>`;
export const pedirTexto = (o) => html`<form method="dialog"><h2>${o.titulo}</h2><p class="nota">${o.texto}</p><textarea id="n-texto" rows="4" maxlength="300" aria-label="${o.titulo}">${o.valor}</textarea><button class="boton crema" value="si">Guardar</button></form>`;
const COLOR = { 25: ['#d13b40', 92], 20: ['#3f7fd6', 92], 15: ['#d9a514', 82], 10: ['#1c8a55', 70], 5: ['#fff4dc', 54], 2.5: ['#565b66', 44], 1.25: ['#9aa0aa', 34] };
export function discos(kg, barra) {
  const d = L.discos(kg, barra);
  return html`<div><header class="cab"><h2>Discos para ${L.num(kg)} kg</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header>
    ${!d ? html`<p class="nota">La barra sola ya pesa ${barra} kg.</p>` : html`<svg class="dibujo-barra" viewBox="0 0 320 110" role="img" aria-label="Discos en cada lado: ${d.lado.map((x) => L.num(x)).join(', ') || 'ninguno'}"><rect x="0" y="51" width="70" height="8" fill="#7f9aa4"/><rect x="66" y="47" width="250" height="16" rx="3" fill="#7f9aa4"/><rect x="60" y="34" width="12" height="42" rx="3" fill="#cfe0e5"/>${d.lado.map((x, i) => crudo(`<g transform="translate(${76 + i * 31} 0)"><rect y="${55 - COLOR[x][1] / 2}" width="28" height="${COLOR[x][1]}" rx="5" fill="${COLOR[x][0]}"/><text x="14" y="59" fill="${[5, 15, 1.25].includes(x) ? '#0c1a20' : '#fff'}">${L.num(x)}</text></g>`))}</svg>
    <p class="centro"><b>${d.lado.length ? `Cada lado: ${d.lado.map((x) => L.num(x)).join(' + ')}` : 'La barra sola'}</b></p><p class="nota centro">Barra de ${barra} kg.${d.falta > 0 ? ` Faltan ${L.num(d.falta)} kg por lado que no salen con discos normales.` : ''}</p>`}</div>`;
}


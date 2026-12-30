// Pantallas. Cada función recibe el estado y devuelve HTML; no cambia nada.
import { EJERCICIOS, TIPOS, GRUPOS, MUSCULOS, RANGOS } from './datos.js';
import * as L from './logica.js';
import { cuerpo, ladoDe } from './cuerpo.js';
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
  nota: trazo('M5 4h14v11l-5 5H5zM14 20v-5h5'), cambiar: trazo('M4 8h14l-3-3M20 16H6l3 3'), lupa: trazo('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500'),
};

const fmt = (o) => new Intl.DateTimeFormat('es-ES', o);
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const fechaLarga = (ms) => mayus(fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(ms));
const fechaCorta = (ms) => fmt({ day: 'numeric', month: 'short' }).format(ms).replace('.', '');
const nombreMes = (ms) => mayus(fmt({ month: 'long', year: 'numeric' }).format(ms).replace(' de ', ' '));
const plural = (n, uno, varios) => `${L.num(n)} ${n === 1 ? uno : varios}`;
// En las listas largas cada dibujo se hace al llegar a él (app.js, dibujar): son más de 300.
const luego = (ej) => `<svg class="fig" viewBox="0 0 200 200" aria-hidden="true" data-dib="${encodeURIComponent(ej.id)}"></svg>`;
const mini = (ej, k) => html`<span class="mini">${crudo(figura(ej, k))}</span>`;
const rueda = () => html`<a class="redondo rueda" href="#/ajustes" aria-label="Ajustes">${IC.ajustes}</a>`;
// Las pantallas del menú de abajo no llevan flecha de volver y sí la rueda de ajustes.
const cab = (titulo, extra, volver = true) => html`<header class="cab">${volver && html`<button class="redondo" data-a="volver" aria-label="Volver">${IC.atras}</button>`}<h1>${titulo}</h1>${extra}${!volver && rueda()}</header>`;
const chips = (accion, lista, activo, rotulo) => html`<div class="chips" role="group" aria-label="${rotulo}">${lista.map(([v, t]) => html`<button data-a="${accion}" data-v="${String(v)}" aria-pressed="${String(String(v) === String(activo))}">${t}</button>`)}</div>`;
const gruposDe = (e, ejercicios) => {
  const g = L.seriesGrupo(e, [{ ejercicios: ejercicios.map((x) => ({ ej: x.ej, series: Array.isArray(x.series) ? x.series : Array(x.series).fill({ t: 'N' }) })) }]);
  return Object.entries(g).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => GRUPOS[k].nombre);
};
const ejs = (r) => (r.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios');
const mapa = (series, o) => crudo(cuerpo(L.calorDe(series), o));

function emblema(rango, nivel, tam = 44) {
  const id = 'r' + rango.nombre;
  return crudo(`<svg class="emblema" width="${tam}" height="${tam}" viewBox="0 0 100 100" role="img" aria-label="Nivel ${nivel}, rango ${rango.nombre}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${rango.a}"/><stop offset="1" stop-color="${rango.b}"/></linearGradient><linearGradient id="${id}b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${rango.a}"/><stop offset="1" stop-color="${rango.b}"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${id})"/><circle cx="50" cy="50" r="40" fill="url(#${id}b)"/><circle cx="50" cy="50" r="33" fill="#141518"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="50" cy="6" r="2.200" fill="#141518" opacity=".55" transform="rotate(${a} 50 50)"/>`).join('')}<text x="50" y="51" fill="${rango.a}">${nivel}</text></svg>`);
}

export const menu = (ruta, e) => {
  const t = (r, n, i) => html`<a href="#/${r}" ${si(ruta === r, 'aria-current="page"')}>${i}<span>${n}</span></a>`;
  return html`${t('', 'Inicio', IC.inicio)}${t('rutinas', 'Rutinas', IC.rutinas)}<button class="central" data-a="central" aria-label="${e.activa ? 'Volver al entreno' : 'Empezar a entrenar'}">${IC.pesa}</button>${t('progreso', 'Progreso', IC.progreso)}${t('ejercicios', 'Ejercicios', IC.lupa)}`;
};

/* ---------- Inicio ---------- */
export function inicio(e, ui, ahora) {
  const c = L.carrera(e, ahora), r = racha(e, ahora);
  const a = e.activa && !L.sinEstrenar(e.activa) ? e.activa : null;
  const f = L.fatiga(e, ahora), semana = L.sesionesDeSemana(e, ahora), lunes = L.inicioSemana(ahora);
  const ult = [...e.sesiones].sort((a, b) => b.inicio - a.inicio)[0];
  const ultima = (id) => e.sesiones.filter((s) => s.rutinaId === id).reduce((m, s) => Math.max(m, s.inicio), 0);
  const calientes = Object.entries(f).filter(([, v]) => v > 0.05).sort((a, b) => b[1] - a[1]);
  const pesos = L.tendencia(e.pesos);
  const pide = e.sesiones.length >= 8 && (!e.ultimaCopia || L.diasEntre(e.ultimaCopia, ahora) >= 30);
  return html`
    <header class="arriba">
      <a class="nivel" href="#/logros">${emblema(c.rango, c.nivel)}<span><b>${c.rango.nombre}</b><i class="barra"><i style="width:${Math.round((c.tiene / c.pide) * 100)}%"></i></i></span></a>
      <a class="racha ${r ? 'viva' : ''}" href="#/logros" aria-label="Racha: ${plural(r, 'semana', 'semanas')}">${IC.llama}<b>${r}</b></a>
      ${rueda()}
    </header>
    ${a && html`<section class="heroe">
      <div class="heroe-cuerpo">${mapa(L.seriesPorMusculo(e, a.ejercicios))}</div>
      <p class="sobre">Lo tienes a medias</p>
      <h1>${a.nombre}</h1>
      <ul class="datos"><li><b>${a.ejercicios.length}</b> ${ejs(a)}</li><li><b>${L.seriesDe(a)}</b> ${L.seriesDe(a) === 1 ? 'serie hecha' : 'series hechas'}</li></ul>
      <div class="tira">${a.ejercicios.map((x) => mini(L.buscarEjercicio(e, x.ej)))}</div>
      <a class="boton principal" href="#/entreno">Seguir entreno</a>
    </section>`}
    <section class="tarjeta">
      <div class="titulo"><h2>Esta semana</h2><span class="dato"><b>${semana.length}</b> de ${e.ajustes.meta}</span></div>
      <ol class="semana">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => {
        const t = L.sumarDias(lunes, i), h = semana.filter((s) => L.inicioDia(s.inicio) === t), hoy = L.inicioDia(ahora) === t;
        return html`<li class="${h.length ? 'si' : ''} ${hoy ? 'hoy' : ''}"><span>${d}</span>${h.length ? html`<a href="#/sesion/${h[0].id}" aria-label="${fechaLarga(t)}: ${h[0].nombre}">${IC.hecho}</a>` : html`<i>${new Date(t).getDate()}</i>`}</li>`;
      })}</ol></section>
    ${ult && html`<section><div class="titulo"><h2>Último entreno</h2><a class="accion" href="#/historial">Ver todos</a></div>${tarjetaSesion(e, ult, ahora)}</section>`}
    <a class="tarjeta enlace" href="#/recuperacion">
      <div class="titulo"><h2>Recuperación</h2>${IC.sigue}</div>
      <div class="recu">${crudo(cuerpo(f))}<div>${calientes.length ? html`<p>${calientes[0][1] > 0.5 ? html`<b>${MUSCULOS[calientes[0][0]].nombre}</b> sigue cansado.` : 'Casi todo descansado: puedes darle a lo que quieras.'}</p>
        <ul class="lista-calor">${calientes.slice(0, 4).map(([m, v]) => html`<li><span>${MUSCULOS[m].nombre}</span><b>${Math.round((1 - v) * 100)} %</b></li>`)}</ul>` : html`<p>Todo descansado. Lo que entrenes se irá encendiendo, de azul a rosa, y se apagará con los días.</p>`}</div></div></a>
    <a class="tarjeta enlace" href="#/progreso/cuerpo"><div class="titulo"><h2>Peso corporal</h2>${IC.sigue}</div>
      ${pesos.length ? html`<div class="pesito"><p><b class="grande">${L.num(pesos.at(-1).media, 1)}</b> kg de tendencia</p>${chispa(pesos.map((p) => p.media))}</div>` : html`<p class="nota">Apúntalo para ver si bajas de verdad, sin que te engañe el agua de un día.</p>`}</a>
    ${e.rutinas.length > 0 && html`<section><div class="titulo"><h2>Tus rutinas</h2></div><div class="carril">
      ${e.rutinas.map((x) => {
        const s = L.seriesPorMusculo(e, x.ejercicios), d = L.descansado(f, Object.keys(s).filter((m) => s[m] >= 3));
        return html`<a class="carta" href="#/rutina/${x.id}">${mapa(s)}<b>${x.nombre}</b><small>${ultima(x.id) ? L.haceCuanto(ultima(x.id), ahora) : 'sin estrenar'}</small><small class="${d < 50 ? 'caliente' : 'frio'}">${d} % descansado</small></a>`;
      })}</div></section>`}
    ${pide && html`<p class="recuerdo">Tus datos solo están en este móvil. <a href="#/ajustes">Guarda una copia</a></p>`}`;
}
const racha = L.racha;

export const miniEntreno = (e, ahora) => html`<a href="#/entreno"><span class="late"></span><span class="crece"><b>${e.activa.nombre}</b><small id="reloj-mini">${e.activa.editaDe ? 'Corrigiendo' : L.crono(ahora - e.activa.inicio)}</small></span><span class="dato">${plural(L.seriesDe(e.activa), 'serie', 'series')}</span>${IC.arriba}</a>`;

function tarjetaSesion(e, s, ahora) {
  const r = L.resumen(e, s);
  return html`<a class="tarjeta enlace sesion" href="#/sesion/${s.id}">
    <div class="titulo"><div><h3>${s.nombre}</h3><small>${mayus(L.haceCuanto(s.inicio, ahora))}, ${fechaCorta(s.inicio)}</small></div>${r.records.length > 0 && html`<span class="medalla">${IC.trofeo}${r.records.length}</span>`}</div>
    <ul class="datos"><li><b>${L.duracion(r.ms)}</b></li><li><b>${r.series}</b> series</li><li><b>${L.num(r.kilos)}</b> kg</li></ul>
    <div class="tira">${s.ejercicios.map((x) => mini(L.buscarEjercicio(e, x.ej)))}</div></a>`;
}

export function recuperacion(e, ahora) {
  const f = L.fatiga(e, ahora);
  const orden = Object.entries(f).sort((a, b) => b[1] - a[1]);
  return html`${cab('Recuperación')}
    <div class="mapa-grande">${crudo(cuerpo(f, { etiqueta: 'Mapa de músculos cansados' }))}</div>${escalaCalor('Descansado', 'Cansado')}
    <p class="nota">Estimación según las series que has hecho y las horas que han pasado. Si algo te duele, hazte caso a ti.</p>
    <ul class="medidores">${orden.map(([m, v]) => html`<li><span class="crece">${MUSCULOS[m].nombre}</span><i class="barra"><i class="${v > 0.5 ? 'caliente' : ''}" style="width:${Math.round((1 - v) * 100)}%"></i></i><b>${Math.round((1 - v) * 100)} %</b></li>`)}</ul>`;
}
const escalaCalor = (a, b) => html`<div class="escala"><span>${a}</span><i></i><span>${b}</span></div>`;

/* ---------- Entreno en marcha ---------- */
const PISTA = {
  cardio: () => 'Iguala o mejora lo de la última vez.',
  primera: () => 'Primera vez: empieza con un peso que controles.',
  repetir: (x) => `Repite peso y saca una repetición más. Con ${x.max} en todas, subes.`,
  subir: (x, p) => `Hoy sube a ${L.num(p.series[0].kg)} kg: llegaste a ${x.max} en todas.`,
  escalera: (x, p) => (!p.series.length ? 'Primera escalera: pon un peso con el que te salgan unas 12 seguidas.' : p.series[0].kg ? `La última vez, con ${L.num(p.series[0].kg)} kg. Si te sobró, sube un poco.` : `Si la última vez te sobró, llega hasta ${Math.max(x.esc.de, x.esc.a) + 1}.`),
  lastre: (x) => `Llegaste a ${x.max} en todas: haz más o añade lastre.`,
};
// Los que van por tiempo o con ayuda se explican de otra manera.
const PISTA_TIEMPO = {
  asistida: {
    primera: (x) => `Pon los kilos de ayuda con los que te salgan entre ${x.min} y ${x.max}.`,
    repetir: (x) => `Misma ayuda y una repetición más. Con ${x.max} en todas, quitas ayuda.`,
    subir: (x, p) => `Hoy baja la ayuda a ${L.num(p.series[0].kg)} kg: llegaste a ${x.max} en todas.`,
    lastre: () => 'Ya casi no necesitas ayuda: prueba a hacer alguna sin máquina.',
    escalera: (x, p) => (p.series[0]?.kg ? `La última vez, con ${L.num(p.series[0].kg)} kg de ayuda. Si te sobró, quita un poco.` : 'Pon una ayuda con la que te salgan unas 12 seguidas.'),
  },
  cardio: { primera: () => 'Pon los minutos y, si los sabes, los km.' },
  aguante: { primera: () => 'Aguanta lo que puedas con buena postura.', repetir: (x) => `Aguanta unos segundos más. El objetivo es ${x.max} en todas.`, lastre: (x) => `Llegaste a ${x.max} segundos en todas: aguanta más o añade lastre.` },
};
// Las escaleras se comparan con escaleras y lo normal con lo normal.
const ultimaVez = (e, x) => L.historial(e, x.ej, e.activa.inicio).filter((h) => h.series.some(L.esTramo) === !!x.esc).at(-1);
export const ultimasDe = (e, x) => ultimaVez(e, x)?.series ?? [];
// La serie de la última vez que toca comparar: primera con primera, segunda con segunda.
export const anteriorDe = (x, j, ultimas) => (x.series[j].t === 'C' ? null : L.pareja(x.series, j, ultimas));
const textoEsc = (c) => `de ${c.de} a ${c.a}`;

export function filaSerie(e, x, i, j, ui, ultimas, todas) {
  const ej = L.buscarEjercicio(e, x.ej), s = x.series[j];
  const sug = L.sugerencia(ej.tipo, x, j, ultimas);
  const hasta = x.series.slice(0, j + 1), tramo = L.esTramo(s), baja = L.esBajada(s);
  const ant = anteriorDe(x, j, ultimas), dif = s.hecha && L.compararSerie(s, ant, ej.tipo);
  const celda = (campo, rot) => {
    const sel = ui.tecla && ui.tecla.i === i && ui.tecla.j === j && ui.tecla.campo === campo;
    const v = s[campo] ?? sug[campo];
    return html`<button class="celda ${s[campo] == null ? 'gris' : ''} ${sel ? 'sel' : ''}" id="c-${i}-${j}-${campo}" data-a="celda" data-i="${i}" data-j="${j}" data-campo="${campo}" aria-label="${rot}, serie ${j + 1}: ${v == null ? 'sin poner' : L.num(v)}">${v == null ? '–' : L.num(v)}</button>`;
  };
  const rec = s.hecha && s.t !== 'e' && !baja && L.esRecord(ej.tipo, s, [...todas, ...(todas.length ? x.series.slice(0, j).filter((y) => y.hecha) : [])]);
  const mal = s.hecha && s.fallo;
  return html`<li class="fila-serie ${s.hecha ? 'hecha' : ''} ${rec ? 'rec' : ''} ${mal ? 'fallada' : ''} ${s.t === 'E' ? 'abre' : ''} ${baja ? 'bajada' : ''}">
    <button class="num t${s.t}" data-a="menu-serie" data-i="${i}" data-j="${j}" aria-label="Serie ${j + 1}, ${L.TIPOS_SERIE[s.t]}. ${tramo ? 'Borrar' : 'Cambiar tipo o borrar'}">${baja ? IC.abajo : tramo ? L.posicionTramo(x.series, j) + 1 : s.t === 'N' ? L.cuentan(hasta) : s.t}</button>
    <span class="antes ${dif || mal ? 'comparada' : ''}">${rec ? html`<span class="medalla">${IC.trofeo}Récord</span>` : ant ? html`<span class="${ant.fallo ? 'no-salio' : ''}">${(L.esLibre(ej.tipo) || L.esAsistida(ej.tipo)) && (!ant.kg || TIPOS[ej.tipo].mide) ? L.textoSerie(ej.tipo, ant) : `${L.num(ant.kg)} × ${ant.reps}`}</span>` : mal && !dif ? '' : '–'}${dif && html`<b class="${dif.estado}">${dif.corto.length ? dif.corto.map((t) => html`<span>${t}</span>`) : 'Igual'}</b>`}${mal && !dif && html`<b class="menos">Fallo</b>`}</span>
    ${celda('kg', ej.tipo === 'cardio' ? 'Kilómetros' : L.esAsistida(ej.tipo) ? 'Kilos de ayuda' : 'Peso')}${celda('reps', mayus(L.unidadDe(ej.tipo).varias))}
    <div class="salio">${ej.tipo !== 'cardio' && !baja && html`<button class="visto no" data-a="fallo" data-i="${i}" data-j="${j}" aria-pressed="${String(!!mal)}" aria-label="Serie ${j + 1} fallada">${IC.quitar}</button>`}<button class="visto" data-a="visto" data-i="${i}" data-j="${j}" aria-pressed="${String(s.hecha && !mal)}" aria-label="Serie ${j + 1} hecha">${IC.hecho}</button></div></li>`;
}

const botonUni = (ej, accion, i) => L.admiteUni(ej) && html`<button class="lado" data-a="${accion}" data-i="${i}" aria-pressed="${String(!!ej.uni)}">${ej.uni && IC.hecho}Unilateral</button>`;
const botonEsc = (x, accion, i, ej) => !TIPOS[ej.tipo].mide && html`<button class="lado" data-a="${accion}" data-i="${i}" aria-pressed="${String(!!x.esc)}">${x.esc && IC.hecho}Escalera</button>`;
function bloque(e, x, i, ui) {
  const ej = L.buscarEjercicio(e, x.ej), ultimas = ultimasDe(e, x);
  const p = L.propuesta(ej.tipo, { ...x, series: x.objetivo }, ultimas);
  const todas = L.historial(e, x.ej, e.activa.inicio).flatMap((h) => h.series);
  const listo = x.series.length > 0 && x.series.every((s) => s.hecha);
  return html`<section class="bloque ${listo ? 'listo' : ''}" id="ej-${i}">
    ${!listo && html`<a class="escena chica" href="#/ejercicio/${encodeURIComponent(x.ej)}" aria-label="Cómo se hace ${ej.nombre}"><svg class="fig" viewBox="0 0 200 200" aria-hidden="true" data-anima="${x.ej}">${crudo(figura(ej, ui.mueve ? fase(performance.now()) : undefined, true))}</svg></a>`}
    <div class="bloque-cab">${listo && html`<a href="#/ejercicio/${encodeURIComponent(x.ej)}" aria-label="Cómo se hace ${ej.nombre}">${mini(ej)}</a>`}
      <div class="crece"><h2>${ej.nombre}</h2><small>${x.esc ? `Escalera ${textoEsc(x.esc)}, descanso ${x.esc.desc} s` : `Objetivo: ${x.min} a ${x.max} ${L.unidadDe(ej.tipo).varias}`}${ej.uni && ` con cada ${L.miembroDe(ej)}`}</small></div>
      <button class="redondo" data-a="menu-ejercicio" data-i="${i}" aria-label="Opciones de ${ej.nombre}">${IC.puntos}</button></div>
    ${!e.activa.editaDe && html`<p class="pista ${p.modo}">${p.modo === 'subir' && IC.arriba}${(PISTA_TIEMPO[ej.tipo]?.[p.modo] ?? PISTA[p.modo])(x, p)}</p>`}
    ${e.notas[x.ej] && html`<button class="apunte" data-a="nota" data-i="${i}">${IC.nota}${e.notas[x.ej]}</button>`}
    <div class="ajustes-ej"><button class="descanso" data-a="descanso" data-i="${i}">${IC.reloj}${!e.ajustes.auto ? 'Cuenta atrás' : x.desc ? `${x.esc ? 'Al acabarla' : 'Descanso'} ${L.crono(x.desc * 1000)}` : 'Sin descanso'}</button>${botonUni(ej, 'unilateral', i)}${botonEsc(x, 'escalera', i, ej)}</div>
    <div class="fila-serie rotulos" aria-hidden="true"><span>Serie</span><span>Anterior</span><span>${ej.tipo === 'cardio' ? 'km' : L.esAsistida(ej.tipo) ? 'Ayuda' : L.esLibre(ej.tipo) ? '+ kg' : 'kg'}</span><span>${L.unidadDe(ej.tipo).columna}</span><span></span></div>
    <ol>${x.series.map((s, j) => filaSerie(e, x, i, j, ui, ultimas, todas))}</ol>
    ${x.esc && x.series.some((s) => L.esTramo(s) && !s.hecha) && html`<button class="boton" data-a="escalera-hecha" data-i="${i}">${IC.hecho}Escalera entera hecha</button>`}
    <div class="pie-ej"><button class="anadir" data-a="otra-serie" data-i="${i}">${IC.mas}${x.esc ? 'Añadir otra escalera' : 'Añadir serie'}</button>${!x.esc && !TIPOS[ej.tipo].mide && !L.esLibre(ej.tipo) && x.series.some((s) => s.t !== 'C') && html`<button class="anadir" data-a="dropset" data-i="${i}">${IC.abajo}${L.paraBajar(x).otra ? 'Bajar otra vez' : 'Dropset'}</button>`}</div>${listo && mejora(e, x, ej, i)}</section>`;
}
// Al acabar un ejercicio: qué ha cambiado desde la última vez. Se queda ahí, entre ese y el siguiente.
function mejora(e, x, ej, i) {
  const u = ultimaVez(e, x), c = u && L.compararEjercicio(ej.tipo, x.series, u.series);
  if (!c) return '';
  return html`<div class="mejora ${c.estado}" id="mejora-${i}">${{ mas: IC.arriba, menos: IC.abajo, igual: IC.hecho, mixto: IC.cambiar }[c.estado]}<div class="crece"><small>${ej.nombre}</small><b>${c.titulo}</b>${c.cambios.length > 0 && html`<p>${c.cambios.map((t) => html`<span>${t}</span>`)}</p>`}<small>${c.estado === 'igual' ? `${mayus(L.haceCuanto(u.sesion.inicio, e.activa.inicio))} también hiciste ${L.textoSerie(ej.tipo, c.antes)}` : `Mejor serie: ${L.haceCuanto(u.sesion.inicio, e.activa.inicio)} ${L.textoSerie(ej.tipo, c.antes)}, hoy ${L.textoSerie(ej.tipo, c.hoy)}`}</small></div></div>`;
}

const pendientes = (a) => a.ejercicios.some((x) => x.series.some((s) => !s.hecha));
export const cifrasEntreno = (e, ahora) => {
  const a = e.activa, t = L.totales(e, [{ inicio: 0, fin: 0, ejercicios: a.ejercicios.map((x) => ({ ej: x.ej, series: x.series.filter((s) => s.hecha) })) }]);
  const total = a.ejercicios.reduce((n, x) => n + L.cuentan(x.series), 0);
  return html`<div><dt>Tiempo</dt><dd id="reloj">${a.editaDe ? L.duracion(a.fin - a.inicio) : L.crono(ahora - a.inicio)}</dd></div><div><dt>Volumen</dt><dd>${L.num(t.kilos)} kg</dd></div><div><dt>Series</dt><dd>${t.series} de ${total}</dd></div>`;
};
export function entreno(e, ui, ahora) {
  const a = e.activa, total = a.ejercicios.reduce((n, x) => n + x.series.length, 0);
  return html`<header class="cab fija"><button class="redondo" data-a="volver" aria-label="Minimizar entreno">${IC.abajo}</button><h1>${a.nombre}</h1><button class="boton mini-b principal" data-a="terminar">${a.editaDe ? 'Guardar' : 'Terminar'}</button>
      <i class="barra"><i style="width:${total ? Math.round((L.hechasDe(a) / total) * 100) : 0}%"></i></i></header>
    <dl class="cifras fila-cifras" id="cifras">${cifrasEntreno(e, ahora)}</dl>
    ${a.grupos && html`<button class="hoy-toca" data-a="que-hoy">${a.grupos.length ? `Hoy: ${a.grupos.map((g) => GRUPOS[g].nombre).join(', ')}` : 'Sin músculos elegidos'}<span class="accion">Cambiar</span></button>`}
    ${a.ejercicios.map((x, i) => bloque(e, x, i, ui))}
    ${!a.ejercicios.length && html`<div class="vacio"><p>Añade el primer ejercicio. Al terminarlo, añades el siguiente.</p></div>`}
    <button class="boton ${a.grupos && !pendientes(a) ? 'principal' : ''}" id="anadir-ej" data-a="anadir-activa">${IC.mas}${a.grupos && a.ejercicios.length ? 'Añadir otro ejercicio' : 'Añadir ejercicio'}</button>
    <button class="texto peligro" data-a="descartar">${a.editaDe ? 'Salir sin guardar' : 'Descartar entreno'}</button>`;
}
export function teclado(e, ui) {
  const { i, j, campo } = ui.tecla, x = e.activa.ejercicios[i], ej = L.buscarEjercicio(e, x.ej);
  const t = (v, c, r) => html`<button data-a="tecla" data-v="${v}" class="${c || ''}" ${r && html`aria-label="${r}"`}>${c === 'fn' || c === 'ok' ? '' : v}</button>`;
  const fn = (v, i2, r, c = 'fn') => html`<button data-a="tecla" data-v="${v}" class="${c}" aria-label="${r}">${i2}</button>`;
  return html`<div class="tec-cab"><span><b>${ej.nombre}</b><small>${campo === 'kg' ? TIPOS[ej.tipo].ayuda : ej.uni ? `repeticiones con cada ${L.miembroDe(ej)}` : L.unidadDe(ej.tipo).varias}, ${L.esBajada(x.series[j]) ? 'bajada' : 'serie'} ${L.esBajada(x.series[j]) ? L.conBajadas(x.series.slice(0, j + 1)).at(-1).length - 1 : j + 1}</small></span><button class="redondo" data-a="cerrar-teclado" aria-label="Cerrar teclado">${IC.abajo}</button></div>
    <div class="teclas">${t(1)}${t(2)}${t(3)}${fn('menos', IC.menos, 'Bajar')}${t(4)}${t(5)}${t(6)}${fn('mas', IC.mas, 'Subir')}${t(7)}${t(8)}${t(9)}${campo === 'kg' && ej.tipo === 'barra' ? fn('discos', html`${IC.pesa}<small>Discos</small>`, 'Calcular discos') : html`<span></span>`}${campo === 'kg' ? t(',') : html`<span></span>`}${t(0)}${fn('borrar', IC.borrar, 'Borrar')}${campo === 'kg' ? fn('ok', L.unidadDe(ej.tipo).columna, `Pasar a ${L.unidadDe(ej.tipo).varias}`, 'ok') : fn('ok', IC.hecho, 'Serie hecha', 'ok')}</div>`;
}
export const descanso = (d, ahora) => html`<i class="barra"><i style="width:${Math.max(0, Math.min(100, ((d.fin - ahora) / d.total) * 100))}%"></i></i><button data-a="mas-descanso" data-s="-15" aria-label="Quitar 15 segundos">−15</button><div role="timer"><small>Descanso</small><b>${L.crono(d.fin - ahora)}</b></div><button data-a="mas-descanso" data-s="15" aria-label="Añadir 15 segundos">+15</button><button class="saltar" data-a="saltar">Saltar</button>`;

// Calorías de un entreno. Sin sus datos no se inventa nada: se le piden.
function tarjetaKcal(e, s) {
  const c = L.calorias(e, s);
  if (!c) return html`<section class="tarjeta kcal">${IC.llama}<div class="crece"><b>¿Cuántas calorías has gastado?</b><small>Hacen falta tu altura, tu año de nacimiento y tu peso.</small></div><button class="boton mini-b" data-a="perfil">Poner</button></section>`;
  return html`<a class="tarjeta enlace kcal" href="#/calorias">${IC.llama}<div class="crece"><b class="grande">Unas ${L.num(c.kcal)} kcal</b><small>${c.min === c.max ? 'De más por entrenar' : `De más por entrenar, entre ${L.num(c.min)} y ${L.num(c.max)}`}</small></div>${IC.sigue}</a>`;
}
export function comoCalorias(e, ahora) {
  const c = L.composicion(e, ahora);
  return html`${cab('Cómo se calcula')}<p class="entrada">Sin una máscara que mida el aire que respiras no se puede saber exacto. Esto es una estimación con fórmulas de estudios publicados y tus datos.</p>
    <section class="tarjeta"><h2>1. Por el tiempo</h2><p class="nota">El Compendio de Actividades Físicas de 2024 da a las pesas, con varios ejercicios de 8 a 15 repeticiones, 3,5 veces lo que gasta un cuerpo en reposo. Se aplica a tu peso y a lo que ha durado.</p></section>
    <section class="tarjeta"><h2>2. Por los kilos y tu cuerpo</h2><p class="nota">Una ecuación hecha midiendo a gente mientras levantaba pesas (Lytle, 2019). Usa tu altura, tu edad, tu grasa, tu músculo y los kilos que has movido. Suele fallar unas 30 kcal arriba o abajo.</p></section>
    <section class="tarjeta"><h2>Y el cardio</h2><p class="nota">Va aparte, con los minutos que apuntas y lo que el mismo Compendio da a cada actividad. Si andas o corres y pones los km, usa tu velocidad. Es un gasto medio: apretando más, gastas más.</p></section>
    <section class="tarjeta"><h2>Lo que ves</h2><p class="nota">El número grande es el punto medio. Los otros dos son lo que sale con cada método. Solo cuenta lo que gastas de más por entrenar, sin lo que habrías gastado igual sentado. Por eso sale menos que en muchos relojes.</p></section>
    ${c && html`<section class="tarjeta"><h2>Con tus datos de hoy</h2><ul class="registros"><li><span class="crece">Peso (tendencia)</span><b>${L.num(c.kg, 1)} kg</b></li><li><span class="crece">Grasa ${c.cinta ? 'con cinta métrica' : 'por peso y altura'}</span><b>${L.num(c.porc, 0)} %</b></li><li><span class="crece">Gasto en reposo</span><b>${L.num(Math.round(c.reposo / 10) * 10)} kcal al día</b></li></ul><p class="nota">${c.cinta ? 'La cinta suele fallar 3 o 4 puntos. Sirve sobre todo para ver si sube o baja.' : 'Por peso y altura no se distingue músculo de grasa. Con la cintura y el cuello sale mejor.'}</p></section>`}
    <button class="boton" data-a="perfil">${e.perfil ? 'Cambiar mis datos' : 'Poner mis datos'}</button>`;
}

export function fin(e, ui, id, ahora) {
  const s = e.sesiones.find((x) => x.id === id);
  if (!s) return null;
  const r = L.resumen(e, s), gana = L.experienciaDe(r), c = L.carrera(e, ahora), antes = L.nivelDe(Math.max(0, c.xp - gana));
  const sube = antes.nivel < c.nivel, sig = e.rutinas.find((x) => x.id === L.rutinaQueToca(e));
  const previa = e.sesiones.filter((x) => x.rutinaId && x.rutinaId === s.rutinaId && x.inicio < s.inicio).sort((a, b) => b.inicio - a.inicio)[0];
  const dif = previa && L.volumenSesion(e, previa) ? Math.round((r.kilos / L.volumenSesion(e, previa) - 1) * 100) : null;
  return html`<div class="fin"><p class="sobre">Entreno guardado</p><h1>${s.nombre}</h1>
    <div class="mapa-grande enciende">${mapa(L.seriesPorMusculo(e, s.ejercicios))}</div>
    <dl class="cifras fila-cifras"><div><dt>Tiempo</dt><dd>${L.duracion(r.ms)}</dd></div><div><dt>Volumen</dt><dd>${L.num(r.kilos)} kg</dd></div><div><dt>Series</dt><dd>${r.series}</dd></div></dl>
    ${dif !== null && html`<p class="compara">${dif === 0 ? 'Mismo volumen que la última vez.' : html`<b class="${dif > 0 ? 'bien' : ''}">${dif > 0 ? '+' : '−'}${Math.abs(dif)} %</b> de volumen que la última vez.`}</p>`}
    ${tarjetaKcal(e, s)}
    <section class="tarjeta subida">${emblema(c.rango, c.nivel, 72)}<div class="crece"><b>${sube ? `Subes al nivel ${c.nivel}` : `Nivel ${c.nivel}, ${c.rango.nombre}`}</b><i class="barra"><i class="crecebarra" style="--de:${sube ? 0 : Math.round((antes.tiene / antes.pide) * 100)}%;width:${Math.round((c.tiene / c.pide) * 100)}%"></i></i><small>+${gana} de experiencia</small></div></section>
    ${r.records.length > 0 && html`<section class="tarjeta"><h2>${plural(r.records.length, 'récord nuevo', 'récords nuevos')}</h2><ul class="records">${r.records.map((x) => html`<li>${mini(L.buscarEjercicio(e, x.id))}<span class="crece">${x.nombre}<small>antes ${L.textoSerie(x.tipo, x.antes)}</small></span><b>${L.textoSerie(x.tipo, x.serie)}</b></li>`)}</ul></section>`}
    ${ui.cambios && html`<section class="tarjeta"><h2>Has cambiado la rutina</h2><p class="nota">¿Quieres que ${ui.cambios.nombre} se quede como la has hecho hoy?</p><button class="boton" data-a="guardar-cambios">Guardar en la rutina</button></section>`}
    <a class="boton principal" href="#/">Listo</a>${!e.rutinas.some((x) => x.id === s.rutinaId) && html`<button class="boton" data-a="hacer-rutina" data-id="${s.id}">Guardar como rutina</button>`}${e.rotacion.includes(s.rutinaId) && sig && html`<p class="nota centro">El próximo día toca ${sig.nombre}.</p>`}</div>`;
}

/* ---------- Rutinas ---------- */
// Lo primero de la pantalla: lo que ha hecho cada día, que no es lo mismo que una rutina.
function historialFijo(e, ahora) {
  const l = [...e.sesiones].sort((a, b) => b.inicio - a.inicio), n = l.length;
  return html`<section class="tarjeta fijo"><div class="titulo"><h2>Historial de entrenos</h2>${n > 0 && html`<span class="dato"><b>${L.num(n)}</b> ${n === 1 ? 'guardado' : 'guardados'}</span>`}</div>
    ${n ? html`<ul class="dias">${l.slice(0, 3).map((s) => html`<li><a href="#/sesion/${s.id}">${sello(s)}<span class="crece"><b>${s.nombre}</b><small>${mayus(L.haceCuanto(s.inicio, ahora))}, ${s.ejercicios.length} ${ejs(s)}, ${plural(s.ejercicios.reduce((t, x) => t + L.cuentan(x.series), 0), 'serie', 'series')}</small></span>${IC.sigue}</a></li>`)}</ul><a class="boton principal" href="#/historial">Ver todo el historial</a>`
      : html`<p class="nota">Aquí se guarda solo cada entreno que termines, con sus ejercicios y sus series.</p>`}</section>`;
}
const sello = (s) => html`<span class="sello"><b>${new Date(s.inicio).getDate()}</b><small>${fmt({ month: 'short' }).format(s.inicio).replace('.', '')}</small></span>`;
// Todos los entrenos, por meses, con lo que se hizo en cada uno.
function dia(e, s) {
  const r = L.resumen(e, s);
  return html`<a class="tarjeta enlace hecho" href="#/sesion/${s.id}"><div class="hecho-cab">${sello(s)}<div class="crece"><h3>${s.nombre}</h3><small>${mayus(fmt({ weekday: 'long' }).format(s.inicio))}, ${L.duracion(r.ms)}, ${plural(r.series, 'serie', 'series')}</small></div>${r.records.length > 0 && html`<span class="medalla" aria-label="${plural(r.records.length, 'récord', 'récords')}">${IC.trofeo}${r.records.length}</span>`}</div>
    <ul>${s.ejercicios.map((x) => { const ej = L.buscarEjercicio(e, x.ej), m = L.mejorSerie(ej.tipo, x.series); return html`<li><span class="crece">${ej.nombre}<small>${plural(L.cuentan(x.series), 'serie', 'series')}</small></span>${m && html`<b>${L.textoSerie(ej.tipo, m)}</b>`}</li>`; })}</ul></a>`;
}
function porMeses(e, ui) {
  const o = [...e.sesiones].sort((a, b) => b.inicio - a.inicio), l = ui.todo ? o : o.slice(0, 15);
  if (!o.length) return html`<p class="vacio">Todavía no has guardado ningún entreno. Se guardan solos cada vez que pulsas Terminar.</p>`;
  return html`${l.map((s, i) => html`${(!i || L.inicioMes(l[i - 1].inicio) !== L.inicioMes(s.inicio)) && html`<h3 class="apartado">${nombreMes(s.inicio)}</h3>`}${dia(e, s)}`)}${o.length > l.length && html`<button class="boton" data-a="todo">Ver los ${L.num(o.length)} entrenos</button>`}`;
}
export const historial = (e, ui) => html`${cab('Historial de entrenos')}${e.sesiones.length > 0 && html`<p class="nota">A la derecha, tu mejor serie de cada ejercicio. Toca un entreno para verlo entero.</p>`}${porMeses(e, ui)}`;

export function rutinas(e, ahora) {
  const cabecera = html`${cab('Rutinas', html`<button class="redondo" data-a="nueva-rutina" aria-label="Nueva rutina">${IC.mas}</button>`, false)}${historialFijo(e, ahora)}<div class="titulo mis"><h2>Mis rutinas</h2></div>`;
  if (!e.rutinas.length) return html`${cabecera}<p class="nota">Una rutina es un entreno que guardas para repetirlo. No tienes ninguna.</p><button class="boton" data-a="nueva-rutina">${IC.mas}Crear rutina</button><p class="nota centro">También puedes guardar un entreno como rutina al terminarlo.</p>`;
  const orden = e.rotacion.map((id) => e.rutinas.find((r) => r.id === id)).filter(Boolean), toca = L.rutinaQueToca(e);
  return html`${cabecera}
    <section>${e.rutinas.map((r) => html`<article class="tarjeta rut"><a href="#/rutina/${r.id}">${mapa(L.seriesPorMusculo(e, r.ejercicios))}<div class="crece"><h2>${r.nombre}</h2><small>${r.lema || gruposDe(e, r.ejercicios).join(', ')}</small>
        <ul class="datos"><li><b>${r.ejercicios.length}</b> ${ejs(r)}</li><li><b>${L.duracionPrevista(r)}</b> min</li></ul></div>${r.id === toca && html`<span class="etiqueta">Toca</span>`}</a>
        <button class="boton" data-a="empezar" data-id="${r.id}">Empezar</button></article>`)}</section>
    ${e.rutinas.length > 1 && html`<section class="tarjeta"><div class="titulo"><h2>Orden</h2><a href="#/orden" class="accion">${orden.length ? 'Cambiar' : 'Poner'}</a></div>
      ${orden.length ? html`<ol class="orden">${orden.map((r) => html`<li>${mapa(L.seriesPorMusculo(e, r.ejercicios))}<small>${r.nombre}</small></li>`)}</ol><p class="nota">Aquí se marca la siguiente, por si quieres seguirlo. Si te saltas una, te espera.</p>` : html`<p class="nota">Sin orden: eliges tú cada día.</p>`}</section>`}`;
}
const textoPlan = (x, tipo) => (x.esc ? `${plural(x.series, 'escalera', 'escaleras')} ${textoEsc(x.esc)}` : `${plural(x.series, 'serie', 'series')} de ${x.min} a ${x.max}${TIPOS[tipo]?.mide ? ` ${L.unidadDe(tipo).varias}` : ''}`);
const filaPlan = (e, x) => { const ej = L.buscarEjercicio(e, x.ej); return html`<li><a href="#/ejercicio/${encodeURIComponent(x.ej)}">${mini(ej)}<span class="crece">${ej.nombre}<small>${textoPlan(x, ej.tipo)}</small></span></a></li>`; };

const mover = (que, i, n, nombre) => html`<span class="mover">
  <button class="redondo" data-a="${que}-mover" data-i="${i}" data-s="-1" aria-label="Subir ${nombre}" ${si(i === 0, 'disabled')}>${IC.arriba}</button>
  <button class="redondo" data-a="${que}-mover" data-i="${i}" data-s="1" aria-label="Bajar ${nombre}" ${si(i === n - 1, 'disabled')}>${IC.abajo}</button>
  <button class="redondo" data-a="${que}-quitar" data-i="${i}" aria-label="Quitar ${nombre}">${IC.quitar}</button></span>`;
export function orden(e) {
  const l = e.rotacion;
  return html`${cab('Orden de rutinas')}<p class="nota">Al llegar al final vuelve a empezar. Puedes repetir rutinas.</p>
    ${l.length > 0 && html`<ol class="tarjeta edita">${l.map((id, i) => { const r = e.rutinas.find((x) => x.id === id); return html`<li><span class="pos">${i + 1}</span><span class="crece">${r.nombre}</span>${mover('orden', i, l.length, r.nombre)}</li>`; })}</ol>`}
    <section><div class="titulo"><h2>Añadir al final</h2></div><div class="carril">${e.rutinas.map((r) => html`<button class="carta" data-a="orden-anadir" data-id="${r.id}">${mapa(L.seriesPorMusculo(e, r.ejercicios))}<b>${r.nombre}</b></button>`)}</div></section>`;
}
export function rutina(e, ui, id) {
  const r = e.rutinas.find((x) => x.id === id);
  if (!r) return null;
  if (ui.editando !== id) return html`${cab(r.nombre, html`<button class="boton mini-b" data-a="editar-rutina">Editar</button>`)}
    <div class="mapa-grande">${mapa(L.seriesPorMusculo(e, r.ejercicios), { etiqueta: 'Músculos que trabaja' })}</div>
    <ul class="datos centro"><li><b>${r.ejercicios.length}</b> ${ejs(r)}</li><li><b>${r.ejercicios.reduce((t, x) => t + x.series, 0)}</b> series</li><li><b>${L.duracionPrevista(r)}</b> min</li></ul>
    <button class="boton principal" data-a="empezar" data-id="${id}">Empezar</button>
    <ul class="tarjeta plan">${r.ejercicios.map((x) => filaPlan(e, x))}</ul>${!r.ejercicios.length && html`<p class="vacio">Esta rutina está vacía. Pulsa Editar y añade ejercicios.</p>`}
    <button class="texto peligro" data-a="borrar-rutina">Borrar rutina</button>`;
  const campo = (i, c, v, t) => html`<label>${t}<input type="text" inputmode="numeric" autocomplete="off" data-c="objetivo" data-i="${i}" data-campo="${c}" value="${v}"></label>`;
  return html`${cab('Editar rutina', html`<button class="boton mini-b principal" data-a="editar-rutina">Listo</button>`)}
    <label class="campo">Nombre<input id="r-nombre" type="text" maxlength="40" autocomplete="off" data-c="r-nombre" value="${r.nombre}"></label>
    ${r.ejercicios.map((x, i) => { const ej = L.buscarEjercicio(e, x.ej); return html`<section class="tarjeta edita-ej"><div class="linea">${mini(ej)}<h2 class="crece">${ej.nombre}</h2></div><div class="objetivo">${campo(i, 'series', x.series, 'Series')}${campo(i, 'min', x.min, `${L.unidadDe(ej.tipo).columna} mín.`)}${campo(i, 'max', x.max, `${L.unidadDe(ej.tipo).columna} máx.`)}${campo(i, 'desc', x.desc, 'Desc. (s)')}</div><div class="ajustes-ej">${botonUni(ej, 'rej-uni', i)}${botonEsc(x, 'rej-esc', i, ej)}</div>${x.esc && html`<p class="nota">${textoPlan(x)}, con ${x.esc.desc} s entre tramos.</p>`}${mover('rej', i, r.ejercicios.length, ej.nombre)}</section>`; })}
    <button class="boton" data-a="rej-anadir">${IC.mas}Añadir ejercicio</button><button class="texto peligro" data-a="borrar-rutina">Borrar rutina</button>`;
}

/* ---------- Ejercicios ---------- */
// El cardio y la movilidad no tienen un músculo que encender: llevan su dibujo.
const iconoGrupo = (x) => crudo(x.musculos.length ? cuerpo(Object.fromEntries(x.musculos.map((m) => [m, 0.75])), { ver: ladoDe(x.musculos[0]) }) : figura(L.buscarEjercicio({ propios: [] }, x.icono)));
const filtros = (activo, accion) => html`<div class="carril filtros" role="group" aria-label="Músculo">${Object.entries(GRUPOS).sort(([a], [b]) => (Array.isArray(activo) ? activo.includes(b) - activo.includes(a) : 0)).map(([g, x]) => html`<button data-a="${accion}" data-v="${g}" aria-pressed="${String([].concat(activo ?? []).includes(g))}">${iconoGrupo(x)}<span>${x.nombre}</span></button>`)}</div>`;
export function ejercicios(e, ui, sub, ahora = Date.now()) {
  const mes = sub === 'meses', rec = mes || sub === 'records', n = rec ? L.recordsPorGrupo(e, '', null, ...(mes ? delMes(ui, ahora) : [])).reduce((t, g) => t + g.lista.length, 0) : EJERCICIOS.length + e.propios.length;
  return html`${cab('Ejercicios', html`<small class="cuantos">${L.num(n)}<span> ${rec ? 'PR' : 'en total'}</span></small><button class="redondo" data-a="crear-suelto" aria-label="Crear ejercicio propio">${IC.mas}</button>`, false)}
    <nav class="tramos dos" aria-label="Apartado"><a href="#/ejercicios" ${si(!rec, 'aria-current="true"')}>Todos</a><a href="#/ejercicios/records" ${si(rec && !mes, 'aria-current="true"')}>PR global</a><a href="#/ejercicios/meses" ${si(mes, 'aria-current="true"')}>PR por mes</a></nav>
    <label class="busca">${IC.lupa}<input id="busca-l" type="search" placeholder="Buscar" aria-label="Buscar ejercicio" autocomplete="off" data-c="busca-l" value="${ui.busca}"></label>
    ${filtros(ui.grupo, 'grupo')}${mes && pasar('pr-mes', nombreMes(delMes(ui, ahora)[0]), 'Mes', delMes(ui, ahora)[0] > primerDia(e, ahora), ui.prMes < 0)}<div class="${rec ? '' : 'rejilla'}" id="biblioteca">${biblioteca(e, ui, sub, ahora)}</div>`;
}
// El día de un récord, con el año si no es de este.
const cuando = (ms, ahora) => `${fechaCorta(ms)}${new Date(ms).getFullYear() === new Date(ahora).getFullYear() ? '' : ` ${new Date(ms).getFullYear()}`}, ${L.haceCuanto(ms, ahora)}`;
const delMes = (ui, ahora) => [L.inicioMes(ahora, ui.prMes), L.inicioMes(ahora, ui.prMes + 1)];
const primerDia = (e, ahora) => e.sesiones.reduce((t, s) => Math.min(t, s.inicio), ahora);
// Flechas para ir de mes en mes o de año en año, sin pasarse de su primer entreno ni de hoy.
const pasar = (accion, titulo, que, atras, alante) => html`<div class="titulo mes pasar"><button class="redondo" data-a="${accion}" data-s="-1" aria-label="${que} anterior" ${si(!atras, 'disabled')}>${IC.atras}</button><h2 aria-live="polite">${titulo}</h2><button class="redondo" data-a="${accion}" data-s="1" aria-label="${que} siguiente" ${si(!alante, 'disabled')}>${IC.sigue}</button></div>`;
function misRecords(e, ui, ahora, mes) {
  const l = L.recordsPorGrupo(e, ui.busca, ui.grupo, ...(mes ? delMes(ui, ahora) : [])), global = (x) => mes && L.recordDe(e, x.ej.id).mejor.serie === x.mejor.serie;
  if (!l.length && mes) return html`<p class="vacio">${ui.busca || ui.grupo ? 'De esto no hiciste nada este mes.' : 'No hay entrenos en este mes.'}</p>`;
  if (!l.length) return html`<p class="vacio">${ui.busca || ui.grupo ? 'Aquí no tienes ningún récord todavía.' : 'Aquí saldrá tu mejor marca de cada ejercicio. Se apunta sola al terminar un entreno.'}</p>`;
  return html`${l.map((g) => html`<h3 class="apartado">${GRUPOS[g.grupo].nombre}</h3><ul class="tarjeta lista-ej marcas">${g.lista.map((x) => html`<li><a href="#/ejercicio/${encodeURIComponent(x.ej.id)}" data-pest="progreso">${mini(x.ej)}<span class="crece">${x.ej.nombre}<small>${mayus(cuando(x.mejor.sesion.inicio, ahora))}</small></span><span class="tope ${mes && !global(x) ? 'normal' : ''}"><b>${L.textoSerie(x.tipo, x.mejor.serie)}</b>${global(x) && html`<small class="medalla">${IC.trofeo}PR global</small>`}${x.peso && html`<small>Más peso: ${L.textoSerie(x.tipo, x.peso.serie)}</small>`}</span></a></li>`)}</ul>`)}`;
}
// El año entero de un ejercicio: su mejor serie de cada mes. En dorado, el mes de la mejor de siempre.
function prDelAnio(e, ui, ej, ahora) {
  const anio = new Date(ahora).getFullYear() + ui.prAnio, u = L.unidadDe(ej.tipo).corta;
  return html`<section class="tarjeta">${pasar('pr-anio', `PR de cada mes, ${anio}`, 'Año', anio > new Date(primerDia(e, ahora)).getFullYear(), ui.prAnio < 0)}
    <ol class="anio">${L.recordsDelAnio(e, ej.id, anio).map((r, m) => { const t = new Date(anio, m, 1), corto = mayus(fmt({ month: 'short' }).format(t).replace('.', '')), s = r?.mejor.serie;
    return r ? html`<li><a href="#/sesion/${r.mejor.sesion.id}" class="${r.global ? 'global' : ''}" aria-label="${nombreMes(t)}: ${L.textoSerie(r.tipo, s)}${r.global ? ', PR global' : ''}"><small>${corto}${r.global && IC.trofeo}</small><b>${s.kg ? `${L.num(s.kg)} ${L.cargaDe(r.tipo)}` : `${s.reps} ${u}`}</b>${s.kg > 0 && html`<span>${s.reps} ${u}</span>`}</a></li>` : html`<li><div><small>${corto}</small><b>–</b></div></li>`; })}</ol>${L.esAsistida(ej.tipo) && html`<p class="nota">Son kilos de ayuda: cuantos menos, mejor.</p>`}</section>`;
}
// En la ficha del ejercicio, lo primero: su récord. Al tocarlo se abre el entreno de ese día.
function tuRecord(e, id, ahora) {
  const r = L.recordDe(e, id), fila = (rotulo, x) => html`<a href="#/sesion/${x.sesion.id}"><span class="crece">${rotulo}<small>${mayus(cuando(x.sesion.inicio, ahora))}</small></span><b class="${L.esAsistida(r.tipo) ? 'largo' : ''}">${L.textoSerie(r.tipo, x.serie)}</b>${IC.sigue}</a>`;
  return r && html`<section class="tarjeta tu-record">${IC.trofeo}<div class="crece">${fila('PR global', r.mejor)}${r.peso && fila('Más peso', r.peso)}</div></section>`;
}
const DE_OTRO = html`<p class="nota de-otro">En ese músculo no está, pero sí en otros:</p>`;
export const biblioteca = (e, ui, sub, ahora) => {
  if (sub === 'records' || sub === 'meses') return misRecords(e, ui, ahora, sub === 'meses');
  const { lista: l, fuera } = L.buscarEnTodos(e, ui.busca, ui.grupo);
  return l.length ? html`${fuera && DE_OTRO}${l.map((x) => html`<a href="#/ejercicio/${encodeURIComponent(x.id)}">${crudo(luego(x))}<b>${x.nombre}</b><small>${TIPOS[x.tipo].nombre}</small></a>`)}` : html`<p class="vacio">No hay ninguno con ese nombre.</p>`;
};
function seriesHechas(tipo, series) {
  let n = 0;
  return L.agrupar(series).map((s) => { if (s.t !== 'C') n++; return html`<li class="${s.lista.length > 1 || s.bajadas ? 'larga' : ''}">${s.fallo ? html`<span class="num equis" role="img" aria-label="Serie fallada">${IC.quitar}</span>` : html`<span class="num t${s.t}">${s.t === 'N' ? n : s.t.toUpperCase()}</span>`}${s.lista.length > 1 ? L.textoSerie(tipo, { kg: s.kg, reps: s.lista.join('-') }) : s.bajadas ? html`<span>${[s, ...s.bajadas].map((y, k) => html`${k ? ' ' : ''}<span class="junto">${k ? '→ ' : ''}${L.textoSerie(tipo, y)}</span>`)}</span>` : L.textoSerie(tipo, s)}</li>`; });
}
export function ejercicio(e, ui, id, ahora = Date.now()) {
  const ej = L.buscarEjercicio(e, id);
  if (!L.existeEjercicio(e, id)) return null;
  const h = L.historial(e, id), propio = e.propios.some((x) => x.id === id);
  const pest = ui.pest;
  const calor = { ...Object.fromEntries(ej.s.map((m) => [m, 0.35])), ...Object.fromEntries(ej.p.map((m) => [m, 0.8])) };
  return html`${cab(ej.nombre, propio && html`<button class="redondo" data-a="borrar-propio" data-id="${id}" aria-label="Borrar ejercicio">${IC.quitar}</button>`)}
    <div class="escena"><svg class="fig" viewBox="0 0 200 200" role="img" aria-label="Movimiento de ${ej.nombre}" data-anima="${id}">${crudo(figura(ej, undefined, true))}</svg></div>
    ${tuRecord(e, id, ahora)}
    <div class="tramos" role="group" aria-label="Apartado">${[['tecnica', 'Técnica'], ['progreso', 'Progreso'], ['historial', 'Historial']].map(([v, t]) => html`<button data-a="pest" data-v="${v}" aria-pressed="${String(pest === v)}">${t}</button>`)}</div>
    ${pest === 'tecnica' ? html`
      ${ej.tec.length > 0 && html`<ol class="pasos">${ej.tec.map((t) => html`<li>${t}</li>`)}</ol><p class="evita"><b>Evita:</b> ${ej.evita}</p>`}
      <section class="tarjeta trabaja">${crudo(cuerpo(calor, { etiqueta: 'Músculos que trabaja' }))}<div><h2>Trabaja</h2><p><b>${ej.p.map((m) => MUSCULOS[m].nombre).join(', ') || GRUPOS[ej.grupo].nombre}</b></p>${ej.s.length > 0 && html`<p class="nota">Ayudan: ${ej.s.map((m) => MUSCULOS[m].nombre.toLowerCase()).join(', ')}.</p>`}<p class="nota">Se apunta en ${TIPOS[ej.tipo].ayuda}${ej.uni && `, con las repeticiones de un solo lado`}.</p></div></section>
      ${L.admiteUni(ej) && html`<a class="boton" href="#/ejercicio/${encodeURIComponent(L.cambiarLado(id))}">${ej.uni ? 'Ver el normal' : `Ver unilateral, a ${L.miembroDe(ej) === 'pierna' ? 'una pierna' : 'un brazo'}`}</a>`}`
      : !h.length ? html`<p class="vacio">Aparecerá aquí cuando lo hagas en un entreno.</p>`
        : pest === 'progreso' ? progresoEj(e, ui, ej, h, ahora)
          : html`<ul class="hist">${[...h].reverse().map((x) => html`<li class="tarjeta"><a href="#/sesion/${x.sesion.id}"><b>${x.sesion.nombre}</b><small>${fechaLarga(x.sesion.inicio)}</small></a><ol>${seriesHechas(ej.tipo, x.series)}</ol></li>`)}</ul>`}`;
}
function progresoEj(e, ui, ej, h, ahora) {
  const todas = h.flatMap((x) => x.series), ayuda = L.esAsistida(ej.tipo), mejor = L.mejorSerie(ej.tipo, todas), pes = ayuda ? mejor : L.masPesada(todas);
  const sinPeso = todas.every((s) => !s.kg), ms = L.medidasDe(ej.tipo, sinPeso);
  const m = ms.some(([k]) => k === ui.medida) ? ui.medida : ms[0][0], d = L.linea(e, ej.id, m);
  if (!mejor) return html`<p class="vacio">Solo hay series de calentamiento o falladas.</p>`;
  return html`${prDelAnio(e, ui, ej, ahora)}${chips('medida', ms, m, 'Qué se mide')}${d.puntos.length > 1 ? grafica(d) : html`<p class="vacio">Con otro entreno más aparecerá la gráfica.</p>`}
    ${m === 'fuerza' && html`<p class="nota">Lo que podrías levantar a una sola repetición, calculado con tus series.</p>`}
    <dl class="cuadros"><div><dt>Mejor serie</dt><dd>${L.textoSerie(ej.tipo, mejor)}</dd></div>${!sinPeso && html`<div><dt>${ej.tipo === 'cardio' ? 'Más distancia' : ayuda ? 'Menos ayuda' : 'Más peso'}</dt><dd>${L.num(pes.kg)} ${L.cargaDe(ej.tipo)}</dd></div>`}${!L.esLibre(ej.tipo) && !ayuda && html`<div><dt>Fuerza estimada</dt><dd>${L.num(L.fuerza(mejor), 1)} kg</dd></div>`}<div><dt>Entrenos</dt><dd>${h.length}</dd></div></dl>`;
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
  const antes = L.entre(e, pd, ui.mes === 0 ? Math.min(d, L.sumarDias(pd, dias + 1)) : d), a = L.totales(e, antes), kcal = L.caloriasDe(e, ses);
  const primero = (new Date(d).getDay() + 6) % 7, nd = L.diasEntre(d, h), porDia = new Map(ses.map((s) => [new Date(s.inicio).getDate(), s]));
  const cuadro = (r, v, x, y) => { const p = delta(x, y); return html`<div><dt>${r}</dt><dd>${v}</dd>${p !== null && html`<small class="${p > 0 ? 'bien' : ''}">${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)} %</small>`}</div>`; };
  const sem = L.porSemanas(e, ahora, 12, ui.barras);
  const ids = [...new Set([...e.sesiones].sort((x, y) => y.inicio - x.inicio).flatMap((s) => s.ejercicios.map((x) => x.ej)))];
  return html`<section class="tarjeta"><div class="titulo mes"><button class="redondo" data-a="mes" data-s="-1" aria-label="Mes anterior">${IC.atras}</button><h2>${nombreMes(d)}</h2><button class="redondo" data-a="mes" data-s="1" aria-label="Mes siguiente" ${si(ui.mes >= 0, 'disabled')}>${IC.sigue}</button></div>
      <div class="calendario">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => html`<span>${x}</span>`)}${Array.from({ length: primero }, () => html`<i></i>`)}${Array.from({ length: nd }, (_, i) => { const s = porDia.get(i + 1), hoy = L.sumarDias(d, i) === L.inicioDia(ahora); return s ? html`<a href="#/sesion/${s.id}" class="${hoy ? 'hoy' : ''}" aria-label="${i + 1}: ${s.nombre}">${i + 1}</a>` : html`<b class="${hoy ? 'hoy' : ''}">${i + 1}</b>`; })}</div></section>
    <dl class="cuadros">${cuadro('Entrenos', t.entrenos, t.entrenos, a.entrenos)}${cuadro('Volumen', L.compacto(t.kilos), t.kilos, a.kilos)}${cuadro('Series', t.series, t.series, a.series)}${cuadro('Tiempo', L.duracion(t.minutos * 60000), t.minutos, a.minutos)}${e.perfil && kcal > 0 && cuadro('Calorías entrenando, más o menos', `${L.num(kcal)} kcal`, kcal, L.caloriasDe(e, antes))}</dl>
    ${a.entrenos > 0 && html`<p class="nota">Comparado con ${ui.mes === 0 ? 'los mismos días del mes anterior' : 'el mes anterior'}.</p>`}
    <section class="tarjeta"><h2>Por semana</h2>${chips('barras', [['kilos', 'Volumen'], ['series', 'Series'], ['entrenos', 'Entrenos'], ['minutos', 'Minutos'], ...(e.perfil && e.pesos.length ? [['kcal', 'Calorías']] : [])], ui.barras, 'Qué se mide')}${barras(sem, ui.barras)}</section>
    <section><div class="titulo"><h2>Tus ejercicios</h2></div>${ids.length ? html`<ul class="tarjeta lista-ej">${ids.map((id) => { const ej = L.buscarEjercicio(e, id), sin = L.historial(e, id).every((x) => x.series.every((s) => !s.kg)), l = L.linea(e, id, sin ? 'reps' : L.esLibre(ej.tipo) || L.esAsistida(ej.tipo) ? 'peso' : 'fuerza'); if (!l.puntos.length) return ''; const p = delta(l.puntos.at(-1).v, l.puntos[0].v), ayuda = !sin && L.esAsistida(ej.tipo); return html`<li><a href="#/ejercicio/${encodeURIComponent(id)}" data-pest="progreso">${mini(ej)}<span class="crece">${ej.nombre}<small class="${(ayuda ? p < 0 : p > 0) ? 'bien' : ''}">${l.puntos.length < 2 ? 'un entreno' : p === 0 || p === null ? 'igual que al empezar' : `${p > 0 ? '+' : '−'}${Math.abs(p)} % ${ayuda ? 'de ayuda ' : ''}desde el principio`}</small></span>${chispa(l.puntos.map((x) => x.v))}</a></li>`; })}</ul>` : html`<p class="vacio">Aquí verás cuánto subes en cada ejercicio. Aparece con tu primer entreno.</p>`}</section>`;
}
function musculos(e, ui, ahora) {
  const n = ui.rango, ses = L.entre(e, n === 7 ? L.inicioSemana(ahora) : L.sumarDias(ahora, -n), ahora + 1), sem = n === 7 ? 1 : n / 7;
  const g = L.seriesGrupo(e, ses), m = {};
  for (const s of ses) for (const [k, v] of Object.entries(L.seriesPorMusculo(e, s.ejercicios))) m[k] = (m[k] || 0) + v;
  const filas = Object.entries(GRUPOS).filter(([, x]) => x.musculos.length).map(([k, x]) => ({ ...x, v: Math.round((g[k] / sem) * 2) / 2 })), total = filas.reduce((t, x) => t + Math.min(1, x.v / x.meta), 0) / filas.length;
  const falta = filas.filter((x) => x.v < x.meta).sort((a, b) => a.v / a.meta - b.v / b.meta);
  return html`${chips('rango', [[7, 'Esta semana'], [30, '30 días'], [90, '90 días']], n, 'Periodo')}
    <div class="mapa-grande">${mapa(m, { etiqueta: 'Músculos entrenados' })}</div>${escalaCalor('Nada', 'Lo que más')}
    <section class="tarjeta"><div class="titulo"><h2>Series ${n === 7 ? 'esta semana' : 'por semana'}</h2><b>${Math.round(total * 100)} %</b></div>
      <ul class="medidores">${filas.map((x) => html`<li><span class="crece">${x.nombre}</span><i class="barra"><i class="calor ${x.v >= x.meta ? 'lleno' : ''}" style="width:${Math.min(100, Math.round((x.v / x.meta) * 100))}%"></i></i><b>${L.num(x.v, 1)}<small> / ${x.meta}</small></b></li>`)}</ul>
      <p class="nota">${falta.length ? `Lo que menos llevas: ${falta.slice(0, 2).map((x) => x.nombre.toLowerCase()).join(' y ')}.` : 'Todo cubierto.'} Una serie cuenta media para los músculos que solo ayudan.</p></section>`;
}
function corporal(e, ui, ahora) {
  const t = L.tendencia(e.pesos), r = L.ritmo(e.pesos, ahora), meta = e.ajustes.pesoMeta, u = t.at(-1);
  return html`${u ? html`${t.length < 2 ? html`<div class="peso-cab"><p><b class="enorme">${L.num(u.kg, 1)}</b> kg</p><small>Apúntalo unos días más y verás la gráfica.</small></div>` : html`<div class="titulo peso-cab"><h2>Tendencia</h2><small>último ${L.haceCuanto(u.t, ahora)}</small></div>`}
      ${t.length > 1 && grafica({ unidad: 'kg', suelto: true, meta, puntos: t.slice(-60).map((p) => ({ t: p.t, v: p.media, x: p.kg, mejor: `pesaste ${L.num(p.kg, 1)} kg` })) })}
      <dl class="cuadros"><div><dt>Ritmo</dt><dd>${r === null ? '–' : `${r > 0 ? '+' : r < 0 ? '−' : ''}${L.num(Math.abs(r))} kg`}</dd><small>${r === null ? 'faltan días' : 'por semana'}</small></div><div><dt>Desde el inicio</dt><dd>${u.media === t[0].media ? '0' : `${u.media > t[0].media ? '+' : '−'}${L.num(Math.abs(u.media - t[0].media), 1)}`} kg</dd></div><div><dt>Objetivo</dt><dd>${meta ? `${L.num(meta, 1)} kg` : '–'}</dd>${meta && html`<small>${Math.abs(u.media - meta) < 0.1 ? 'conseguido' : `faltan ${L.num(Math.abs(u.media - meta), 1)} kg`}</small>`}</div></dl>`
    : html`<p class="vacio">Pésate siempre igual: por la mañana y antes de desayunar. La app suaviza los altibajos y te enseña si bajas de verdad.</p>`}
    <button class="boton principal" data-a="pesarse">Apuntar peso</button><button class="boton" data-a="peso-meta">${meta ? 'Cambiar objetivo' : 'Poner un objetivo'}</button>
    ${composicionDe(e, ui, ahora)}
    ${t.length > 0 && html`<section class="tarjeta"><h2>Registros</h2><ul class="registros">${[...t].reverse().slice(0, 30).map((p) => html`<li><span class="crece">${fechaLarga(p.t)}</span><b>${L.num(p.kg, 1)} kg</b><button class="redondo" data-a="borrar-peso" data-t="${p.t}" aria-label="Borrar ${L.num(p.kg, 1)} kg del ${fechaCorta(p.t)}">${IC.quitar}</button></li>`)}</ul></section>`}`;
}
// Grasa y músculo: lo que la báscula sola no dice.
function composicionDe(e, ui, ahora) {
  const c = L.composicion(e, ahora), m = [...e.medidas].sort((a, b) => a.t - b.t);
  if (!e.perfil) return html`<section class="tarjeta"><h2>Grasa y músculo</h2><p class="nota">Con tu altura y tu año de nacimiento, la app calcula cuánto es grasa, cuánto gastas al día en reposo y las calorías de cada entreno.</p><button class="boton" data-a="perfil">Poner mis datos</button></section>`;
  if (!c) return html`<section class="tarjeta"><h2>Grasa y músculo</h2><p class="nota">Falta tu peso. Apúntalo y saldrá aquí.</p></section>`;
  const l = L.evolucion(e, ui.cuerpo), una = { grasa: '%', magra: 'kg', cintura: 'cm' }[ui.cuerpo], i = m[0], f = m.at(-1), con = m.length > 1 && [L.composicion(e, i.t), L.composicion(e, f.t)];
  const cambio = (x, u) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${L.num(Math.abs(x), 1)} ${u}`;
  return html`<section class="tarjeta"><div class="titulo"><h2>Grasa y músculo</h2><a class="accion" href="#/calorias">Cómo se calcula</a></div>
      <dl class="cifras fila-cifras"><div><dt>Grasa</dt><dd>${L.num(c.porc, 0)} %</dd></div><div><dt>Sin grasa</dt><dd>${L.num(c.magra, 1)} kg</dd></div><div><dt>En reposo</dt><dd>${L.num(Math.round(c.reposo / 10) * 10)} kcal</dd></div></dl>
      ${m.length > 1 && html`${chips('cuerpo', [['grasa', 'Grasa'], ['magra', 'Sin grasa'], ['cintura', 'Cintura']], ui.cuerpo, 'Qué se mide')}${l.length > 1 ? evolucionSvg(l, una) : ''}${con[0].cinta && con[1].cinta && html`<p class="nota">Desde la primera vez: ${cambio(con[1].grasa - con[0].grasa, 'kg')} de grasa, ${cambio(con[1].magra - con[0].magra, 'kg')} de lo demás y ${cambio(f.cintura - i.cintura, 'cm')} de cintura.</p>`}`}
      <p class="nota">${!c.cinta ? 'Calculado por peso y altura. Mídete la cintura y el cuello y saldrá mejor.' : m.length < 2 ? 'Vuelve a medirte en unas semanas y verás cómo cambia.' : `Última medida: ${L.haceCuanto(f.t, ahora)}.`}</p>
      <button class="boton" data-a="medirse">Apuntar medidas</button></section>
    ${m.length > 0 && html`<section class="tarjeta"><h2>Medidas</h2><ul class="registros">${[...m].reverse().slice(0, 20).map((p) => html`<li><span class="crece">${fechaCorta(p.t)}<small>Cuello ${L.num(p.cuello, 1)}${p.cadera && `, cadera ${L.num(p.cadera, 1)}`}</small></span><b>Cintura ${L.num(p.cintura, 1)} cm</b><button class="redondo" data-a="borrar-medida" data-t="${p.t}" aria-label="Borrar las medidas del ${fechaCorta(p.t)}">${IC.quitar}</button></li>`)}</ul></section>`}`;
}
// Gráfica sencilla: la pantalla ya tiene la del peso, que es la que se toca.
function evolucionSvg(p, unidad) {
  const w = 340, h = 150, x0 = 38, y1 = h - 24, vs = p.map((q) => q.v), t = marcas(Math.min(...vs), Math.max(...vs));
  const X = (q) => x0 + 10 + ((q.t - p[0].t) / (p.at(-1).t - p[0].t || 1)) * (w - x0 - 22), Y = (v) => y1 - ((v - t[0]) / (t.at(-1) - t[0])) * (y1 - 14);
  return html`<svg class="grafica" viewBox="0 0 ${w} ${h}" role="img" aria-label="De ${L.num(p[0].v, 1)} a ${L.num(p.at(-1).v, 1)} ${unidad} en ${p.length} medidas">${t.map((v) => html`<line class="reja" x1="${x0}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ejey" x="${x0 - 6}" y="${Y(v) + 4}">${L.num(v)}</text>`)}
    <polyline class="trazo" points="${p.map((q) => `${X(q).toFixed(1)},${Y(q.v).toFixed(1)}`).join(' ')}"/>${p.map((q) => html`<circle class="punto" cx="${X(q).toFixed(1)}" cy="${Y(q.v).toFixed(1)}" r="4"/>`)}<text class="ejex ini" x="${x0}" y="${h - 5}">${fechaCorta(p[0].t)}</text><text class="ejex fin" x="${w}" y="${h - 5}">${fechaCorta(p.at(-1).t)}</text></svg>`;
}
const listado = (e, ui) => porMeses(e, ui);
export function sesion(e, id) {
  const s = e.sesiones.find((x) => x.id === id);
  if (!s) return null;
  const r = L.resumen(e, s);
  return html`${cab(s.nombre)}<p class="nota">${fechaLarga(s.inicio)}</p><div class="mapa-grande">${mapa(L.seriesPorMusculo(e, s.ejercicios))}</div>
    <dl class="cifras fila-cifras"><div><dt>Tiempo</dt><dd>${L.duracion(r.ms)}</dd></div><div><dt>Volumen</dt><dd>${L.num(r.kilos)} kg</dd></div><div><dt>Récords</dt><dd>${r.records.length}</dd></div></dl>${tarjetaKcal(e, s)}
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
    <h3 class="apartado">Tú</h3>
    <section class="tarjeta"><h2>Tus datos</h2><p class="nota">${e.perfil ? `${mayus(e.perfil.sexo)}, ${L.num(e.perfil.altura)} cm, ${L.edadDe(e.perfil, ahora)} años${e.pesos.length ? ` y ${L.num(L.pesoEn(e, ahora), 1)} kg` : ''}.` : 'Para calcular las calorías de cada entreno y cómo cambia tu cuerpo.'} Se quedan en este móvil.</p><button class="boton" data-a="perfil">${e.perfil ? 'Cambiar' : 'Poner mis datos'}</button></section>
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
const UNI = { kilos: 'kg', series: 'series', entrenos: 'entrenos', minutos: 'min', kcal: 'kcal' };
function barras(d, medida) {
  const w = 340, h = 172, x0 = 38, y1 = h - 22, t = marcas(0, Math.max(1, ...d.map((x) => x.v)), true), Y = (v) => y1 - (v / t.at(-1)) * (y1 - 8), col = (w - x0) / d.length, u = d.length - 1;
  const eje = (v) => (v >= 10000 ? `${L.num(v / 1000, 1)}K` : L.num(v));
  return html`<div class="lectura" id="lectura" aria-live="polite">${lecturaBarra(d, medida, u)}</div><svg class="grafica barras" id="barras" viewBox="0 0 ${w} ${h}" role="img" aria-label="Últimas 12 semanas en ${UNI[medida]}: ${d.map((x) => L.num(x.v)).join(', ')}">
    ${t.map((v) => html`<line class="reja" x1="${x0}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ejey" x="${x0 - 6}" y="${Y(v) + 4}">${eje(v)}</text>`)}
    ${d.map((x, i) => { const bx = x0 + i * col + (col - 17) / 2, y = Y(x.v), r = Math.min(4, y1 - y); return html`<g data-k="${i}" class="${i === u ? 'sel' : ''}"><rect class="zona" x="${x0 + i * col}" y="0" width="${col}" height="${y1}"/>${x.v > 0 && html`<path d="M${bx} ${y1}V${y + r}q0 ${-r} ${r} ${-r}h${17 - 2 * r}q${r} 0 ${r} ${r}V${y1}z"/>`}</g>${(u - i) % 3 === 0 && html`<text class="ejex" x="${bx + 8.5}" y="${h - 5}">${i === u ? 'Ahora' : fechaCorta(x.t)}</text>`}`; })}</svg>`;
}
export const lecturaBarra = (d, m, i) => html`<b>${L.num(d[i].v)} ${UNI[m]}</b><span>${i === d.length - 1 ? 'Esta semana' : `Semana del ${fechaCorta(d[i].t)}`}</span>`;
export function grafica(d) {
  const p = d.puntos, w = 340, h = 196, x0 = 38, x1 = w - 12, y0 = 12, y1 = h - 24;
  const vs = p.flatMap((q) => [q.v, ...(d.suelto ? [q.x] : [])]).concat(d.meta ? [d.meta] : []), t = marcas(Math.min(...vs), Math.max(...vs));
  const X = (q) => x0 + 6 + ((q.t - p[0].t) / (p.at(-1).t - p[0].t || 1)) * (x1 - x0 - 6), Y = (v) => y1 - ((v - t[0]) / (t.at(-1) - t[0])) * (y1 - y0);
  const pt = p.map((q) => [X(q).toFixed(1), Y(q.v).toFixed(1)]), u = pt.at(-1), ln = pt.map((q) => q.join()).join(' ');
  return html`<div class="lectura" id="lectura" aria-live="polite">${lectura(d.unidad, p.at(-1))}</div>
    <svg class="grafica toca" id="grafica" tabindex="0" viewBox="0 0 ${w} ${h}" role="img" data-unidad="${d.unidad}" data-p="${JSON.stringify(p.map((q, i) => ({ t: q.t, v: q.v, mejor: q.mejor, x: +pt[i][0], y: +pt[i][1] })))}" aria-label="De ${L.num(p[0].v)} a ${L.num(p.at(-1).v)} ${d.unidad} en ${p.length} registros">
      <defs><linearGradient id="fundido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f8f" stop-opacity=".32"/><stop offset="1" stop-color="#ff8f8f" stop-opacity="0"/></linearGradient></defs>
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
// Tras tocar la X: cuántas le salieron antes de fallar. De un toque, sin teclado.
export const fallo = (tipo, kg, tope) => { const u = L.unidadDe(tipo), paso = TIPOS[tipo].mide === 'segundos' ? 5 : 1; return html`<form method="dialog" class="fallo"><header class="cab"><h2>${kg ? `Fallo con ${L.esLibre(tipo) ? '+' : ''}${L.num(kg)} kg${L.esAsistida(tipo) ? ' de ayuda' : ''}` : 'Serie fallada'}</h2><button class="redondo" type="button" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header>
  <p class="nota">${paso > 1 ? `¿Cuántos ${u.varias} has aguantado?` : `¿Cuántas ${u.varias} te han salido?`}</p><button class="boton" value="0">${paso > 1 ? 'Ninguno' : 'Ninguna'}</button><div class="cuantas">${Array.from({ length: Math.min(30, Math.ceil(tope / paso)) }, (_, k) => html`<button value="${(k + 1) * paso}">${(k + 1) * paso}</button>`)}</div></form>`; };
export const opciones = (titulo, l) => html`<div><header class="cab"><h2>${titulo}</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header><ul class="opciones">${l.map((o) => html`<li><button data-a="opcion" data-v="${o.v}" class="${o.clase || ''}" aria-pressed="${String(!!o.activa)}">${o.icono ? IC[o.icono] : o.letra ? html`<span class="num t${o.letra}">${o.letra}</span>` : ''}<span class="crece">${o.t}${o.sub && html`<small>${o.sub}</small>`}</span>${o.activa && IC.hecho}</button></li>`)}</ul></div>`;
export const elegir = (e, grupos) => html`<div class="elegir"><header class="cab"><h2>Elige ejercicio</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header>
  <label class="busca">${IC.lupa}<input id="busca" type="search" placeholder="Buscar" aria-label="Buscar ejercicio" autocomplete="off" data-c="busca"></label>${filtros(grupos, 'filtro')}<div class="resultados" id="resultados">${resultados(e, '', grupos)}</div></div>`;
// Qué se entrena hoy: se tocan los músculos y se empieza sin ningún ejercicio puesto.
export function queEntrenas(e, ahora, elegidos, cambiando) {
  const f = L.fatiga(e, ahora), a = e.activa;
  return html`<div class="que"><header class="cab"><h2>¿Qué entrenas hoy?</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header>
    <div class="musculos" role="group" aria-label="Músculos de hoy">${Object.entries(GRUPOS).map(([g, x]) => { const d = L.descansado(f, x.musculos); return html`<button data-a="musculo" data-v="${g}" aria-pressed="${String(elegidos.includes(g))}">${iconoGrupo(x)}<b>${x.nombre}</b>${x.musculos.length > 0 && html`<small class="${d < 50 ? 'caliente' : ''}">${d} %</small>`}</button>`; })}</div>
    <p class="nota centro">Toca uno o varios. El % es lo descansado que está.</p>
    <button class="boton principal" id="que-si" data-a="${cambiando ? 'cambiar-hoy' : 'empezar-hoy'}">${textoQue(elegidos, cambiando)}</button>
    ${!cambiando && a && html`<a class="boton" href="#/entreno">Seguir con ${a.nombre}</a>`}</div>`;
}
export const textoQue = (g, cambiando) => (cambiando ? 'Guardar' : g.length ? `Empezar ${L.nombreDe(g).toLowerCase()}` : 'Empezar sin elegir');
export function resultados(e, texto, grupo) {
  const t = texto.trim(), { lista, fuera } = L.buscarEnTodos(e, texto, grupo), l = L.porCostumbre(e, lista);
  return html`${fuera && DE_OTRO}${l.map((x) => html`<button data-a="escoger" data-id="${x.id}"><span class="mini">${crudo(luego(x))}</span><span class="crece">${x.nombre}<small>${GRUPOS[x.grupo].nombre}, ${TIPOS[x.tipo].nombre.toLowerCase()}</small></span>${IC.mas}</button>`)}${!l.length && html`<p class="nota">No está en la lista.</p>`}<button class="boton" data-a="crear-ejercicio">${t ? `Crear «${t}»` : 'Crear ejercicio propio'}</button>`;
}
export const crear = (nombre, grupo) => html`<div><h2>Ejercicio propio</h2><label class="campo">Nombre<input id="c-nombre" type="text" maxlength="50" autocomplete="off" value="${nombre}"></label>
  <label class="campo">Músculo<select id="c-grupo">${Object.entries(GRUPOS).map(([g, x]) => html`<option value="${g}" ${si(g === grupo, 'selected')}>${x.nombre}</option>`)}</select></label>
  <label class="campo">Se hace con<select id="c-tipo">${Object.entries(TIPOS).map(([k, t]) => html`<option value="${k}">${t.nombre}</option>`)}</select></label>
  <button class="boton principal" data-a="guardar-ejercicio">Crear</button><button class="boton" data-a="cerrar">Cancelar</button></div>`;
export const verEscalera = (c) => { const t = L.tramosDe(c); return `${t.join(', ')}: ${t.reduce((a, b) => a + b, 0)} repeticiones en total.`; };
export function escalera(x) {
  const c = x.esc ?? { de: 3, a: 7, desc: 15 }, n = (id, t, v) => html`<label>${t}<input id="${id}" type="text" inputmode="numeric" autocomplete="off" maxlength="3" data-c="escalera" value="${v}"></label>`;
  return html`<form method="dialog"><h2>Escalera</h2><p class="nota">Tramos seguidos con el mismo peso y casi sin descanso. Toda la escalera cuenta como una serie.</p>
    <div class="objetivo">${n('e-de', 'Empieza en', c.de)}${n('e-a', 'Acaba en', c.a)}${n('e-desc', 'Descanso (s)', c.desc)}${n('e-veces', 'Escaleras', x.esc ? x.veces : 1)}</div>
    <p class="nota" id="e-ver">${verEscalera(c)}</p>
    <button class="boton principal" value="si">${x.esc ? 'Cambiar' : 'Poner escalera'}</button>${x.esc && html`<button class="boton" value="quitar">Quitar escalera</button>`}<button class="boton" value="">Cancelar</button></form>`;
}
export const pedirNumero = (o) => html`<form method="dialog"><h2>${o.titulo}</h2>${o.texto && html`<p class="nota">${o.texto}</p>`}<div class="numero"><button type="button" data-a="numero" data-s="-0.1" aria-label="Bajar">${IC.menos}</button><label><input id="n-valor" type="text" inputmode="decimal" autocomplete="off" value="${L.num(o.valor, 1)}" placeholder="0" aria-label="${o.titulo}"><span>kg</span></label><button type="button" data-a="numero" data-s="0.1" aria-label="Subir">${IC.mas}</button></div><button class="boton principal" value="si">Guardar</button>${o.quitar && html`<button class="boton" value="quitar">${o.quitar}</button>`}</form>`;
// Datos del cuerpo. El navegador no deja aceptar si falta algo o no cuadra.
const casilla = (id, rotulo, valor, patron, ayuda, pide = true) => html`<label class="campo">${rotulo}<input id="${id}" type="text" inputmode="decimal" autocomplete="off" pattern="${patron}" title="${ayuda}" placeholder="${ayuda}" value="${valor == null ? '' : String(valor).replace('.', ',')}" ${pide && crudo('required')}></label>`;
export const pedirPerfil = (p, kg) => html`<form method="dialog"><h2>Tus datos</h2><p class="nota">Solo se guardan en este móvil.</p>
  <label class="campo">Sexo (las fórmulas cambian)<select id="p-sexo" required><option value="">Elige</option>${[['hombre', 'Hombre'], ['mujer', 'Mujer']].map(([v, t]) => html`<option value="${v}" ${si(p?.sexo === v, 'selected')}>${t}</option>`)}</select></label>
  ${casilla('p-altura', 'Altura (cm)', p?.altura, '1[0-9]{2}|2[0-4][0-9]', 'En centímetros: 175')}${casilla('p-nace', 'Año de nacimiento', p?.nace, '19[2-9][0-9]|20[01][0-9]', 'Los cuatro números: 1995')}${casilla('p-kg', 'Peso (kg)', kg, '[2-9][0-9]([.,][0-9])?|[1-3][0-9]{2}([.,][0-9])?', 'Por ejemplo: 78,5')}
  <button class="boton principal" value="si">Guardar</button><button class="boton" value="" formnovalidate>Cancelar</button></form>`;
export const pedirMedidas = (p, m) => html`<form method="dialog"><h2>Apuntar medidas</h2><p class="nota">Con una cinta métrica, de pie y sin meter tripa. La cintura, a la altura del ombligo; el cuello, justo debajo de la nuez${p.sexo === 'mujer' && '; la cadera, por lo más ancho'}. Mejor siempre a la misma hora.</p>
  ${casilla('m-cintura', 'Cintura (cm)', m?.cintura, '[4-9][0-9]([.,][0-9])?|1[0-9]{2}([.,][0-9])?', 'Por ejemplo: 86,5')}${casilla('m-cuello', 'Cuello (cm)', m?.cuello, '[2-7][0-9]([.,][0-9])?', 'Por ejemplo: 39')}${p.sexo === 'mujer' && casilla('m-cadera', 'Cadera (cm)', m?.cadera, '[5-9][0-9]([.,][0-9])?|1[0-9]{2}([.,][0-9])?', 'Por ejemplo: 98')}
  <button class="boton principal" value="si">Guardar</button><button class="boton" value="" formnovalidate>Cancelar</button></form>`;
export const pedirTexto = (o) => html`<form method="dialog"><h2>${o.titulo}</h2><p class="nota">${o.texto}</p><textarea id="n-texto" rows="4" maxlength="300" aria-label="${o.titulo}">${o.valor}</textarea><button class="boton principal" value="si">Guardar</button></form>`;
const COLOR = { 25: ['#d13b40', 92], 20: ['#3f7fd6', 92], 15: ['#d9a514', 82], 10: ['#1c8a55', 70], 5: ['#e8e6e1', 54], 2.5: ['#565b66', 44], 1.25: ['#9aa0aa', 34] };
export function discos(kg, barra) {
  const d = L.discos(kg, barra);
  return html`<div><header class="cab"><h2>Discos para ${L.num(kg)} kg</h2><button class="redondo" data-a="cerrar" aria-label="Cerrar">${IC.quitar}</button></header>
    ${!d ? html`<p class="nota">La barra sola ya pesa ${barra} kg.</p>` : html`<svg class="dibujo-barra" viewBox="0 0 320 110" role="img" aria-label="Discos en cada lado: ${d.lado.map((x) => L.num(x)).join(', ') || 'ninguno'}"><rect x="0" y="51" width="70" height="8" fill="#6d727c"/><rect x="66" y="47" width="250" height="16" rx="3" fill="#6d727c"/><rect x="60" y="34" width="12" height="42" rx="3" fill="#a9aeb8"/>${d.lado.map((x, i) => crudo(`<g transform="translate(${76 + i * 31} 0)"><rect y="${55 - COLOR[x][1] / 2}" width="28" height="${COLOR[x][1]}" rx="5" fill="${COLOR[x][0]}"/><text x="14" y="59" fill="${[5, 15, 1.25].includes(x) ? '#141518' : '#fff'}">${L.num(x)}</text></g>`))}</svg>
    <p class="centro"><b>${d.lado.length ? `Cada lado: ${d.lado.map((x) => L.num(x)).join(' + ')}` : 'La barra sola'}</b></p><p class="nota centro">Barra de ${barra} kg.${d.falta > 0 ? ` Faltan ${L.num(d.falta)} kg por lado que no salen con discos normales.` : ''}</p>`}</div>`;
}

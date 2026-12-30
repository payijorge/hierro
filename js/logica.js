// Cálculos puros: sin pantalla ni almacenamiento. Se prueban con `node --test`.
import { EJERCICIOS, DE_FABRICA, TIPOS, GRUPOS, MUSCULOS, RANGOS, LOGROS, RITMOS } from './datos.js';

export const VERSION_DATOS = 2;
const copia = (x) => JSON.parse(JSON.stringify(x));
const HORA = 3600000;

export function estadoInicial() {
  return {
    v: VERSION_DATOS, rutinas: [], rotacion: [], cola: [],
    propios: [], sesiones: [], activa: null, pesos: [], notas: {}, perfil: null, medidas: [],
    ajustes: { meta: 4, sonido: true, barra: 20, pesoMeta: null, mover: null, auto: false, cuenta: null }, ultimaCopia: null,
  };
}

/* ---------- Números y fechas ---------- */
export function leerNumero(texto) {
  const limpio = String(texto ?? '').trim().replace(',', '.');
  if (!/^\d+(\.\d*)?$|^\.\d+$/.test(limpio)) return null;
  return Math.round(parseFloat(limpio) * 100) / 100;
}
export const num = (n, dec = 2) => (n == null ? '' : new Intl.NumberFormat('es-ES', { maximumFractionDigits: dec, useGrouping: 'always' }).format(n));
export const compacto = (n) => (n >= 10000 ? `${num(n / 1000, 1)} t` : `${num(n, 0)} kg`);

export function inicioDia(ms) { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
export function inicioSemana(ms) {
  const d = new Date(inicioDia(ms));
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}
export const inicioMes = (ms, k = 0) => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth() + k, 1).getTime(); };
export function sumarDias(ms, dias) { const d = new Date(ms); d.setDate(d.getDate() + dias); return d.getTime(); }
export function diasEntre(antes, ahora) {
  const dia = (ms) => { const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  return Math.round((dia(ahora) - dia(antes)) / 86400000);
}
export function haceCuanto(ms, ahora) {
  const n = diasEntre(ms, ahora);
  if (n <= 0) return 'hoy';
  if (n === 1) return 'ayer';
  if (n < 14) return `hace ${n} días`;
  if (n < 60) return `hace ${Math.round(n / 7)} semanas`;
  return `hace ${Math.round(n / 30)} meses`;
}
export function duracion(ms) {
  const min = Math.max(0, Math.round(ms / 60000));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
}
export function crono(ms) {
  const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------- Ejercicios ---------- */
const PORID = new Map(EJERCICIOS.map((e) => [e.id, e]));
// Unilateral: el mismo ejercicio con un brazo o una pierna cada vez. Lleva "~1" en el id, así tiene su propio historial.
const UNI = '~1';
export const baseDe = (id) => (id.endsWith(UNI) ? id.slice(0, -UNI.length) : id);
export const esUni = (id) => id.endsWith(UNI);
export const cambiarLado = (id) => (esUni(id) ? baseDe(id) : id + UNI);
// Fuera los que ya se hacen con un lado o no tiene sentido hacerlos así.
const SIN_UNI = new Set(['remo-mancuerna', 'zancadas', 'bulgara', 'elevaciones-laterales-polea', 'hack', 'encogimientos', 'pullover-maquina']);
export const admiteUni = (ej) => ['maquina', 'polea', 'mancuerna', 'palancas'].includes(ej.tipo) && ej.grupo !== 'abdomen' && !ej.solo && !SIN_UNI.has(baseDe(ej.id));
export const miembroDe = (ej) => (ej.grupo === 'pierna' ? 'pierna' : 'brazo');
// Qué se apunta en cada tipo: kilos o km, y repeticiones, segundos o minutos.
export const esLibre = (tipo) => !!TIPOS[tipo]?.libre;
// Máquinas que ayudan: los kg quitan peso. Con 0 es que no lo apuntó (sin ayuda se hace el ejercicio normal).
export const esAsistida = (tipo) => !!TIPOS[tipo]?.asiste;
export const cargaDe = (tipo) => (tipo === 'cardio' ? 'km' : 'kg');
const UNIDADES = { segundos: { corta: 's', una: 'segundo', varias: 'segundos', columna: 'Seg.' }, minutos: { corta: 'min', una: 'minuto', varias: 'minutos', columna: 'Min.' } };
export const unidadDe = (tipo) => UNIDADES[TIPOS[tipo]?.mide] ?? { corta: 'rep.', una: 'repetición', varias: 'repeticiones', columna: 'Rep.' };
// El objetivo de un ejercicio que no ha hecho nunca.
export const deEntrada = (ej) => ({ ej: ej.id, ...({ cardio: { series: 1, min: 20, max: 30 }, aguante: { series: 3, min: 20, max: 45 } }[ej.tipo] ?? { series: 3, min: 8, max: 12 }), desc: ej.desc });
const encontrar = (estado, id) => PORID.get(id) || estado.propios.find((e) => e.id === id);
export const existeEjercicio = (estado, id) => { const b = encontrar(estado, baseDe(id)); return !!b && (!esUni(id) || admiteUni(b)); };
const enUni = (b) => { const m = miembroDe(b), un = m === 'pierna' ? 'una' : 'un', otro = m === 'pierna' ? 'la otra' : 'el otro'; return { ...b, id: b.id + UNI, uni: true, nombre: `${b.nombre} unilateral`, tec: b.tec.length ? [...b.tec, `Haz todas las repeticiones con ${un} ${m} y luego con ${otro}.`] : [] }; };
export function buscarEjercicio(estado, id) {
  const b = encontrar(estado, baseDe(id));
  if (!b) return { id, nombre: 'Ejercicio borrado', grupo: 'pecho', tipo: 'maquina', desc: 90, p: ['pecho'], s: [], tec: [], evita: '' };
  return esUni(id) ? enUni(b) : b;
}
export const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function filtrarEjercicios(estado, texto, grupo) {
  // Sin las de relleno: "curl con barra" y "curl barra" buscan lo mismo.
  const todas = sinTildes(texto).split(/\s+/).filter(Boolean), sueltas = todas.filter((p) => !/^(con|en|de|del|al|a|el|la|los|las|para|por)$/.test(p)), palabras = sueltas.length ? sueltas : todas;
  // Los unilaterales salen si se buscan o si ya los ha hecho alguna vez.
  const todos = [...estado.propios, ...EJERCICIOS], pide = /unil|un brazo|una mano|una pierna/.test(sinTildes(texto));
  const hechos = new Set(estado.sesiones.flatMap((s) => s.ejercicios.map((x) => x.ej)).filter(esUni));
  return todos.flatMap((e) => (admiteUni(e) && (pide || hechos.has(e.id + UNI)) ? [e, enUni(e)] : [e])).filter((e) => {
    if (grupo?.length && ![e.grupo, ...(e.tambien ?? [])].some((g) => [].concat(grupo).includes(g))) return false;
    const donde = sinTildes(`${e.nombre} ${GRUPOS[e.grupo].nombre} ${TIPOS[e.tipo].nombre} ${e.otros ?? ''} ${e.tipo === 'palancas' ? 'palanca' : ''} ${e.uni ? (e.grupo === 'pierna' ? 'a una pierna' : 'a un brazo a una mano') : ''}`);
    return palabras.every((p) => donde.includes(p));
  });
}

// Si lo que busca no está en los músculos marcados, se busca en todos: que no parezca que el ejercicio no existe.
export function buscarEnTodos(estado, texto, grupo) {
  const lista = filtrarEjercicios(estado, texto, grupo);
  if (lista.length || !texto.trim() || !grupo?.length) return { lista, fuera: false };
  const otros = filtrarEjercicios(estado, texto);
  return { lista: otros, fuera: otros.length > 0 };
}

/* ---------- Turno: qué rutina toca ---------- */
export function colaValida(estado) {
  const existe = (id) => estado.rutinas.some((r) => r.id === id);
  const cola = estado.cola.filter(existe);
  return cola.length ? cola : estado.rotacion.filter(existe);
}
export const rutinaQueToca = (estado) => colaValida(estado)[0] ?? null;
// Al hacer una rutina se tacha su primer turno. Las que se saltan siguen esperando.
export function tacharDeCola(estado, rutinaId) {
  const cola = colaValida(estado);
  const i = cola.indexOf(rutinaId);
  if (i >= 0) cola.splice(i, 1);
  return cola.length ? cola : colaValida({ ...estado, cola: [] });
}

/* ---------- Series. t: N normal, C calentamiento, D descendente, F al fallo ---------- */
export const TIPOS_SERIE = { N: 'Normal', C: 'Calentamiento', D: 'Descendente', d: 'Bajada de dropset', F: 'Al fallo', E: 'Inicio de escalera', e: 'Tramo de escalera' };
export const efectivas = (series) => series.filter((s) => s.t !== 'C');
// Serie fallada (fallo: true): la intentó y no le salieron todas. Las que sí le salieron cuentan; con 0 no es marca ni récord de nada.
const conMarca = (series) => efectivas(series).filter((s) => s.reps > 0);
export function desmarcar(s) { s.hecha = false; if (s.fallo && !s.reps) s.reps = null; delete s.fallo; }
// Escalera: tramos seguidos casi sin descanso (3, 4, 5, 6 y 7). "E" abre y "e" sigue. Toda la escalera cuenta como una serie.
export const esTramo = (s) => s?.t === 'E' || s?.t === 'e';
// Dropset: una serie y, sin descansar, sus bajadas de peso (t: 'd') justo detrás. Todo junto cuenta como una serie.
export const esBajada = (s) => s?.t === 'd';
export const principales = (series) => efectivas(series).filter((s) => !esBajada(s));
// Cada serie con sus bajadas: [[12,5 kg, 10 kg, 5 kg], [12,5 kg]].
export const conBajadas = (series) => efectivas(series).reduce((l, s) => { if (esBajada(s) && l.length) l.at(-1).push(s); else l.push([s]); return l; }, []);
// La misma serie, o la misma bajada, de otro día.
export function pareja(series, j, otras) { const l = conBajadas(series.slice(0, j + 1)); return conBajadas(otras)[l.length - 1]?.[l.at(-1).length - 1] ?? null; }
// Una bajada que se queda sin su serie pasa a ser una serie normal.
export const enderezar = (series) => { series.forEach((s, i) => { if (esBajada(s) && (!i || series[i - 1].t === 'C')) s.t = 'N'; }); return series; };
export function ponerBajada(x, j) {
  let k = j + 1;
  while (esBajada(x.series[k])) k++;
  x.series.splice(k, 0, filaVacia('d'));
  return k;
}
// A qué serie va el dropset: la última hecha o la que toca ahora. Si una de las dos ya lleva bajadas, sigue con ella.
export function paraBajar(x) {
  const l = x.series.map((s, i) => (s.t === 'C' || esBajada(s) ? -1 : i)).filter((i) => i >= 0), hecha = l.filter((i) => x.series[i].hecha).at(-1) ?? -1;
  const dos = [l.find((i) => i > hecha && !x.series[i].hecha), hecha].filter((i) => i >= 0), ya = dos.find((i) => esBajada(x.series[i + 1]));
  return { sitios: ya >= 0 ? [ya] : dos.reverse(), otra: ya >= 0 };
}
// Más o menos un 20 % menos. En las máquinas asistidas, bajar es poner más ayuda.
export function pesoBajada(tipo, kg) {
  const { paso } = TIPOS[tipo];
  if (esAsistida(tipo)) return kg + 2 * paso;
  return kg <= paso ? kg : Math.max(paso, Math.min(kg - paso, Math.round((kg * 0.8) / paso) * paso));
}
export const cuentan = (series) => series.filter((s, i) => s.t !== 'C' && !esBajada(s) && !(s.t === 'e' && esTramo(series[i - 1]))).length;
export const tramosDe = (esc) => Array.from({ length: Math.min(20, Math.abs(esc.a - esc.de) + 1) }, (_, i) => esc.de + i * Math.sign(esc.a - esc.de));
export function posicionTramo(series, j) { let k = j; while (series[k].t === 'e' && esTramo(series[k - 1])) k--; return j - k; }
const nuevaEscalera = (esc) => tramosDe(esc).map((_, i) => filaVacia(i ? 'e' : 'E'));
export const anadirSerie = (x) => { x.series.push(...(x.esc ? nuevaEscalera(x.esc) : [filaVacia()])); };
export function quitarEscalera(x) {
  delete x.esc;
  x.series = x.series.filter((s) => s.hecha || !esTramo(s)).map((s) => (esTramo(s) ? { ...s, t: 'N' } : s));
  if (!efectivas(x.series).length) { x.objetivo = 3; x.series.push(filaVacia(), filaVacia(), filaVacia()); }
}
// Lo ya hecho no se pierde. Si alguien la apuntó como series sueltas (3, 4, 5…), se reconoce y se agrupa.
export function ponerEscalera(x, esc, veces) {
  if (x.esc) quitarEscalera(x);
  const quiere = tramosDe(esc), l = x.series.filter((s) => s.hecha || s.t === 'C');
  let hechas = 0;
  for (let i = 0; i + quiere.length <= l.length; i++) {
    if (!quiere.every((n, k) => l[i + k].hecha && l[i + k].t === 'N' && l[i + k].reps === n)) continue;
    quiere.forEach((_, k) => { l[i + k] = { ...l[i + k], t: k ? 'e' : 'E' }; });
    hechas++;
    i += quiere.length - 1;
  }
  for (let i = hechas; i < veces; i++) l.push(...nuevaEscalera(esc));
  Object.assign(x, { esc, objetivo: veces, series: l });
}
// Para leer el historial: una escalera con el mismo peso va en una sola línea.
export function agrupar(series) {
  const l = [];
  for (const s of series) {
    const u = l.at(-1);
    if (esBajada(s) && u && u.t !== 'C') { (u.bajadas ??= []).push(s); continue; }
    if (s.t === 'e' && u && esTramo(u) && u.kg === s.kg) { u.lista.push(s.reps); if (s.fallo) u.fallo = true; } else l.push({ ...s, lista: [s.reps] });
  }
  return l;
}
// Lo que se guarda en una rutina o se repite otro día.
export const comoPlan = (x) => ({ ej: x.ej, series: Math.max(1, cuentan(x.series)), min: x.min, max: x.max, desc: x.desc, ...(x.esc && x.series.some(esTramo) && { esc: x.esc }) });
// Las mancuernas se apuntan por unidad y los unilaterales por lado, así que mueven el doble.
// Los segundos, los minutos y la ayuda de una máquina no son kilos movidos.
export const volumen = (tipo, series, uni = false) => (TIPOS[tipo]?.mide || esAsistida(tipo) ? 0 : series.reduce((t, s) => t + s.kg * s.reps * (tipo === 'mancuerna' || uni ? 2 : 1), 0));
// Fórmula de Epley: lo que se podría levantar a una sola repetición.
export const fuerza = (s) => (s.reps <= 1 ? s.kg : s.kg * (1 + s.reps / 30));

export function historial(estado, ejId, antesDe = Infinity) {
  return estado.sesiones.filter((s) => s.inicio < antesDe)
    .map((s) => ({ sesion: s, series: s.ejercicios.filter((e) => e.ej === ejId).flatMap((e) => e.series) }))
    .filter((x) => x.series.length).sort((a, b) => a.sesion.inicio - b.sesion.inicio);
}
// En cardio mandan los km y, con los mismos, tardar menos; sin km, cuentan los minutos.
export const puntos = (tipo, s) => (esAsistida(tipo) ? (s.kg ? 1e6 - s.kg * 1000 : 0) + s.reps : tipo === 'cardio' ? (s.kg ? s.kg * 1e6 - s.reps : s.reps) : esLibre(tipo) ? s.kg * 1000 + s.reps : fuerza(s));
export const mejorSerie = (tipo, series) => conMarca(series).reduce((m, s) => (!m || puntos(tipo, s) > puntos(tipo, m) ? s : m), null);
export const masPesada = (series) => conMarca(series).reduce((m, s) => (!m || s.kg > m.kg || (s.kg === m.kg && s.reps > m.reps) ? s : m), null);
// Es récord mover más peso que nunca, o mejorar la fuerza estimada. El calentamiento no cuenta.
export function esRecord(tipo, serie, anteriores) {
  const antes = conMarca(anteriores);
  if (!antes.length || serie.t === 'C' || !serie.reps) return false;
  return (!esAsistida(tipo) && serie.kg > masPesada(antes).kg) || puntos(tipo, serie) > puntos(tipo, mejorSerie(tipo, antes)) + 1e-9;
}
// Su récord en un ejercicio y el día que lo hizo. peso: la serie más pesada, solo si es otra. Si lo ha igualado después, vale la primera vez.
// Con desde y hasta, solo lo de esos días: así sale el de un mes.
export function recordDe(estado, id, desde = 0, hasta = Infinity) {
  const { tipo } = buscarEjercicio(estado, id), h = historial(estado, id, hasta).filter((x) => x.sesion.inicio >= desde), todas = h.flatMap((x) => x.series);
  const mejor = mejorSerie(tipo, todas), peso = masPesada(todas);
  if (!mejor) return null;
  const con = (serie) => ({ serie, sesion: h.find((x) => x.series.includes(serie)).sesion });
  return { tipo, mejor: con(mejor), peso: !esAsistida(tipo) && peso.kg > mejor.kg ? con(peso) : null };
}
export function recordsPorGrupo(estado, texto = '', grupo = null, desde = 0, hasta = Infinity) {
  const hechos = new Set(entre(estado, desde, hasta).flatMap((s) => s.ejercicios.map((x) => x.ej)));
  const l = filtrarEjercicios(estado, texto, grupo).filter((ej) => hechos.has(ej.id)).map((ej) => ({ ej, ...recordDe(estado, ej.id, desde, hasta) })).filter((x) => x.mejor);
  return Object.keys(GRUPOS).map((g) => ({ grupo: g, lista: l.filter((x) => x.ej.grupo === g).sort((a, b) => a.ej.nombre.localeCompare(b.ej.nombre, 'es')) })).filter((x) => x.lista.length);
}
// Los doce meses de un año, null en los que no lo hizo. global: ese mes hizo su mejor marca de siempre.
export function recordsDelAnio(estado, id, anio) {
  const g = recordDe(estado, id);
  return Array.from({ length: 12 }, (_, m) => { const r = recordDe(estado, id, new Date(anio, m, 1).getTime(), new Date(anio, m + 1, 1).getTime()); return r && { ...r, global: r.mejor.serie === g.mejor.serie }; });
}
export function textoSerie(tipo, s) {
  const u = unidadDe(tipo).corta;
  if ((esLibre(tipo) || esAsistida(tipo)) && !s.kg) return `${s.reps} ${u}`;
  if (esAsistida(tipo)) return `${num(s.kg)} kg de ayuda × ${s.reps}`;
  if (TIPOS[tipo]?.mide) return `${tipo === 'cardio' ? '' : '+'}${num(s.kg)} ${cargaDe(tipo)}, ${s.reps} ${u}`;
  return `${esLibre(tipo) ? '+' : ''}${num(s.kg)} kg × ${s.reps}`;
}

/* Hoy contra la última vez. estado: mas, menos, igual o mixto (sube una cosa y baja la otra). */
const signo = (n) => `${n > 0 ? '+' : '−'}${num(Math.abs(n))}`;
const cuantas = (n, una, varias) => `${num(Math.abs(n))} ${Math.abs(n) === 1 ? una : varias}`;
// En cardio, más km es mejor; con los mismos km, menos minutos; sin km, más minutos.
const estadoCardio = (dk, dr, km) => { const n = dk || (km ? -dr : dr); return n > 0 ? 'mas' : n < 0 ? 'menos' : 'igual'; };
export function compararSerie(hoy, antes, tipo) {
  if (!antes || hoy?.kg == null || !hoy.reps || (!antes.reps && hoy.kg < antes.kg)) return null;
  const dk = Math.round((hoy.kg - antes.kg) * 100) / 100, dr = hoy.reps - antes.reps;
  const u = unidadDe(tipo), c = cargaDe(tipo);
  const kg = dk && `${num(Math.abs(dk))} ${c}`, reps = dr && cuantas(dr, u.una, u.varias), va = (n) => (n > 0 ? 'más' : 'menos');
  if (tipo === 'cardio') {
    const partes = [kg && `${kg} ${va(dk)}`, reps && `${reps} ${va(dr)}`].filter(Boolean);
    return { estado: estadoCardio(dk, dr, hoy.kg), corto: [dk && `${signo(dk)} km`, dr && `${signo(dr)} min`].filter(Boolean), frase: `${partes.join(' y ') || 'Igual'} que la última vez` };
  }
  if (esAsistida(tipo)) {
    if (!hoy.kg !== !antes.kg) return null;
    const estado = !dk && !dr ? 'igual' : dk <= 0 && dr >= 0 ? 'mas' : dk >= 0 && dr <= 0 ? 'menos' : 'mixto';
    return { estado, corto: [dk && `${signo(dk)} kg`, dr && `${signo(dr)} ${u.corta}`].filter(Boolean), frase: `${[kg && `${kg} ${va(dk)} de ayuda`, reps && `${reps} ${va(dr)}`].filter(Boolean).join(' y ') || 'Igual'} que la última vez` };
  }
  const estado = !dk && !dr ? 'igual' : dk >= 0 && dr >= 0 ? 'mas' : dk <= 0 && dr <= 0 ? 'menos' : 'mixto';
  return {
    estado, corto: [dk && `${signo(dk)} kg`, dr && `${signo(dr)} ${u.corta}`].filter(Boolean),
    frase: `${estado === 'igual' ? 'Igual' : !dk || !dr ? `${kg || reps} ${va(dk || dr)}` : estado === 'mixto' ? `${kg} ${va(dk)} y ${reps} ${va(dr)}` : `${kg} y ${reps} ${va(dk)}`} que la última vez`,
  };
}
// Una serie intentada y fallada a 0 no es ni una de más ni una de menos.
const masOmenos = (validas, todas) => (validas * todas <= 0 ? 0 : Math.sign(validas) * Math.min(Math.abs(validas), Math.abs(todas)));
// Todo el ejercicio: cuenta la mejor serie y lo movido en total. El calentamiento, no.
export function compararEjercicio(tipo, hoy, antes) {
  const a = conMarca(antes ?? []), h = conMarca(hoy).filter((s) => s.kg != null);
  if (!a.length || !h.length) return null;
  const ayuda = esAsistida(tipo);
  if (ayuda && a.some((s) => s.kg) !== h.some((s) => s.kg)) return null;
  const suma = (l, f) => l.reduce((t, s) => t + f(s), 0), reps = (s) => s.reps, total = esLibre(tipo) || ayuda ? reps : (s) => s.kg * s.reps, tope = (l) => (ayuda ? mejorSerie(tipo, l).kg : Math.max(...l.map((s) => s.kg)));
  const dif = (f) => Math.round((f(h) - f(a)) * 100) / 100, u = unidadDe(tipo);
  if (tipo === 'cardio') {
    const km = (l) => suma(l, (s) => s.kg), dk = dif(km), dm = dif((l) => suma(l, reps)), estado = estadoCardio(dk, dm, km(h));
    return { estado, titulo: { mas: 'Mejor que la última vez', menos: 'Menos que la última vez', igual: 'Igual que la última vez' }[estado], cambios: [dk && `${signo(dk)} km`, dm && `${signo(dm)} min`].filter(Boolean), antes: mejorSerie(tipo, a), hoy: mejorSerie(tipo, h) };
  }
  const dk = dif(tope), dr = dif((l) => suma(l, reps)), ds = masOmenos(dif(cuentan), cuentan(hoy) - cuentan(antes)), dt = dif((l) => suma(l, total)), dp = dif((l) => puntos(tipo, mejorSerie(tipo, l)));
  const estado = !dk && !dr && !ds && !dt && !dp ? 'igual' : dp >= 0 && dt >= 0 ? 'mas' : dp <= 0 && dt <= 0 ? 'menos' : 'mixto';
  const titulo = estado === 'mixto' && ayuda && dk && dr ? `${dk > 0 ? 'Más' : 'Menos'} ayuda y ${dr > 0 ? 'más' : 'menos'} ${u.varias}` : estado === 'mixto' ? (dk > 0 && dr < 0 ? `Más peso y menos ${u.varias}` : dk < 0 && dr > 0 ? `Menos peso y más ${u.varias}` : 'Parecido a la última vez')
    : { mas: 'Mejor que la última vez', menos: 'Menos que la última vez', igual: 'Igual que la última vez' }[estado];
  return { estado, titulo, cambios: [dk && `${signo(dk)} kg de ${ayuda ? 'ayuda' : 'peso'}`, dr && `${signo(dr)} ${u.corta} en total`, ds && `${ds > 0 ? '+' : '−'}${cuantas(ds, 'serie', 'series')}`].filter(Boolean), antes: mejorSerie(tipo, a), hoy: mejorSerie(tipo, h) };
}

// Doble progresión: si la última vez se llegó al máximo en todas, toca subir el peso.
export function propuesta(tipo, objetivo, ultimas) {
  // De una fallada sin ninguna repetición, lo siguiente es sacar una.
  const u = principales(ultimas || []).map((s) => ({ ...s, reps: s.reps || 1 }));
  if (objetivo.esc) return { modo: 'escalera', series: u.map((s) => ({ kg: s.kg, reps: s.reps })) };
  if (!u.length) return { modo: 'primera', series: [] };
  if (tipo === 'cardio') return { modo: 'cardio', series: u.map((s) => ({ kg: s.kg, reps: s.reps })) };
  if (esAsistida(tipo) && u.every((s) => !s.kg)) return { modo: 'primera', series: u.map((s) => ({ kg: null, reps: s.reps })) };
  const completas = u.length >= objetivo.series && u.every((s) => s.reps >= objetivo.max && !s.fallo);
  const sinLastre = esLibre(tipo) && u.every((s) => !s.kg);
  if (esAsistida(tipo)) {
    const paso = TIPOS[tipo].paso, puede = u.some((s) => s.kg > paso);
    return { modo: !completas ? 'repetir' : puede ? 'subir' : 'lastre', series: u.map((s) => (completas && puede ? { kg: Math.max(paso, s.kg - paso), reps: objetivo.min } : { kg: s.kg || null, reps: s.reps })) };
  }
  if (completas && !sinLastre) return { modo: 'subir', series: u.map((s) => ({ kg: s.kg + TIPOS[tipo].paso, reps: objetivo.min })) };
  return { modo: completas ? 'lastre' : 'repetir', series: u.map((s) => ({ kg: s.kg, reps: s.reps })) };
}

// Lo que se ve en gris en una serie sin tocar: la propuesta, o lo que se está haciendo hoy.
export function sugerencia(tipo, x, i, ultimas) {
  const antes = principales(x.series.slice(0, i));
  if (i && esBajada(x.series[i])) {
    const p = x.series[i - 1], sug = sugerencia(tipo, x, i - 1, ultimas), kg = p.kg ?? sug.kg, reps = p.reps || sug.reps;
    // Si la otra vez venía del mismo peso, lo de la otra vez.
    const suya = pareja(x.series, i, ultimas || []), previa = suya && pareja(x.series, i - 1, ultimas);
    return suya && previa.kg === kg ? { kg: suya.kg, reps: suya.reps || 1 } : { kg: kg == null ? null : pesoBajada(tipo, kg), reps };
  }
  if (x.series[i].t === 'C') return { kg: esLibre(tipo) ? 0 : null, reps: 10 };
  if (x.esc && esTramo(x.series[i])) {
    const u = efectivas(ultimas || []), t = tramosDe(x.esc), hoy = [...antes].reverse().find((s) => s.kg != null);
    return { kg: hoy?.kg ?? (u[antes.length] ?? u.at(-1))?.kg ?? (esLibre(tipo) ? 0 : null), reps: t[Math.min(posicionTramo(x.series, i), t.length - 1)] };
  }
  const p = propuesta(tipo, { ...x, series: x.objetivo }, ultimas).series;
  const de = (n) => p[Math.min(n, p.length - 1)];
  const previa = [...antes].reverse().find((s) => (s.kg != null || s.hecha) && !(s.fallo && !s.reps));
  if (previa) {
    const base = p.length ? de(antes.indexOf(previa)) : null;
    if (!base || previa.kg !== base.kg) return { kg: previa.kg, reps: previa.reps ?? x.min };
  }
  if (!p.length) return { kg: esLibre(tipo) ? 0 : null, reps: x.min };
  return { ...de(antes.length) };
}

// Calentamiento según el peso de trabajo.
export function calentamiento(tipo, kg, barra = 20) {
  if (esLibre(tipo) || esAsistida(tipo) || !kg) return [];
  const paso = TIPOS[tipo].paso, min = tipo === 'barra' ? barra : paso;
  const red = (k) => Math.max(min, Math.round((kg * k) / paso) * paso);
  const s = (kg >= min * 2 ? [[0.4, 12], [0.6, 8], [0.8, 4]] : [[0.5, 10], [0.75, 5]]).map(([k, reps]) => ({ kg: red(k), reps }));
  return s.filter((x, i) => x.kg < kg && (!i || x.kg > s[i - 1].kg));
}

// Discos de cada lado de la barra.
export function discos(total, barra = 20, juego = [25, 20, 15, 10, 5, 2.5, 1.25]) {
  let resto = Math.round(((total - barra) / 2) * 100) / 100;
  if (resto < 0) return null;
  const l = [];
  for (const d of juego) while (resto >= d - 1e-9) { l.push(d); resto = Math.round((resto - d) * 100) / 100; }
  return { lado: l, falta: resto };
}

/* ---------- Entrenos ---------- */
const filaVacia = (t = 'N') => ({ t, kg: null, reps: null, hecha: false });
export const nuevoEnActiva = (o) => ({ ej: o.ej, objetivo: o.series, min: o.min, max: o.max, desc: o.desc, ...(o.esc && { esc: o.esc }), series: Array.from({ length: o.series }, () => (o.esc ? nuevaEscalera(o.esc) : [filaVacia()])).flat() });
// "Espalda y bíceps", con lo que se elige al empezar.
export function nombreDe(grupos) {
  if (!grupos.length) return 'Entreno libre';
  if (Object.keys(GRUPOS).every((g) => !GRUPOS[g].musculos.length || grupos.includes(g))) return 'Cuerpo entero';
  const n = grupos.map((g, i) => (i ? GRUPOS[g].nombre.toLowerCase() : GRUPOS[g].nombre));
  return n.length === 1 ? n[0] : `${n.slice(0, -1).join(', ')} ${/^h?i/.test(n.at(-1)) ? 'e' : 'y'} ${n.at(-1)}`;
}
export const nuevaLibre = (grupos, ahora) => ({ ...nuevaActiva(null, ahora), nombre: nombreDe(grupos), grupos });
// Abierto sin nada que perder: se puede cambiar por otro sin preguntar.
export const sinEstrenar = (a) => !a.editaDe && !hechasDe(a) && (!!a.rutinaId || !a.ejercicios.length);
const vecesDe = (estado) => { const m = new Map(); for (const s of estado.sesiones) for (const x of s.ejercicios) m.set(x.ej, (m.get(x.ej) ?? 0) + 1); return m; };
// Los que más hace, primero.
export const porCostumbre = (estado, lista) => { const v = vecesDe(estado); return [...lista].sort((a, b) => (v.get(b.id) ?? 0) - (v.get(a.id) ?? 0)); };
// Un ejercicio que se añade sobre la marcha sale con las series y repeticiones de la última vez.
export function comoUltima(estado, id) {
  const s = [...estado.sesiones].sort((a, b) => b.inicio - a.inicio).find((x) => x.ejercicios.some((y) => y.ej === id && efectivas(y.series).length));
  const x = s?.ejercicios.find((y) => y.ej === id && efectivas(y.series).length);
  return x ? { ...comoPlan(x), ej: id } : deEntrada(buscarEjercicio(estado, id));
}
export function nuevaActiva(rutina, ahora) {
  return {
    id: 's' + ahora, rutinaId: rutina?.id ?? null, nombre: rutina?.nombre ?? 'Entreno libre',
    inicio: ahora, fin: null, ultima: null, editaDe: null, descanso: null,
    ejercicios: (rutina?.ejercicios ?? []).map(nuevoEnActiva),
  };
}
export function editarSesion(s) {
  return { ...copia(s), ultima: null, editaDe: s.id, descanso: null, ejercicios: s.ejercicios.map((x) => ({ ...copia(x), series: x.series.map((y) => ({ ...y, hecha: true })) })) };
}
// Para contarlas con palabras: una escalera o un dropset es una.
export const seriesDe = (a) => a.ejercicios.reduce((t, x) => t + cuentan(x.series.filter((s) => s.hecha)), 0);
export const hechasDe = (a) => a.ejercicios.reduce((t, x) => t + x.series.filter((s) => s.hecha).length, 0);

export function cerrarActiva(estado, ahora) {
  const a = estado.activa;
  const ejercicios = a.ejercicios.map(({ ej, objetivo, min, max, desc, esc, series }) => ({ ej, objetivo, min, max, desc, ...(esc && { esc }), series: enderezar(series.filter((s) => s.hecha).map(({ t, kg, reps, fallo }) => ({ t, kg, reps, ...(fallo && { fallo }) }))) })).filter((e) => e.series.length);
  const fin = a.editaDe ? a.fin : (a.ultima && ahora - a.ultima > HORA / 2 ? a.ultima : ahora);
  // Si no dijo qué entrenaba, el nombre sale de lo que ha hecho.
  const hechos = new Set(ejercicios.map((x) => buscarEjercicio(estado, x.ej).grupo));
  const nombre = a.grupos && !a.grupos.length && hechos.size ? nombreDe(Object.keys(GRUPOS).filter((g) => hechos.has(g))) : a.nombre;
  const sesion = { id: a.id, rutinaId: a.rutinaId, nombre, inicio: a.inicio, fin, ejercicios };
  if (a.editaDe) return { ...estado, activa: null, sesiones: estado.sesiones.flatMap((s) => (s.id === a.editaDe ? (ejercicios.length ? [sesion] : []) : [s])) };
  if (!ejercicios.length) return { ...estado, activa: null };
  return { ...estado, activa: null, sesiones: [...estado.sesiones, sesion], cola: tacharDeCola(estado, a.rutinaId) };
}

export const volumenSesion = (estado, s) => Math.round(s.ejercicios.reduce((t, e) => t + volumen(buscarEjercicio(estado, e.ej).tipo, e.series, esUni(e.ej)), 0));
export function recordsDe(estado, sesion) {
  const l = [];
  for (const id of new Set(sesion.ejercicios.map((e) => e.ej))) {
    const { tipo, nombre } = buscarEjercicio(estado, id);
    const hoy = sesion.ejercicios.filter((e) => e.ej === id).flatMap((e) => e.series);
    const antes = historial(estado, id, sesion.inicio).flatMap((x) => x.series);
    const ph = masPesada(hoy), pa = masPesada(antes);
    if (!ph || !pa) continue;
    const elige = !esAsistida(tipo) && ph.kg > pa.kg ? masPesada : (s) => mejorSerie(tipo, s);
    if (esRecord(tipo, elige(hoy), antes)) l.push({ id, nombre, tipo, serie: elige(hoy), antes: elige(antes) });
  }
  return l;
}
export function resumen(estado, s) {
  return { ms: s.fin - s.inicio, series: s.ejercicios.reduce((t, e) => t + cuentan(e.series), 0), kilos: volumenSesion(estado, s), records: recordsDe(estado, s) };
}
export const entre = (estado, desde, hasta) => estado.sesiones.filter((s) => s.inicio >= desde && s.inicio < hasta).sort((a, b) => a.inicio - b.inicio);
export const sesionesDeSemana = (estado, ms) => { const d = inicioSemana(ms); return entre(estado, d, sumarDias(d, 7)); };
export function totales(estado, sesiones) {
  return { entrenos: sesiones.length, series: sesiones.reduce((t, s) => t + s.ejercicios.reduce((n, e) => n + cuentan(e.series), 0), 0), kilos: sesiones.reduce((t, s) => t + volumenSesion(estado, s), 0), minutos: Math.round(sesiones.reduce((t, s) => t + s.fin - s.inicio, 0) / 60000) };
}
// 40 s por serie, su descanso y 2 min por ejercicio para colocarse y calentar.
export const duracionPrevista = (r) => Math.round(r.ejercicios.reduce((t, x) => t + 120 + x.series * (PORID.get(baseDe(x.ej))?.tipo === 'cardio' ? x.min * 60 : (x.desc ?? 90) + (x.esc ? tramosDe(x.esc).length * (x.esc.desc + 15) : 40)), 0) / 300) * 5;

/* ---------- Músculos ---------- */
// Series por músculo: 1 si es principal, media si ayuda.
export function seriesPorMusculo(estado, ejercicios) {
  const m = {};
  for (const e of ejercicios) {
    const ej = buscarEjercicio(estado, e.ej);
    if (!GRUPOS[ej.grupo].musculos.length) continue;
    const n = Array.isArray(e.series) ? cuentan(e.series) : e.series;
    for (const x of ej.p) m[x] = (m[x] || 0) + n;
    for (const x of ej.s) m[x] = (m[x] || 0) + n / 2;
  }
  return m;
}
export function calorDe(series, tope) {
  const max = tope ?? Math.max(1, ...Object.values(series));
  return Object.fromEntries(Object.entries(series).map(([m, n]) => [m, Math.min(1, n / max)]));
}
// Fatiga de 0 a 1: sube con las series y baja en línea recta hasta enfriarse.
export function fatiga(estado, ahora) {
  const f = Object.fromEntries(Object.keys(MUSCULOS).map((m) => [m, 0]));
  for (const s of estado.sesiones) {
    const horas = (ahora - s.fin) / HORA;
    if (horas < 0 || horas > 96) continue;
    for (const [m, n] of Object.entries(seriesPorMusculo(estado, s.ejercicios))) {
      if (m in f) f[m] += Math.min(1, n / 8) * Math.max(0, 1 - horas / MUSCULOS[m].horas);
    }
  }
  for (const m in f) f[m] = Math.min(1, f[m]);
  return f;
}
export const descansado = (f, musculos) => Math.round(100 * (1 - Math.max(0, ...musculos.map((m) => f[m] || 0))));
export function seriesGrupo(estado, sesiones) {
  const r = Object.fromEntries(Object.keys(GRUPOS).map((g) => [g, 0]));
  const de = (m) => Object.keys(GRUPOS).find((g) => GRUPOS[g].musculos.includes(m));
  for (const s of sesiones) for (const e of s.ejercicios) {
    const ej = buscarEjercicio(estado, e.ej), n = cuentan(e.series);
    if (!GRUPOS[ej.grupo].musculos.length) continue;
    const pri = new Set(ej.p.map(de)), sec = new Set(ej.s.map(de));
    for (const g of pri) r[g] += n;
    for (const g of sec) if (!pri.has(g)) r[g] += n / 2;
  }
  return r;
}

/* ---------- Racha, experiencia y logros ---------- */
export function racha(estado, ahora) {
  const min = Math.min(3, estado.ajustes.meta);
  let n = sesionesDeSemana(estado, ahora).length >= min ? 1 : 0;
  for (let t = sumarDias(inicioSemana(ahora), -7); sesionesDeSemana(estado, t).length >= min; t = sumarDias(t, -7)) n++;
  return n;
}
export function mejorRacha(estado, ahora) {
  if (!estado.sesiones.length) return 0;
  const min = Math.min(3, estado.ajustes.meta);
  let mejor = 0, n = 0;
  for (let t = inicioSemana(Math.min(...estado.sesiones.map((s) => s.inicio))); t <= ahora; t = sumarDias(t, 7)) {
    n = sesionesDeSemana(estado, t).length >= min ? n + 1 : 0;
    mejor = Math.max(mejor, n);
  }
  return mejor;
}
export const experienciaDe = (r) => (r.series ? 50 + r.series * 5 + r.records.length * 25 : 0);
export function nivelDe(xp) {
  let n = 1, falta = 200, resto = xp;
  while (resto >= falta) { resto -= falta; n++; falta = 200 + (n - 1) * 60; }
  const rango = [...RANGOS].reverse().find((r) => n >= r.nivel);
  return { nivel: n, tiene: resto, pide: falta, rango, siguiente: RANGOS[RANGOS.indexOf(rango) + 1] ?? null };
}
export function carrera(estado, ahora) {
  const orden = [...estado.sesiones].sort((a, b) => a.inicio - b.inicio);
  let xp = 0, records = 0, kilos = 0;
  for (const s of orden) { const r = resumen(estado, s); xp += experienciaDe(r); records += r.records.length; kilos += r.kilos; }
  const valores = { entrenos: orden.length, racha: mejorRacha(estado, ahora), toneladas: kilos / 1000, records };
  const logros = LOGROS.map((l) => {
    const v = valores[l.id], hechas = l.metas.filter((m) => v >= m).length;
    return { ...l, valor: v, hechas, siguiente: l.metas[hechas] ?? null };
  });
  return { xp, ...nivelDe(xp), logros, records, kilos };
}

/* ---------- Gráficas ---------- */
export const MEDIDAS = { peso: 'Peso máximo', fuerza: 'Fuerza estimada', volumen: 'Volumen', reps: 'Repeticiones' };
// Lo que se puede mirar de un ejercicio. En cardio, distancia y minutos.
export function medidasDe(tipo, sinPeso) {
  const { varias } = unidadDe(tipo), reps = ['reps', varias[0].toUpperCase() + varias.slice(1)];
  if (sinPeso) return [reps];
  if (tipo === 'cardio') return [['peso', 'Distancia'], reps];
  if (esAsistida(tipo)) return [['peso', 'Kilos de ayuda'], reps];
  return Object.entries(MEDIDAS).filter(([m]) => (m !== 'fuerza' || !esLibre(tipo)) && (m !== 'volumen' || !TIPOS[tipo].mide)).map((x) => (x[0] === 'reps' ? reps : x));
}
export function linea(estado, ejId, medida) {
  const { tipo } = buscarEjercicio(estado, ejId);
  const ayuda = esAsistida(tipo) && medida === 'peso';
  const h = historial(estado, ejId).map((x) => ({ ...x, series: conMarca(x.series).filter((s) => !ayuda || s.kg) })).filter((x) => x.series.length);
  const max = (l, f) => Math.max(...l.map(f));
  const f = {
    peso: (s) => (ayuda ? mejorSerie(tipo, s).kg : max(s, (x) => x.kg)), fuerza: (s) => max(s, fuerza),
    volumen: (s) => volumen(tipo, s, esUni(ejId)), reps: (s) => s.reduce((t, x) => t + x.reps, 0),
  }[medida];
  return { unidad: medida === 'reps' ? unidadDe(tipo).corta : cargaDe(tipo), puntos: h.map((x) => ({ t: x.sesion.inicio, v: Math.round(f(x.series) * 10) / 10, mejor: textoSerie(tipo, mejorSerie(tipo, x.series)) })) };
}
export function porSemanas(estado, ahora, n, medida) {
  return Array.from({ length: n }, (_, i) => {
    const t = sumarDias(inicioSemana(ahora), -7 * (n - 1 - i));
    const ses = sesionesDeSemana(estado, t);
    return { t, v: medida === 'kcal' ? caloriasDe(estado, ses) : totales(estado, ses)[medida] };
  });
}

/* ---------- Peso corporal ---------- */
// La tendencia suaviza los cambios de agua de cada día.
export function tendencia(pesos) {
  const o = [...pesos].sort((a, b) => a.t - b.t);
  let m = null;
  return o.map((p, i) => {
    const dias = i ? Math.max(0.5, diasEntre(o[i - 1].t, p.t)) : 0;
    m = m == null ? p.kg : m + (p.kg - m) * (1 - 0.88 ** dias);
    return { t: p.t, kg: p.kg, media: Math.round(m * 100) / 100 };
  });
}
export function ritmo(pesos, ahora) {
  const t = tendencia(pesos).filter((p) => diasEntre(p.t, ahora) <= 28);
  if (t.length < 2) return null;
  const dias = diasEntre(t[0].t, t.at(-1).t);
  return dias < 7 ? null : Math.round(((t.at(-1).media - t[0].media) / dias) * 7 * 100) / 100;
}

/* ---------- Tu cuerpo y las calorías ---------- */
// Todo sale de fórmulas publicadas. Se explican en la pantalla "Cómo se calcula" y en ESTADO.md.
export const edadDe = (perfil, ms) => new Date(ms).getFullYear() - perfil.nace;
// El peso de ese día: la tendencia más reciente hasta entonces o, si no hay, la primera que apuntó.
export function pesoEn(estado, ms) {
  const t = tendencia(estado.pesos);
  return (t.filter((p) => p.t <= ms || !diasEntre(p.t, ms)).at(-1) ?? t[0])?.media ?? null;
}
const medidasEn = (estado, ms) => { const m = [...estado.medidas].sort((a, b) => a.t - b.t); return m.filter((x) => x.t <= ms || !diasEntre(x.t, ms)).at(-1) ?? m[0] ?? null; };
// Gasto en reposo, kcal al día (Mifflin-St Jeor, 1990).
export const reposo = (perfil, kg, ms) => 10 * kg + 6.25 * perfil.altura - 5 * edadDe(perfil, ms) + (perfil.sexo === 'mujer' ? -161 : 5);
// % de grasa: con cinta métrica (Hodgdon y Beckett, 1984) o, si no hay medidas, por peso y altura (Deurenberg, 1991).
export function grasaCon({ sexo, altura }, m) {
  const mujer = sexo === 'mujer', d = m.cintura - m.cuello + (mujer ? m.cadera ?? NaN : 0);
  if (!(d > 0)) return null;
  const g = 495 / (mujer ? 1.29579 - 0.35004 * Math.log10(d) + 0.221 * Math.log10(altura) : 1.0324 - 0.19077 * Math.log10(d) + 0.15456 * Math.log10(altura)) - 450;
  return g > 2 && g < 65 ? g : null;
}
export function composicion(estado, ms) {
  const { perfil } = estado, kg = pesoEn(estado, ms);
  if (!perfil || !kg) return null;
  const m = medidasEn(estado, ms), cinta = m && grasaCon(perfil, m);
  const porc = cinta ?? Math.min(60, Math.max(4, 1.2 * (kg / (perfil.altura / 100) ** 2) + 0.23 * edadDe(perfil, ms) - (perfil.sexo === 'mujer' ? 0 : 10.8) - 5.4));
  return { kg, porc, cinta: cinta != null, grasa: (kg * porc) / 100, magra: kg * (1 - porc / 100), reposo: reposo(perfil, kg, ms) };
}
// Cardio: el Compendio dice cuántas veces el reposo gasta cada actividad. Andando o corriendo con km, según la velocidad. Los que crea él, 5,5 (código 02060, gimnasio en general).
export function metDe(ej, km, min) {
  const v = km && min ? km / (min / 60) : 0;
  return v && RITMOS[ej.id] ? RITMOS[ej.id].filter(([desde]) => v >= desde).at(-1)[1] : ej.met ?? 5.5;
}
// Calorías de más por entrenar, sin las que se gastarían igual en reposo. Dos métodos: el resultado es el punto medio.
export function calorias(estado, s) {
  const c = composicion(estado, s.inicio);
  let n = 0, minCardio = 0, cardio = 0;
  for (const x of s.ejercicios) {
    const ej = buscarEjercicio(estado, x.ej);
    if (ej.tipo !== 'cardio') { n += cuentan(x.series); continue; }
    if (!c) continue;
    const m = x.series.reduce((t, y) => t + y.reps, 0), km = x.series.reduce((t, y) => t + y.kg, 0);
    minCardio += m;
    cardio += Math.max(0, m * ((metDe(ej, km, m) * 3.5 * c.kg) / 200 - c.reposo / 1440));
  }
  if (!c || (!n && !cardio)) return null;
  // Por si se deja abierto o se apunta todo al final: entre 1,5 y 6 minutos por serie, más 10 de margen.
  const min = n && Math.min(n * 6 + 10, Math.max(n * 1.5, (s.fin - s.inicio) / 60000 - minCardio));
  // 1. Tiempo: pesas con varios ejercicios, 3,5 MET (Compendium 2024, código 02054), menos su gasto en reposo.
  const tiempo = Math.max(0, min * ((3.5 * 3.5 * c.kg) / 200 - c.reposo / 1440));
  // 2. Kilos y cuerpo: ecuación de Lytle (2019), medida con 14 a 21 series. Con más o menos, en proporción.
  const n0 = Math.min(21, Math.max(14, n)), k = n / n0;
  const kilos = !n ? 0 : Math.max(0, k * (0.874 * estado.perfil.altura - 0.596 * edadDe(estado.perfil, s.inicio) - 1.016 * c.grasa + 1.638 * c.magra + 2.461 * (volumenSesion(estado, s) / k / 1000) - 110.742));
  const de = (x) => Math.round(x / 10) * 10;
  return { kcal: de((tiempo + kilos) / 2 + cardio), min: de(Math.min(tiempo, kilos) + cardio), max: de(Math.max(tiempo, kilos) + cardio) };
}
export const caloriasDe = (estado, sesiones) => sesiones.reduce((t, s) => t + (calorias(estado, s)?.kcal ?? 0), 0);
// Cómo ha ido cada medida, para la gráfica.
export function evolucion(estado, que) {
  return [...estado.medidas].sort((a, b) => a.t - b.t).map((m) => {
    const c = composicion(estado, m.t), v = que === 'cintura' ? m.cintura : c?.cinta ? { grasa: c.porc, magra: c.magra }[que] : null;
    return v == null ? null : { t: m.t, v: Math.round(v * 10) / 10 };
  }).filter(Boolean);
}

/* ---------- Copias de seguridad y versiones ---------- */
const texto = (x, max = 60) => (typeof x === 'string' ? x.slice(0, max) : '');
const entero = (x, min, max, d) => (Number.isFinite(x) ? Math.min(max, Math.max(min, Math.round(x))) : d);
const arr = (x) => (Array.isArray(x) ? x : []);
const fecha = (x) => (Number.isFinite(x) && x > 0 ? x : null);
const tipoSerie = (t) => (Object.hasOwn(TIPOS_SERIE, t) ? t : 'N');

const limpiarSerie = (s) => (s && Number.isFinite(s.kg) && s.kg >= 0 && Number.isFinite(s.reps) && (s.reps > 0 || (s.fallo === true && s.reps === 0))
  ? { t: tipoSerie(s.t), kg: Math.min(2000, s.kg), reps: entero(s.reps, s.reps ? 1 : 0, 999, 1), ...(s.fallo === true && { fallo: true }) } : null);
function base(e, series) {
  if (!e || !texto(e.ej)) return null;
  const min = entero(e.min, 1, 600, 8), esc = e.esc && Number.isFinite(e.esc.de) && Number.isFinite(e.esc.a) ? { de: entero(e.esc.de, 1, 100), a: entero(e.esc.a, 1, 100), desc: entero(e.esc.desc, 0, 600, 15) } : null;
  return { ej: texto(e.ej), ...series, min, max: Math.max(min, entero(e.max, 1, 600, 12)), desc: entero(e.desc, 0, 600, PORID.get(baseDe(texto(e.ej)))?.desc ?? 90), ...(esc && { esc }) };
}
function limpiarSesion(s) {
  if (!s || !texto(s.id) || !fecha(s.inicio)) return null;
  // La versión 1 guardaba las series en "hechas" y en "series" el objetivo.
  const ejercicios = arr(s.ejercicios).map((e) => {
    const l = enderezar(arr(e?.hechas ?? e?.series).map(limpiarSerie).filter(Boolean));
    return base(e, { objetivo: entero(e?.objetivo ?? (e?.hechas ? e.series : undefined), 1, 20, l.length || 3), series: l });
  }).filter((e) => e && e.series.length);
  if (!ejercicios.length) return null;
  return { id: texto(s.id), rutinaId: texto(s.rutinaId) || null, nombre: texto(s.nombre) || 'Entreno', inicio: s.inicio, fin: Math.max(s.inicio, fecha(s.fin) ?? s.inicio), ejercicios };
}
function limpiarActiva(a) {
  if (!a || !texto(a.id) || !fecha(a.inicio)) return null;
  const numero = (x, min) => (Number.isFinite(x) && x >= min ? x : null);
  const ejercicios = arr(a.ejercicios).map((e) => {
    const filas = e?.hechas
      ? [...arr(e.hechas).map(limpiarSerie).filter(Boolean).map((s) => ({ ...s, hecha: true })), ...Array.from({ length: Math.max(0, entero(e.series, 0, 20, 0) - e.hechas.length) }, () => filaVacia())]
      : arr(e?.series).filter(Boolean).map((s) => {
        const f = { t: tipoSerie(s.t), kg: numero(s.kg, 0), reps: numero(s.reps, s.fallo === true ? 0 : 1), hecha: s.hecha === true, ...(s.fallo === true && { fallo: true }) };
        return { ...f, hecha: f.hecha && f.kg != null && f.reps != null };
      });
    return base(e, { objetivo: entero(e?.objetivo ?? (e?.hechas ? e.series : undefined), 1, 20, 3), series: enderezar(filas) });
  }).filter(Boolean);
  const d = a.descanso;
  return {
    id: texto(a.id), rutinaId: texto(a.rutinaId) || null, nombre: texto(a.nombre) || 'Entreno', inicio: a.inicio, fin: fecha(a.fin), ultima: fecha(a.ultima),
    editaDe: texto(a.editaDe) || null, descanso: d && fecha(d.fin) && fecha(d.total) ? { fin: d.fin, total: d.total } : null, ejercicios,
    ...(Array.isArray(a.grupos) && { grupos: Object.keys(GRUPOS).filter((g) => a.grupos.includes(g)) }),
  };
}

// Revisa datos guardados o importados. Lanza un error si no son de esta app.
const entre2 = (x, a, b) => (Number.isFinite(x) && x >= a && x <= b ? x : null);
const limpiarPerfil = (p) => {
  const altura = entre2(p?.altura, 100, 250), nace = entre2(p?.nace, 1900, 2100);
  return altura && nace && ['hombre', 'mujer'].includes(p.sexo) ? { sexo: p.sexo, altura, nace: Math.round(nace) } : null;
};
const limpiarMedida = (m) => {
  const cintura = entre2(m?.cintura, 40, 250), cuello = entre2(m?.cuello, 20, 80), cadera = entre2(m?.cadera, 50, 250);
  return m && fecha(m.t) && cintura && cuello ? { t: m.t, cintura, cuello, ...(cadera && { cadera }) } : null;
};
export function sanear(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.rutinas) || !Array.isArray(d.sesiones)) throw new Error('Este archivo no es una copia de la app.');
  if (d.v > VERSION_DATOS) throw new Error('La copia es de una versión más nueva de la app.');
  const rutinas = d.rutinas.filter((r) => r && texto(r.id) && !(Object.hasOwn(DE_FABRICA, r.id) && DE_FABRICA[r.id] === texto(r.nombre))).map((r) => ({
    id: texto(r.id), nombre: texto(r.nombre) || 'Rutina', lema: texto(r.lema),
    ejercicios: arr(r.ejercicios).map((e) => base(e, { series: entero(e?.series, 1, 20, 3) })).filter(Boolean),
  }));
  const ids = (x) => arr(x).filter((id) => rutinas.some((r) => r.id === id));
  const aj = d.ajustes ?? {};
  return {
    v: VERSION_DATOS, rutinas, rotacion: ids(d.rotacion), cola: ids(d.cola),
    propios: arr(d.propios).filter((e) => e && texto(e.id) && texto(e.nombre)).map((e) => {
      const viejo = sinTildes(texto(e.musculo));
      const grupo = Object.hasOwn(GRUPOS, e.grupo) ? e.grupo : Object.hasOwn(GRUPOS, viejo) ? viejo : 'pecho';
      return { id: texto(e.id), nombre: texto(e.nombre), grupo, tipo: Object.hasOwn(TIPOS, e.tipo) ? e.tipo : 'maquina', desc: entero(e.desc, 0, 600, 90), p: GRUPOS[grupo].musculos.slice(0, 1), s: [], tec: [], evita: '' };
    }),
    sesiones: d.sesiones.map(limpiarSesion).filter(Boolean),
    activa: limpiarActiva(d.activa),
    pesos: arr(d.pesos).filter((p) => p && fecha(p.t) && Number.isFinite(p.kg) && p.kg > 0 && p.kg < 500).map((p) => ({ t: p.t, kg: p.kg })),
    perfil: limpiarPerfil(d.perfil), medidas: arr(d.medidas).map(limpiarMedida).filter(Boolean),
    notas: Object.fromEntries(Object.entries(d.notas ?? {}).map(([k, v]) => [k, texto(v, 300)]).filter(([, v]) => v)),
    ajustes: { meta: entero(aj.meta, 1, 7, 4), sonido: aj.sonido !== false, auto: aj.auto === true, cuenta: entero(aj.cuenta, 5, 3600, null), mover: typeof aj.mover === 'boolean' ? aj.mover : null, barra: Number.isFinite(aj.barra) && aj.barra >= 0 ? aj.barra : 20, pesoMeta: Number.isFinite(aj.pesoMeta) && aj.pesoMeta > 0 ? aj.pesoMeta : null },
    ultimaCopia: fecha(d.ultimaCopia),
  };
}

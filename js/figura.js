// Muñeco articulado que hace cada ejercicio. Dibujo propio, sin imágenes.
// Cada ejercicio define dos posturas (A y B); codos y rodillas se calculan solos.

import { mas, mas2 } from './posturas.js';

const MUSLO = 43, PIERNA = 42, BRAZO = 27, ANTE = 26, TORSO = 48;
const sum = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const res = (a, b) => [a[0] - b[0], a[1] - b[1]];
const lar = (a) => Math.hypot(a[0], a[1]) || 1e-6;
const uni = (a) => { const l = lar(a); return [a[0] / l, a[1] / l]; };
const nor = (a) => [-a[1], a[0]];
const f1 = (n) => n.toFixed(1);
const P = (a) => `${f1(a[0])} ${f1(a[1])}`;
const mez = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => mez(x, b[i], k))
  : typeof a === 'number' ? a + (b - a) * k
    : Object.fromEntries(Object.keys(a).map((c) => [c, mez(a[c], b[c], k)])));

function ik(a, b, l1, l2, signo) {
  const d = res(b, a);
  const D = Math.min(lar(d), (l1 + l2) * 0.999);
  const u = uni(d);
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { medio: sum(sum(a, u, x), nor(u), h * signo), fin: sum(a, u, D) };
}

// Miembro con forma: más ancho donde abulta el músculo.
function miembro(a, b, ra, rb, bulto = 1.15) {
  const u = uni(res(b, a)), n = nor(u), L = lar(res(b, a));
  const q = (t, r) => sum(sum(a, u, L * t), n, r);
  return `M${P(q(0, ra))}C${P(q(0.25, ra * bulto))} ${P(q(0.55, ra * bulto * 0.95))} ${P(q(1, rb))}A${f1(rb)} ${f1(rb)} 0 0 0 ${P(q(1, -rb))}C${P(q(0.55, -ra * bulto * 0.95))} ${P(q(0.25, -ra * bulto))} ${P(q(0, -ra))}A${f1(ra)} ${f1(ra)} 0 0 0 ${P(q(0, ra))}Z`;
}
// Vientre muscular sobre un lado del miembro.
function vientre(a, b, ra, rb, lado, t0 = 0.12, t1 = 0.9) {
  const u = uni(res(b, a)), n = nor(u), L = lar(res(b, a));
  const q = (t, r) => sum(sum(a, u, L * t), n, r * lado);
  const m = (t0 + t1) / 2;
  return `M${P(q(t0, ra * 0.35))}C${P(q(t0 + 0.1, ra * 1.12))} ${P(q(m, ra * 1.2))} ${P(q(t1, rb * 0.75))}C${P(q(m + 0.12, ra * 0.02))} ${P(q(m - 0.15, -ra * 0.12))} ${P(q(t0, ra * 0.35))}Z`;
}
const tr = (d, c) => `<path class="${c}" d="${d}"/>`;

/* ---------- De perfil, mirando a la derecha ---------- */
function perfil(e, p, on) {
  const cl = (m) => (on.p.includes(m) ? 'm1' : on.s.includes(m) ? 'm2' : '');
  const musc = (m, d) => (cl(m) ? tr(d, cl(m)) : '');
  const algun = (ms) => ms.find((m) => on.p.includes(m)) || ms.find((m) => on.s.includes(m)) || '';
  const c = p.c;
  const S = p.h || sum(c, [Math.sin(p.t * Math.PI / 180), -Math.cos(p.t * Math.PI / 180)], TORSO);
  const u = uni(res(S, c)), f = nor(u);
  const L = lar(res(S, c));
  const T = (a, b) => sum(sum(c, u, L * a), f, b);
  const cod = e.cod ?? 1, rod = e.rod ?? -1;

  const brazo = (mano, lejos) => {
    const s = lejos ? sum(S, f, 2.5) : S;
    const { medio: k, fin } = ik(s, mano, BRAZO, ANTE, cod);
    const cap = lejos ? 'le' : 'ce';
    return tr(miembro(s, k, 7.6, 5.4, 1.08), cap) + tr(miembro(k, fin, 5.6, 3.6, 1.08), cap) + `<circle class="${cap}" cx="${f1(fin[0])}" cy="${f1(fin[1])}" r="4.4"/>`
      + (lejos ? '' : musc('biceps', vientre(s, k, 7, 5, -cod, 0.22, 0.95)) + musc('triceps', vientre(s, k, 7, 5, cod, 0.15, 0.9))
        + musc('antebrazo', vientre(k, fin, 5.2, 3.4, -cod, 0.05, 0.7))
        + (algun(['delt-frontal', 'delt-lateral', 'delt-posterior']) ? `<circle class="${cl(algun(['delt-frontal', 'delt-lateral', 'delt-posterior']))}" cx="${f1(s[0])}" cy="${f1(s[1])}" r="7.8"/>` : ''));
  };
  const pierna = (pie, lejos) => {
    const h = lejos ? sum(c, f, 1.5) : c;
    const { medio: k, fin } = ik(h, pie, MUSLO, PIERNA, rod);
    const cap = lejos ? 'le' : 'ce';
    const g = (p.pie ?? e.pie ?? 0) * Math.PI / 180;
    const pu = [Math.cos(g), Math.sin(g)], pn = nor(pu);
    const z = (a, b) => P(sum(sum(fin, pu, a), pn, b));
    const zapa = `M${z(-6, -3)}L${z(4, -4)}C${z(9, -1)} ${z(16, 0)} ${z(17, 5)}L${z(-7, 5)}C${z(-8, 2)} ${z(-8, 0)} ${z(-6, -3)}Z`;
    const corto = sum(h, res(k, h), 0.56);
    return tr(miembro(h, k, 11.5, 7.2, 1.06), cap) + tr(miembro(k, fin, 7.4, 4, 1.18), cap)
      + (lejos ? '' : musc('cuadriceps', vientre(h, k, 10.5, 7, rod, 0.3, 1)) + musc('femoral', vientre(h, k, 10.5, 6.5, -rod, 0.3, 1)) + musc('gemelo', vientre(k, fin, 7.6, 3.6, -rod, 0.03, 0.72)))
      + (on.p.concat(on.s).some((m) => ['cuadriceps', 'femoral', 'gluteo', 'aductor'].includes(m)) ? '' : tr(miembro(h, corto, 12.3, 10.2, 1.04), lejos ? 'pantl' : 'pant'))
      + tr(zapa, lejos ? 'zapl' : 'zap');
  };

  const torso = `M${P(T(-0.06, 8))}C${P(T(0.2, 9.5))} ${P(T(0.38, 8.5))} ${P(T(0.5, 10.5))}C${P(T(0.66, 14.5))} ${P(T(0.86, 13))} ${P(T(1.03, 5.5))}L${P(T(1.09, -4))}C${P(T(0.95, -11))} ${P(T(0.75, -12.5))} ${P(T(0.55, -9.5))}C${P(T(0.35, -6.8))} ${P(T(0.22, -7.5))} ${P(T(0.06, -11))}C${P(T(-0.12, -12.5))} ${P(T(-0.2, -6))} ${P(T(-0.2, 0))}Z`;
  const piel = tr(torso, 'ce')
    + musc('pecho', `M${P(T(0.92, 6))}C${P(T(0.88, 14))} ${P(T(0.66, 15))} ${P(T(0.53, 10.5))}C${P(T(0.6, 5))} ${P(T(0.75, 1))} ${P(T(0.92, 6))}Z`)
    + musc('abdomen', `M${P(T(0.5, 10))}C${P(T(0.38, 8.5))} ${P(T(0.2, 9.5))} ${P(T(0.02, 8.3))}L${P(T(0.06, 2.5))}C${P(T(0.2, 3.5))} ${P(T(0.36, 3))} ${P(T(0.5, 4.5))}Z`)
    + musc('oblicuos', `M${P(T(0.52, 5))}C${P(T(0.38, 4.5))} ${P(T(0.2, 4))} ${P(T(0.05, 3))}L${P(T(0.08, -4))}C${P(T(0.22, -2.5))} ${P(T(0.38, -2))} ${P(T(0.52, 5))}Z`)
    + musc('dorsal', `M${P(T(0.9, -9))}C${P(T(0.75, -12.5))} ${P(T(0.55, -9.5))} ${P(T(0.34, -7))}C${P(T(0.45, 1))} ${P(T(0.7, 4))} ${P(T(0.84, 1))}Z`)
    + musc('trapecio', `M${P(T(1.2, -2))}C${P(T(1.08, -6))} ${P(T(0.95, -11))} ${P(T(0.72, -12))}C${P(T(0.85, -5))} ${P(T(0.98, -2))} ${P(T(1.2, -2))}Z`)
    + musc('lumbar', `M${P(T(0.44, -8))}C${P(T(0.3, -7))} ${P(T(0.18, -8))} ${P(T(0.08, -10.5))}L${P(T(0.12, -3))}C${P(T(0.25, -1.5))} ${P(T(0.36, -2))} ${P(T(0.44, -8))}Z`)
    + (cl('gluteo') ? '' : '');
  const cu = sum(sum(S, u, 9), f, 1.5), ca = sum(sum(S, u, 21), f, 3.5 + (p.cab ?? e.cab ?? 0));
  const ang = Math.atan2(u[0], -u[1]) * 180 / Math.PI;
  const cabeza = tr(miembro(sum(S, u, 1), cu, 6, 5.2, 1), 'ce') + `<ellipse class="ce" cx="${f1(ca[0])}" cy="${f1(ca[1])}" rx="9.2" ry="11" transform="rotate(${f1(ang + 8)} ${P(ca)})"/>`;
  const glut = cl('gluteo') ? tr(`M${P(T(0.14, -10.5))}C${P(T(0, -15.5))} ${P(T(-0.24, -14))} ${P(T(-0.3, -5))}C${P(T(-0.16, 1))} ${P(T(0.04, 0))} ${P(T(0.14, -10.5))}Z`, cl('gluteo')) : '';

  const m = ik(S, p.m, BRAZO, ANTE, cod).fin;
  const ctx = { m, S, c, f, u, pie: p.p, pie2: p.p2, T, rodilla: ik(c, p.p, MUSLO, PIERNA, rod).medio };
  const at = equipo(e, ctx, p);
  return at.detras + brazo(p.m2 || sum(p.m, [3, 0]), true) + pierna(p.p2 || sum(p.p, [5, -1.5]), true)
    + at.medio + cabeza + piel + pierna(p.p, false) + glut + brazo(p.m, false) + at.delante;
}

/* ---------- De frente o de espaldas ---------- */
function frente(e, p, on) {
  const cl = (m) => (on.p.includes(m) ? 'm1' : on.s.includes(m) ? 'm2' : '');
  const det = e.v === 'espalda';
  const cy = p.y ?? e.y ?? 96, sube = p.sube || 0;
  const S = [122, cy - 46 - sube];
  const seg = (h) => {
    const m = [100 + h[0], cy - 46 + h[1]];
    const a = ik(S, m, BRAZO, ANTE, 1), b = ik(S, m, BRAZO, ANTE, -1);
    const pis = e.codo || [0.8, 1];
    const v = (k) => (k.medio[0] - S[0]) * pis[0] + (k.medio[1] - S[1]) * pis[1];
    return v(a) >= v(b) ? { ...a, s: 1 } : { ...b, s: -1 };
  };
  const B = seg(p.m), I = p.mi ? seg(p.mi) : B;
  const delt = det ? 'delt-posterior' : on.p.concat(on.s).includes('delt-lateral') && !on.p.includes('delt-frontal') ? 'delt-lateral' : 'delt-frontal';
  const brazo = (k) => {
    const mu = det ? 'triceps' : 'biceps';
    return tr(miembro(S, k.medio, 7.8, 5.6, 1.08), 'ce') + tr(miembro(k.medio, k.fin, 5.7, 3.6, 1.08), 'ce') + `<circle class="ce" cx="${f1(k.fin[0])}" cy="${f1(k.fin[1])}" r="4.4"/>`
      + (cl(mu) ? tr(miembro(sum(S, res(k.medio, S), 0.3), sum(S, res(k.medio, S), 0.88), 5.6, 4, 1.05), cl(mu)) : '')
      + (cl('antebrazo') ? tr(miembro(sum(k.medio, res(k.fin, k.medio), 0.1), sum(k.medio, res(k.fin, k.medio), 0.6), 4.4, 3, 1), cl('antebrazo')) : '')
      + `<circle class="${cl(delt) || cl('delt-lateral') || 'ce'}" cx="${f1(S[0] + 0.5)}" cy="${f1(S[1] + 1)}" r="8.6"/>`;
  };
  const h = [109, cy];
  const lado = (rod = e.sent ? [122, cy + 12] : [112, cy + 42], pie = e.sent ? [122, 174] : e.cuelga ? [106, cy + 82] : [114, 174]) => {
    const zap = `M${P(sum(pie, [-5, -3]))}L${P(sum(pie, [5, -3]))}C${P(sum(pie, [8, 2]))} ${P(sum(pie, [9, 6]))} ${P(sum(pie, [6, 8]))}L${P(sum(pie, [-5, 8]))}Z`;
    // En las sentadillas y máquinas de frente se enciende el muslo, que si no no se vería nada.
    const mu = p.rod && ['cuadriceps', 'aductor', 'gluteo'].map(cl).sort().find(Boolean);
    return tr(miembro(rod, pie, 7.4, 4.2, 1.16), 'ce') + tr(miembro(h, rod, 10.5, 7.6, 1.08), 'ce') + tr(miembro(h, sum(h, res(rod, h), 0.62), 11.4, 9.8, 1.04), 'pant')
      + (mu ? tr(miembro(sum(h, res(rod, h), 0.3), sum(h, res(rod, h), 0.92), 7.5, 5.5, 1.08), mu) : '') + tr(zap, 'zap');
  };
  const pierna = lado(p.rod, p.pies), piernaI = p.rodI ? lado(p.rodI, p.piesI) : pierna;
  const y = (k) => S[1] + (cy - S[1]) * k;
  const tors = `M100 ${f1(y(-0.16))}L107 ${f1(y(-0.16))}C113 ${f1(y(-0.1))} 122 ${f1(y(-0.12))} 124 ${f1(y(0.04))}C126 ${f1(y(0.3))} 118 ${f1(y(0.55))} 114.500 ${f1(y(0.74))}C115 ${f1(y(0.9))} 119 ${f1(y(1))} 119 ${f1(y(1.12))}L100 ${f1(y(1.18))}Z`;
  const pt = (m, d) => (cl(m) ? tr(d, cl(m)) : `<path class="lin" d="${d}"/>`);
  const zonas = det
    ? pt('trapecio', `M100.700 ${f1(y(-0.16))}L107 ${f1(y(-0.14))}C110 ${f1(y(-0.08))} 115 ${f1(y(-0.06))} 119 ${f1(y(-0.03))}C111 ${f1(y(0.14))} 105 ${f1(y(0.3))} 100.700 ${f1(y(0.48))}Z`)
      + pt('dorsal', `M122 ${f1(y(0.14))}C122 ${f1(y(0.4))} 117 ${f1(y(0.58))} 112 ${f1(y(0.76))}C106 ${f1(y(0.72))} 102.500 ${f1(y(0.62))} 101.500 ${f1(y(0.54))}C104 ${f1(y(0.36))} 110 ${f1(y(0.18))} 122 ${f1(y(0.14))}Z`)
      + pt('lumbar', `M100.700 ${f1(y(0.66))}C104 ${f1(y(0.76))} 108 ${f1(y(0.82))} 112 ${f1(y(0.84))}L112 ${f1(y(0.98))}L100.700 ${f1(y(1.02))}Z`)
    : pt('pecho', `M101 ${f1(y(0.12))}C106 ${f1(y(0.03))} 114 ${f1(y(0.02))} 121 ${f1(y(0.1))}C122 ${f1(y(0.28))} 118 ${f1(y(0.4))} 112 ${f1(y(0.43))}C107 ${f1(y(0.44))} 103 ${f1(y(0.42))} 101 ${f1(y(0.38))}Z`)
      + pt('abdomen', `M101 ${f1(y(0.48))}L108.500 ${f1(y(0.48))}L108.500 ${f1(y(0.62))}L101 ${f1(y(0.62))}Z M101 ${f1(y(0.65))}L108.500 ${f1(y(0.65))}L108.500 ${f1(y(0.79))}L101 ${f1(y(0.79))}Z M101 ${f1(y(0.82))}L108.500 ${f1(y(0.82))}L107 ${f1(y(1))}L101 ${f1(y(1.04))}Z`)
      + (cl('oblicuos') ? tr(`M110 ${f1(y(0.46))}C114 ${f1(y(0.45))} 116.500 ${f1(y(0.5))} 114.500 ${f1(y(0.74))}C114.800 ${f1(y(0.86))} 117 ${f1(y(0.94))} 118 ${f1(y(0.98))}L109 ${f1(y(0.98))}C111 ${f1(y(0.8))} 110 ${f1(y(0.6))} 110 ${f1(y(0.46))}Z`, cl('oblicuos')) : '')
      + (cl('trapecio') ? tr(`M107 ${f1(y(-0.18))}C111 ${f1(y(-0.1))} 116 ${f1(y(-0.08))} 121 ${f1(y(-0.06))}L108 ${f1(y(0.03))}Z`, cl('trapecio')) : '');
  const esp = (s) => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const cb = cy - 46 - 22;
  const cara = `<rect class="ce" x="94.500" y="${f1(cb + 4)}" width="11" height="16" rx="4"/><ellipse class="ce" cx="100" cy="${f1(cb)}" rx="9" ry="11.500"/>`;
  const cabeza = p.ca ? `<g transform="rotate(${f1(p.ca)} 100 ${f1(cb + 20)})">${cara}</g>` : cara;
  const at = equipoFrente(e, B.fin, I.fin, cy, S, p);
  const cu = tr(tors, 'ce') + `<path class="pant" d="M100 ${f1(y(0.98))}L118.500 ${f1(y(0.98))}L120.500 ${f1(y(1.2))}L100 ${f1(y(1.24))}Z"/>` + zonas;
  const br = brazo(B), bi = p.mi ? brazo(I) : br;
  const brazosDetras = e.brazosDetras;
  const tronco = cabeza + cu + esp(cu) + (brazosDetras ? '' : br + esp(bi)) + at.delante;
  return at.detras + (brazosDetras ? br + esp(bi) : '') + pierna + esp(piernaI) + (p.gi ? `<g transform="rotate(${f1(p.gi)} 100 ${f1(cy)})">${tronco}</g>` : tronco) + at.fijo;
}

/* ---------- Material ---------- */
const disco = (x, y, r = 19) => `<g><circle class="dis" cx="${f1(x)}" cy="${f1(y)}" r="${r}"/><circle class="disb" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.72)}"/><circle class="eje" cx="${f1(x)}" cy="${f1(y)}" r="3.600"/></g>`;
const barraLarga = (x, y, w) => `<rect class="eje" x="${f1(x - w)}" y="${f1(y - 1.7)}" width="${w * 2}" height="3.400" rx="1.700"/>`;
const manc = ([x, y], a = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a})"><rect class="eje" x="-8" y="-1.800" width="16" height="3.600"/><rect class="dis" x="-15" y="-7" width="8" height="14" rx="2.500"/><rect class="dis" x="7" y="-7" width="8" height="14" rx="2.500"/></g>`;
const cable = (a, b) => `<path class="cab" d="M${P(a)}L${P(b)}"/>`;
const polea = ([x, y]) => `<circle class="maq" cx="${x}" cy="${y}" r="6"/><circle class="eje" cx="${x}" cy="${y}" r="2.200"/>`;
const torre = (x, y0 = 6, y1 = 184) => `<rect class="maq" x="${x - 5}" y="${y0}" width="10" height="${y1 - y0}" rx="2"/>`;
const cojin = (a, b, g = 8) => `<path class="coj" stroke-width="${g}" d="M${P(a)}L${P(b)}"/>`;
const pata = (...pts) => `<path class="pat" d="M${pts.map(P).join('L')}"/>`;

const rusa = ([x, y]) => `<path class="agarre" d="M${P([x - 5, y + 7])}C${P([x - 7, y - 5])} ${P([x + 7, y - 5])} ${P([x + 5, y + 7])}" fill="none"/><circle class="dis" cx="${f1(x)}" cy="${f1(y + 14)}" r="9.500"/>`;
const caja = (x, y, w) => `<rect class="maq" x="${x}" y="${y}" width="${w}" height="${185 - y}" rx="3"/>`;

const rueda = (x, y, r) => `<circle class="disb" cx="${x}" cy="${y}" r="${r}"/><circle class="eje" cx="${x}" cy="${y}" r="3"/>`;
const escalones = (x, n) => Array.from({ length: n }, (_, i) => `<rect class="maq" x="${x + i * 20}" y="${168 - i * 18}" width="${200 - x - i * 20}" height="${17 + i * 18}"/>`).join('');

const MUEBLE = {
  poste: () => torre(36), posteD: () => torre(178), paredD: () => '<rect class="maq" x="152" y="0" width="8" height="185" rx="2"/>',
  marco: () => '<rect class="maq" x="152" y="0" width="10" height="185" rx="2"/>',
  trineo: () => '<path class="plat" d="M130 180H190"/>' + pata([172, 140], [172, 178]) + disco(172, 160, 17),
  barraSuelo: () => '<circle class="dis" cx="176" cy="166" r="18"/><circle class="eje" cx="176" cy="166" r="3.500"/>',
  respaldoI: () => pata([52, 30], [70, 184]) + pata([70, 180], [130, 180]),
  apoyoBurro: () => '<rect class="maq" x="84" y="176" width="42" height="9" rx="2"/>' + pata([160, 118], [160, 184]) + cojin([148, 116], [172, 116]),
  ghd: () => pata([72, 142], [72, 184]) + pata([30, 120], [30, 184]) + pata([24, 182], [116, 182]) + cojin([62, 140], [92, 140], 11) + cojin([24, 116], [38, 116], 8),
  cinta: () => '<rect class="maq" x="22" y="180" width="140" height="7" rx="3"/>' + pata([154, 180], [164, 92]) + pata([164, 94], [140, 98]),
  cuesta: () => '<path class="plat" d="M34 186L160 160"/>' + pata([154, 180], [164, 82]) + pata([164, 84], [142, 88]),
  monte: () => '<path class="maq" d="M8 186L150 158L196 146V186Z"/>',
  bici: () => pata([78, 104], [88, 150], [150, 150]) + pata([150, 176], [146, 82]) + pata([60, 182], [168, 182]) + pata([88, 150], [84, 182]) + cojin([66, 104], [90, 104], 7) + rueda(146, 152, 22) + rueda(108, 156, 9),
  biciCalle: () => rueda(48, 156, 27) + rueda(160, 156, 27) + pata([78, 104], [104, 156], [48, 156], [84, 118], [140, 112], [104, 156]) + pata([160, 156], [138, 84]) + cojin([66, 104], [90, 104], 7),
  sillaM: () => pata([90, 152], [90, 184]) + cojin([78, 150], [112, 150]) + cojin([74, 140], [70, 86]) + pata([150, 184], [150, 96], [126, 94]) + rueda(126, 94, 15),
  eliptica: () => pata([40, 180], [170, 180]) + rueda(152, 152, 24) + pata([62, 172], [150, 158]) + pata([150, 176], [158, 70]),
  escaladora: () => escalones(66, 3) + pata([164, 150], [158, 72], [132, 76]),
  escaleras: () => escalones(66, 5),
  remoSuelo: () => pata([36, 164], [172, 164]) + pata([44, 164], [44, 184]) + pata([168, 164], [168, 184]),
  saco: () => cable([168, 0], [168, 18]) + '<rect class="dis" x="152" y="18" width="32" height="98" rx="12"/>',
  agua: () => [122, 136, 150].map((y, i) => `<path class="cab" d="M${4 + i * 6} ${y}q12 -7 24 0t24 0t24 0t24 0t24 0t24 0t24 0"/>`).join(''),
  rocodromo: () => '<rect class="pant" x="20" y="2" width="160" height="184" rx="6"/>' + [[134, 10], [56, 56], [66, 14], [142, 52], [130, 166], [76, 184], [70, 154], [122, 180], [160, 90], [40, 110], [150, 130]].map(([x, y]) => `<circle class="cojr" cx="${x}" cy="${y}" r="5.500"/>`).join(''),
  pelotaS: () => '<circle class="eje" cx="146" cy="172" r="11"/>',
  declinado: () => pata([120, 126], [120, 184]) + pata([62, 146], [62, 184]) + cojin([126, 122], [50, 150]) + `<circle class="cojr" cx="152" cy="154" r="5"/>` + pata([124, 128], [150, 160]),
  pronoI: () => pata([88, 128], [70, 184]) + pata([112, 108], [136, 184]) + cojin([78, 137], [122, 97]),
  pronoA: () => pata([40, 114], [40, 184]) + pata([100, 114], [100, 184]) + cojin([22, 113], [146, 113]),
  pronoB: () => pata([112, 114], [112, 184]) + pata([146, 114], [146, 184]) + cojin([94, 113], [158, 113]),
  sillaP: () => pata([54, 156], [54, 184]) + pata([54, 178], [160, 178]) + cojin([42, 154], [76, 154]) + cojin([42, 144], [22, 98]),
  sillaL: () => pata([80, 150], [80, 184]) + cojin([56, 148], [104, 148]) + cojin([52, 138], [46, 84]),
  soportes: () => pata([128, 146], [128, 184]) + pata([96, 146], [130, 146]),
  capitan: () => pata([72, 40], [72, 184]) + cojin([78, 46], [78, 94]) + cojin([92, 82], [126, 82], 7),
  pared: () => '<rect class="maq" x="112" y="0" width="7" height="185" rx="2"/>',
  paredI: () => '<rect class="maq" x="50" y="14" width="7" height="171" rx="2"/>',
  respaldoD: () => pata([150, 60], [128, 184]) + cojin([146, 60], [134, 124], 7),
  gemeloS: () => pata([76, 150], [76, 184]) + cojin([60, 148], [94, 148]) + '<rect class="maq" x="112" y="176" width="28" height="9" rx="2"/>',
  pelotaF: () => '<circle class="cojr" cx="92" cy="158" r="26"/>',
  cajonB: () => caja(34, 152, 42), cajonD: () => caja(130, 136, 50), cajonI: () => caja(4, 138, 32), cajonS: () => caja(104, 152, 56), cajonF: () => caja(74, 176, 52),
  plano: () => pata([62, 134], [62, 184]) + pata([124, 134], [124, 184]) + cojin([42, 134], [136, 134]),
  inclinado: () => pata([112, 156], [104, 184]) + pata([78, 124], [70, 184]) + pata([138, 156], [138, 184]) + cojin([107, 148], [62, 109]) + cojin([112, 154], [142, 154]),
  asiento: () => pata([94, 152], [94, 184]) + cojin([78, 150], [116, 150]),
  silla: () => pata([90, 152], [90, 184]) + cojin([78, 150], [112, 150]) + cojin([74, 140], [70, 86]),
  sillaF: () => pata([100, 160], [100, 184]) + cojin([82, 156], [118, 156]),
  prono: () => pata([70, 134], [70, 184]) + pata([140, 134], [140, 184]) + cojin([50, 133], [150, 133]),
  banco: () => pata([40, 134], [40, 184]) + pata([80, 134], [80, 184]) + cojin([30, 132], [86, 132]),
  bancoB: () => pata([36, 154], [36, 184]) + pata([58, 154], [58, 184]) + cojin([26, 152], [64, 152]),
  bancoH: () => pata([30, 128], [30, 184]) + pata([60, 128], [60, 184]) + cojin([22, 126], [66, 126]),
  bancoR: () => pata([110, 140], [110, 184]) + pata([160, 140], [160, 184]) + cojin([98, 138], [172, 138]),
  romana: () => pata([84, 130], [112, 184]) + pata([40, 176], [130, 184]) + cojin([88, 134], [108, 114], 11),
  paralelasM: () => torre(174, 10) + pata([80, 105], [172, 105]) + pata([120, 184], [190, 184]),
  barraM: () => torre(174, 10) + pata([98, 26], [172, 26]) + pata([120, 184], [190, 184]),
  paralelas: () => pata([82, 114], [124, 114]) + pata([122, 114], [122, 184]),
  prensa: () => pata([20, 184], [100, 184]) + pata([96, 176], [170, 96]) + cojin([22, 122], [58, 158]) + cojin([60, 162], [84, 160]),
  hack: () => pata([40, 184], [140, 184]) + pata([36, 28], [112, 176]) + cojin([52, 48], [80, 100], 7),
  pendulo: () => pata([24, 184], [190, 184]) + pata([160, 44], [178, 184]) + pata([168, 108], [160, 134]) + '<path class="plat" d="M129 176L163 136"/>',
  palancaS: () => pata([10, 184], [156, 184]) + pata([14, 100], [26, 184]) + pata([146, 172], [146, 184]) + '<path class="plat" d="M92 182L154 169"/>',
  predicador: () => pata([84, 150], [84, 184]) + pata([118, 116], [118, 184]) + cojin([66, 150], [96, 150]) + cojin([100, 94], [130, 122]),
  apoyoT: () => '<rect class="maq" x="30" y="177" width="62" height="8" rx="2"/>' + pata([117, 100], [98, 182]) + pata([117, 102], [182, 184]) + cojin([108, 106], [129, 88], 9),
  escalon: () => '<rect class="maq" x="84" y="176" width="42" height="9" rx="2"/>',
  barraFija: () => '<rect class="maq" x="60" y="6" width="80" height="5" rx="2.500"/>',
};

function guias(g) { return [].concat(g).map((x) => `<rect class="maq" x="${x - 2.5}" y="6" width="5" height="179" rx="2"/>`).join(''); }
function equipo(e, x, p) {
  let detras = e.mueble ? MUEBLE[e.mueble]() : '', medio = '', delante = '';
  if (!e.sinSuelo) detras = '<path class="suelo" d="M8 185H192"/>' + detras;
  if (e.guia) detras += guias(e.guia);
  // Goma o cinta: de un punto fijo a la mano, al pie, a la rodilla o al hombro.
  if (e.con === 'tira') {
    const z = x[e.en] ?? x.m, linea = `<path class="${e.goma ? 'ban' : 'cab'}" d="M${P(e.ancla)}L${P(z)}"/>`;
    if (e.ancla[1] < 12) detras += `<rect class="maq" x="${e.ancla[0] - 14}" y="2" width="28" height="5" rx="2.500"/>`;
    if (e.goma) delante += linea; else { medio += linea; delante += `<path class="agarre" d="M${P(sum(z, [-4, -4]))}L${P(sum(z, [4, 4]))}"/>`; }
  }
  if (e.con === 'balon') delante += `<circle class="cojr" cx="${f1(x.m[0] + 5)}" cy="${f1(x.m[1] - 2)}" r="11"/>`;
  if (e.con === 'saco') delante += `<rect class="dis" x="${f1(x.m[0] - 10)}" y="${f1(x.m[1] - 22)}" width="18" height="42" rx="8"/>`;
  if (e.con === 'techo') { const y = x.pie[1] - 9; medio += pata([70, 20], [70, 184]) + pata([152, 20], [152, 184]) + `<path class="plat" d="M66 ${f1(y)}H156"/>` + disco(111, y - 14, 13); }
  if (e.con === 'cuerdas') for (const [q, s] of [[p.m2, 1], [x.m, -1]]) (s > 0 ? (c) => { medio += c; } : (c) => { delante += c; })(`<path class="coj" stroke-width="4" d="M${P(q)}C${P([q[0] + 14, q[1] - 26 * s])} ${P([q[0] + 24, 176])} ${P([194, 180])}"/>`);
  if (e.con === 'baston') delante += `<path class="agarre" stroke-width="2" d="M${P(x.m)}L${P([x.m[0] + 10, 172])}"/>`;
  if (e.con === 'esquis') { delante += `<path class="agarre" d="M54 180H146L156 173"/><path class="agarre" stroke-width="2" d="M${P(x.m)}L${P([x.m[0] - 40, x.m[1] + 62])}"/>`; }
  if (e.con === 'patines') delante += [x.pie, x.pie2].map((q) => `<circle class="eje" cx="${f1(q[0] - 3)}" cy="${f1(q[1] + 8)}" r="3"/><circle class="eje" cx="${f1(q[0] + 5)}" cy="${f1(q[1] + 8)}" r="3"/><circle class="eje" cx="${f1(q[0] + 13)}" cy="${f1(q[1] + 8)}" r="3"/>`).join('');
  if (e.con === 'raqueta') { const d = uni(res(x.m, x.S)), q = sum(x.m, d, 24); delante += `<path class="agarre" stroke-width="3" d="M${P(x.m)}L${P(sum(x.m, d, 14))}"/><circle class="agarre" stroke-width="2.500" fill="none" cx="${f1(q[0])}" cy="${f1(q[1])}" r="11"/>`; }
  if (e.con === 'rusa') delante += rusa(x.m);
  if (e.con === 'placa') delante += disco(x.m[0] + 3, x.m[1], 12);
  if (e.con === 'taco') delante += `<rect class="maq" x="${f1(x.m[0] - 7)}" y="${f1(x.m[1] + 3)}" width="14" height="${f1(182 - x.m[1])}" rx="2"/>`;
  if (e.con === 'tabla') { const k = sum(x.pie, [8, 10]); medio += `<path class="plat" d="M${P(sum(k, [-22, 0]))}L${P(sum(k, [16, 0]))}"/>`; }
  if (e.con === 'anilla') { detras += `<rect class="maq" x="60" y="4" width="90" height="5" rx="2.500"/>` + cable([x.m[0], 8], sum(x.m, [0, -14])); delante += `<circle cx="${f1(x.m[0])}" cy="${f1(x.m[1] - 6)}" r="7.500" fill="none" class="agarre"/>`; }
  if (e.con === 'barraBaja') { detras += pata([x.m[0], x.m[1]], [x.m[0], 184]); delante += `<circle class="eje" cx="${f1(x.m[0])}" cy="${f1(x.m[1])}" r="4"/>`; }
  if (e.con === 'mina') {
    // Barra con la otra punta en el suelo, delante; el disco va justo antes de las manos.
    const d = uni([e.eje[0] - x.m[0], e.eje[1] - x.m[1]]), k = sum(x.m, d, 17), g = f1(Math.atan2(d[1], d[0]) * 180 / Math.PI);
    medio += `<path class="pal" d="M${P(e.eje)}L${P(sum(x.m, d, -5))}"/>` + polea(e.eje);
    delante += `<g transform="translate(${P(k)}) rotate(${g})"><rect class="dis" x="-4" y="-17" width="8" height="34" rx="2.500"/></g>`;
  }
  if (e.con === 'colgado') { const z = sum(x.m, [0, p.l]); delante += cable(x.m, z) + disco(z[0], z[1], 11) + `<circle class="eje" cx="${f1(x.m[0])}" cy="${f1(x.m[1])}" r="4.500"/>`; }
  if (e.con === 'pinza') delante += `<path class="agarre" fill="none" d="M${P(sum(x.m, [-p.l, 9]))}L${P(sum(x.m, [0, -9]))}L${P(sum(x.m, [p.l, 9]))}"/>`;
  if (e.con === 'cojinHombro') {
    const b = sum(sum(x.S, x.u, 9), x.f, 1), z = sum(sum(b, x.f, -26), x.u, 2);
    medio += `<path class="pal" d="M${P(z)}L${P(b)}"/>`; delante += `<path class="coj" stroke-width="7" d="M${P(sum(b, x.f, -8))}L${P(sum(b, x.f, 7))}"/>`;
    if (e.carga) detras += disco(z[0], z[1], 15);
  }
  if (e.con === 'asistida') {
    const k = x.rodilla, y = 279 - k[1];
    medio += cojin([x.pie[0] - 2, k[1] + 11], [k[0] + 8, k[1] + 11], 8) + `<path class="pal" d="M${P([k[0] + 8, k[1] + 11])}L${P([172, k[1] + 11])}"/>`;
    detras += polea([174, 14]) + cable([174, 18], [174, y]) + [0, 7, 14, 21].map((d) => `<rect class="dis" x="161" y="${f1(y + d)}" width="26" height="6" rx="1.500"/>`).join('');
  }
  if (e.con === 'pendulo' || e.con === 'palancaS') {
    // Respaldo y cojines de los hombros, sujetos a un brazo que gira en el eje.
    const b = x.T(1.14, -12), d = uni(res(x.S, e.eje)), n = nor(d), sigue = (a, l) => sum(sum(e.eje, d, a), n, l);
    medio += cojin(x.T(0.02, -17), x.T(1.5, -14), 7);
    delante += cojin(x.T(1.17, -9), x.T(1.17, 7), 7);
    if (e.con === 'pendulo') {
      // Los discos van al final del brazo, por detrás, y el contrapeso cuelga delante.
      const z = sigue(lar(res(x.S, e.eje)) + 32, 0), k = sigue(-20, -24);
      detras += disco(z[0], z[1], 15) + `<path class="pal" d="M${P(z)}L${P(e.eje)}L${P(k)}"/>` + disco(k[0], k[1], 10) + polea(e.eje);
    } else {
      const z = x.T(0.05, -30);
      detras += `<path class="pal" d="M${P(e.eje)}L${P(b)}M${P(sum(e.eje, [2, 12]))}L${P(x.T(0.1, -17))}"/>` + polea(e.eje) + disco(z[0], z[1], 15);
    }
  }
  if (e.con === 'cojinPierna') { const k = [x.pie[0] - 4, x.pie[1] - 50]; delante += `<path class="coj" stroke-width="9" d="M${P(sum(k, [-13, 0]))}L${P(sum(k, [9, 0]))}"/>`; medio += `<path class="pal" d="M${P(k)}L156 ${f1(k[1] + 4)}V178"/>` + disco(156, k[1] + 4, 14); }
  if (e.con === 'cintura') { const b = sum(x.c, x.f, 9), z = [b[0] + 6, 172]; medio += cable(b, z); delante += disco(z[0], z[1], 11) + `<path class="agarre" d="M${P(sum(x.c, x.f, -9))}L${P(b)}"/>`; detras += pata([138, 72], [138, 184]) + pata([126, 72], [140, 72]); }
  if (e.con === 'cintura2') { const b = sum(x.c, x.f, 13); medio += `<path class="pal" d="M150 178L${P(b)}"/>` + polea([150, 178]); delante += `<circle class="cojr" cx="${f1(b[0])}" cy="${f1(b[1])}" r="8"/>`; }
  if (e.con === 'pesoCadera') delante += manc(sum(x.c, x.f, 14), 90);
  if (e.con === 'pesoPie') delante += manc(sum(x.pie, [2, -10]), 90);
  if (e.con === 'pelota') medio += `<circle class="cojr" cx="${f1(x.pie[0])}" cy="${f1(x.pie[1] + 21)}" r="17.500"/>`;
  if (e.con === 'topePie') delante += `<circle class="cojr" cx="${f1(x.pie[0] + 6)}" cy="${f1(x.pie[1] - 10)}" r="6"/>` + pata([x.pie[0] + 6, x.pie[1] - 4], [x.pie[0] + 6, 184]);
  if (e.con === 'placaV') { const q = sum(x.pie, [7, 0]); medio += `<path class="plat" d="M${P(sum(q, [0, -28]))}L${P(sum(q, [0, 18]))}"/><path class="pal" d="M${P(q)}L186 ${f1(q[1])}"/>` + torre(188, 90); }
  if (e.con === 'cablePie') { const z = sum(x.pie, [0, -6]); detras += torre(e.desde[0] + 8, 60) + polea(e.desde); delante += cable(e.desde, z) + `<path class="agarre" d="M${P(sum(z, [-5, 0]))}L${P(sum(z, [5, 0]))}"/>`; }
  if (e.con === 'trineo') detras += pata([146, 96], [146, 176]) + '<path class="plat" d="M128 180H190"/>' + pata([172, 140], [172, 178]) + disco(172, 160, 17);
  if (e.polea && e.cuerda) {
    // La cuerda pasa por la mano: el cable se engancha por debajo y el nudo asoma por arriba.
    const d = uni([e.polea[0] - x.m[0], e.polea[1] - x.m[1]]), q = sum(x.m, d, 15), z = sum(x.m, d, -8);
    detras += torre(e.polea[0] > 100 ? e.polea[0] + 8 : e.polea[0] - 8) + polea(e.polea);
    medio += cable(e.polea, q);
    delante += `<path class="agarre" d="M${P(q)}L${P(z)}"/><circle class="agarre" cx="${f1(z[0])}" cy="${f1(z[1])}" r="2"/>`;
  } else if (e.polea) { detras += torre(e.polea[0] > 100 ? e.polea[0] + 8 : e.polea[0] - 8) + polea(e.polea); medio += cable(e.polea, x.m); delante += `<path class="agarre" d="M${P(sum(x.m, [-4, -4]))}L${P(sum(x.m, [4, 4]))}"/>`; }
  if (e.con === 'barra') { detras += disco(x.m[0], x.m[1], e.r); delante += `<circle class="eje" cx="${f1(x.m[0])}" cy="${f1(x.m[1])}" r="3.200"/>`; }
  if (e.con === 'barraEspalda') { const b = sum(sum(x.S, x.f, -9), x.u, 5); detras += disco(b[0], b[1], 21); delante += `<circle class="eje" cx="${f1(b[0])}" cy="${f1(b[1])}" r="3.200"/>`; }
  if (e.con === 'barraCadera') { const b = sum(x.c, x.f, 13); detras += disco(b[0], b[1], 21); delante += `<circle class="eje" cx="${f1(b[0])}" cy="${f1(b[1])}" r="3.200"/>`; }
  if (e.con === 'mancuerna') { delante += manc(x.m, p.gira ?? e.gira ?? 0); }
  if (e.con === 'palanca') { if (e.carga) detras += disco(e.eje[0] + (x.m[0] - e.eje[0]) * 0.35, e.eje[1] + (x.m[1] - e.eje[1]) * 0.35, 16); medio += `<path class="pal" d="M${P(e.eje)}L${P(x.m)}"/>` + polea(e.eje); delante += `<path class="agarre" d="M${P(sum(x.m, [0, -6]))}L${P(sum(x.m, [0, 6]))}"/>`; }
  if (e.con === 'volante') {
    // Torre detrás del asiento y una palanca que gira a la altura del hombro, por fuera del brazo.
    const d = uni([x.m[0] - e.eje[0], x.m[1] - e.eje[1]]), n = [d[1], -d[0]];
    detras = torre(56, 60) + `<path class="pal" d="M56 ${e.eje[1]}L${P(e.eje)}"/>` + detras;
    medio += `<path class="pal" d="M${P(e.eje)}L${P(sum(e.eje, n, 13))}L${P(sum(x.m, n, 13))}L${P(x.m)}"/>`;
    delante += `<path class="agarre" d="M${P(sum(x.m, n, 5))}L${P(sum(x.m, n, -5))}"/>`;
  }
  if (e.con === 'barraT' && e.yugo) {
    // Los agarres van por encima de la barra y los discos quedan en la punta, más bajos.
    const d = uni([x.m[0] - e.eje[0], x.m[1] - e.eje[1]]), q = sum(x.m, [-d[1], d[0]], 13), k = sum(q, d, 9), g = f1(Math.atan2(d[1], d[0]) * 180 / Math.PI);
    medio += `<path class="pal" d="M${P(e.eje)}L${P(sum(q, d, 20))}M${P(q)}L${P(x.m)}"/>` + polea(e.eje);
    delante += `<g transform="translate(${P(k)}) rotate(${g})"><rect class="dis" x="-4" y="-16" width="7" height="32" rx="2.500"/><rect class="dis" x="4" y="-16" width="7" height="32" rx="2.500"/></g><path class="agarre" d="M${P(sum(x.m, [-4, -3]))}L${P(sum(x.m, [4, 3]))}"/>`;
  } else if (e.con === 'barraT') {
    // Un extremo apoyado en el suelo, detrás; los discos van delante de las manos y se ven de canto.
    const d = uni([x.m[0] - e.eje[0], x.m[1] - e.eje[1]]), k = sum(x.m, d, 16), fin = sum(x.m, d, 30), g = f1(Math.atan2(d[1], d[0]) * 180 / Math.PI);
    medio += `<path class="pal" d="M${P(e.eje)}L${P(fin)}"/>` + polea(e.eje);
    delante += `<g transform="translate(${P(k)}) rotate(${g})"><rect class="dis" x="-4" y="-19" width="7" height="38" rx="2.500"/><rect class="dis" x="4" y="-19" width="7" height="38" rx="2.500"/></g><path class="agarre" d="M${P(sum(x.m, [-3, -4]))}L${P(sum(x.m, [3, 4]))}"/>`;
  }
  if (e.con === 'rodillo') { const pie = x.pie; medio += `<path class="pal" d="M${P(e.eje)}L${P(pie)}"/>` + polea(e.eje); delante += `<circle class="cojr" cx="${f1(pie[0] + e.rod2[0])}" cy="${f1(pie[1] + e.rod2[1])}" r="6"/>`; }
  if (e.con === 'plataforma') { const n = uni([1, -1]), q = sum(x.pie, n, 7), t = nor(n); medio += `<path class="plat" d="M${P(sum(q, t, -26))}L${P(sum(q, t, 22))}"/>`; }
  if (e.con === 'rueda') { delante += `<circle class="dis" cx="${f1(x.m[0])}" cy="${f1(x.m[1] + 5)}" r="11"/><circle class="eje" cx="${f1(x.m[0])}" cy="${f1(x.m[1] + 5)}" r="3"/>`; }
  if (e.con === 'pecho') { const b = x.T(0.86, e.tras ? -16 : 15); delante += `<circle class="cojr" cx="${f1(b[0])}" cy="${f1(b[1])}" r="6"/>`; medio += `<path class="pal" d="M${P(e.eje)}L${P(b)}"/>` + polea(e.eje); }
  return { detras, medio, delante };
}
function equipoFrente(e, d, i, cy, S, p) {
  // fijo: lo que no gira con el tronco.
  let detras = e.sinSuelo ? '' : '<path class="suelo" d="M8 185H192"/>', delante = '', fijo = '';
  if (e.guia) detras += guias(e.guia);
  if (e.tabla) fijo += `<path class="plat" d="M74 ${f1(cy + 92)}H126"/>` + cable([100, cy + 94], [100, 198]);
  if (e.con === 'rusa') delante += rusa(d) + (e.uni ? '' : rusa([200 - i[0], i[1]]));
  // Gomas: del suelo, del techo o de un lado a las manos, o de una mano a la otra.
  if (e.con === 'gomaF') { const o = e.desde ?? [100, 182]; delante += `<path class="ban" d="M${P(o)}L${P(d)}${e.uni ? '' : `M${P(o)}L${P([200 - i[0], i[1]])}`}"/>`; }
  if (e.con === 'gomaManos') delante += `<path class="ban" d="M${P(d)}L${P([200 - i[0], i[1]])}"/>`;
  if (e.gomaPie) fijo += `<path class="ban" d="M100 ${f1(d[1])}L${P([94, cy + 86])}M100 ${f1(d[1])}L${P([106, cy + 86])}"/>`;
  if (e.con === 'anillas') { detras += '<rect class="maq" x="50" y="3" width="100" height="5" rx="2.500"/>'; for (const q of [d, [200 - i[0], i[1]]]) { detras += cable([q[0], 6], [q[0], q[1] - 12]); delante += `<circle class="agarre" fill="none" cx="${f1(q[0])}" cy="${f1(q[1] - 5)}" r="7"/>`; } }
  if (e.con === 'toalla') { detras += '<rect class="maq" x="50" y="8" width="100" height="5" rx="2.500"/>'; delante += [d, [200 - i[0], i[1]]].map((q) => `<path class="coj" stroke-width="5" d="M${P([q[0], 12])}L${P([q[0], q[1] + 9])}"/>`).join(''); }
  if (e.con === 'comba') delante += `<path class="ban" d="M${P([200 - i[0], i[1]])}C${P([30, 40 + 160 * p.q])} ${P([70, -34 + 254 * p.q])} ${P([100, -34 + 254 * p.q])}C${P([130, -34 + 254 * p.q])} ${P([170, 40 + 160 * p.q])} ${P(d)}"/>`;
  if (e.con === 'tabla') fijo += '<path class="plat" d="M40 182H160"/>';
  if (e.con === 'barraCable') { detras += polea([100, 176]) + cable([100, 172], [100, d[1]]); delante += barraLarga(100, d[1], 30); }
  if (e.con === 'cojines') delante += [d, [200 - i[0], i[1]]].map((q, k) => { const s = k ? -1 : 1, z = [q[0] - 6 * s, q[1] - 7]; return `<path class="pal" d="M${P(z)}L${P([100 + s * 62, 132])}"/>${cojin(sum(z, [-7, 0]), sum(z, [7, 0]))}`; }).join('');
  if (e.con === 'cojinRodilla') fijo += [1, -1].map((s) => { const x = 100 + s * (p.rod[0] - 100 + (e.fuera ? 13 : -11)); return `<path class="pal" d="M${f1(x)} ${f1(p.rod[1])}L${100 + s * 12} 182"/>${cojin([x, p.rod[1] - 9], [x, p.rod[1] + 9], 9)}`; }).join('');
  if (e.con === 'goma') fijo += `<path class="agarre" d="M${P([200 - p.rod[0], p.rod[1] - 9])}L${P([p.rod[0], p.rod[1] - 9])}"/>`;
  if (e.con === 'cableTobillo') { const z = sum(p.pies, [0, -6]); detras += torre(e.desde[0] > 100 ? e.desde[0] + 8 : e.desde[0] - 8, 60) + polea(e.desde); fijo += cable(e.desde, z) + `<path class="agarre" d="M${P(sum(z, [-6, 0]))}L${P(sum(z, [6, 0]))}"/>`; }
  if (e.con === 'minaF') delante += `<path class="pal" d="M100 178L${P(d)}"/>` + polea([100, 178]) + disco(100 + (d[0] - 100) * 0.7, 178 + (d[1] - 178) * 0.7, 12);
  const iz = [200 - i[0], i[1]];
  if (e.mueble) detras += MUEBLE[e.mueble]();
  if (e.con === 'barra') { delante += barraLarga(100, d[1], 84) + [24, 32, 168, 176].map((x, k) => `<rect class="dis" x="${x - 3}" y="${f1(d[1] - (k % 3 ? 17 : 12) * (e.gr ?? 1))}" width="6" height="${(k % 3 ? 34 : 24) * (e.gr ?? 1)}" rx="2"/>`).join(''); }
  if (e.con === 'mancuerna') delante += manc(d, e.gira ?? 0) + (e.uni ? '' : manc(iz, -(e.gira ?? 0)));
  if (e.con === 'jalon' && e.uni) { detras += polea([d[0], 10]) + cable([d[0], 14], d); delante += barraLarga(d[0], d[1], 9); }
  else if (e.con === 'jalon') { detras += polea([100, 10]) + cable([100, 14], [100, d[1]]); delante += barraLarga(100, d[1], 54); }
  if (e.con === 'fija') detras += '<rect class="maq" x="30" y="' + f1(d[1] - 2.5) + '" width="140" height="5" rx="2.500"/>';
  if (e.con === 'cables') {
    const y = e.alto ?? 22, [a, b] = e.cruza ? [20, 180] : [180, 20];
    detras += torre(12) + torre(188) + polea([20, y]) + polea([180, y]);
    const c = cable([a, y], d) + (e.uni ? '' : cable([b, y], iz));
    if (e.cruza) delante += c; else if (p.gi != null) fijo += cable([a, y], girado(d, p.gi, cy)); else detras += c;
  }
  if (e.con === 'cableBajo') { const y = e.alto ?? 166; detras += torre(22) + polea([32, y]); delante += cable([32, y], d); }
  if (e.con === 'palancas') { detras += torre(100, 4, 150) + `<path class="pal" d="M100 10L${P([d[0] + 2, 16])}L${P(d)}M100 10L${P([iz[0] - 2, 16])}L${P(iz)}"/>`; delante += `<path class="agarre" d="M${P(sum(d, [0, -9]))}V${f1(d[1] + 9)}M${P(sum(iz, [0, -9]))}V${f1(iz[1] + 9)}"/>`; }
  return { detras, delante, fijo };
}
const girado = ([x, y], g, cy) => { const a = g * Math.PI / 180, dx = x - 100, dy = y - cy; return [100 + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; };

/* ---------- Posturas ---------- */
const dePie = { c: [98, 92.5], t: 2, p: [98, 176] };
const tumbado = { c: [122, 121], t: -90, p: [158, 176] };
const inclin = { c: [110, 141], t: -49, p: [156, 176] };
const sentado = { c: [92, 136], t: -4, p: [130, 176] };
const hace = (base, a, b, extra) => ({ A: { ...base, m: a }, B: { ...base, m: b }, ...extra });
const inclinado = { c: [80, 102], t: 64, p: [94, 176] };

export const POSTURAS = {
  'press-banca': hace(tumbado, [78, 107], [76, 69], { mueble: 'plano', con: 'barra' }),
  'press-banca-mancuernas': hace(tumbado, [78, 107], [76, 69], { mueble: 'plano', con: 'mancuerna' }),
  'press-cerrado': hace(tumbado, [84, 107], [76, 69], { mueble: 'plano', con: 'barra' }),
  'press-inclinado-barra': hace(inclin, [90, 94], [84, 59], { mueble: 'inclinado', con: 'barra' }),
  'press-inclinado-mancuernas': hace(inclin, [90, 94], [84, 59], { mueble: 'inclinado', con: 'mancuerna' }),
  'aperturas-mancuernas': hace(tumbado, [72, 104], [74, 68], { mueble: 'plano', con: 'mancuerna' }),
  'press-pecho-maquina': hace(sentado, [108, 98], [140, 96], { mueble: 'silla', con: 'palanca', eje: [150, 24] }),
  'press-frances': hace(tumbado, [50, 86], [72, 69], { mueble: 'plano', con: 'barra', r: 13 }),
  contractora: { v: 'frente', y: 144, sent: 1, mueble: 'sillaF', con: 'palancas', codo: [1, 0.5], A: { m: [66, 2] }, B: { m: [7, 4] } },
  'cruce-poleas': { v: 'frente', con: 'cables', codo: [1, -0.1], A: { m: [66, -12] }, B: { m: [6, 36] } },
  fondos: { mueble: 'paralelas', sinSuelo: 0, A: { c: [90, 136], t: 20, p: [62, 170], m: [102, 111] }, B: { c: [92, 105], t: 8, p: [66, 150], m: [102, 111] } },
  flexiones: { pie: 60, cab: 2, A: { c: [104, 164], t: 82, p: [22, 172], m: [148, 178] }, B: { c: [106, 142], t: 65, p: [30, 174], m: [150, 178] } },

  'jalon-pecho': { v: 'espalda', y: 144, sent: 1, mueble: 'sillaF', con: 'jalon', codo: [0.4, 1], A: { m: [46, -46] }, B: { m: [40, 2] } },
  'jalon-cerrado': hace({ c: [90, 138], t: -8, p: [130, 176] }, [97, 40], [101, 92], { mueble: 'asiento', polea: [104, 14] }),
  dominadas: { v: 'espalda', cuelga: 1, con: 'fija', codo: [0.6, 1], sinSuelo: 1, A: { y: 114, m: [38, -47] }, B: { y: 84, m: [38, -17] } },
  'remo-barra': hace(inclinado, [124, 132], [104, 104], { con: 'barra' }),
  'remo-t-apoyo': hace({ c: [84, 104], t: 50, p: [50, 172] }, [146, 117], [123, 102], { mueble: 'apoyoT', con: 'barraT', yugo: 1, eje: [96, 170] }),
  'remo-t': hace({ ...inclinado, t: 52 }, [122, 124], [108, 100], { con: 'barraT', eje: [22, 180] }),
  'remo-mancuerna': { mueble: 'bancoR', con: 'mancuerna', A: { c: [84, 100], t: 74, p: [82, 176], p2: [64, 174], m: [128, 138], m2: [142, 134] }, B: { c: [84, 100], t: 72, p: [82, 176], p2: [64, 174], m: [104, 104], m2: [142, 134] } },
  'remo-polea': { polea: [176, 116], mueble: 'asiento', A: { c: [84, 138], t: 14, p: [148, 158], m: [142, 112] }, B: { c: [84, 138], t: -6, p: [148, 158], m: [100, 118] }, pie: -60 },
  'remo-maquina': hace({ c: [86, 136], t: 6, p: [126, 176] }, [140, 98], [104, 104], { mueble: 'asiento', con: 'palanca', eje: [160, 170] }),
  'pullover-maquina': hace(sentado, [106, 43], [125, 124], { mueble: 'silla', con: 'volante', eje: [87, 88], arco: 1 }),
  'pullover-polea': { polea: [172, 16], arco: 1, A: { c: [80, 98], t: 28, p: [92, 176], m: [146, 38] }, B: { c: [82, 97], t: 20, p: [92, 176], m: [106, 104] } },
  'peso-muerto': { k: 0, con: 'barra', r: 25, A: { c: [72, 124], t: 62, p: [98, 176], m: [112, 154] }, B: { c: [96, 92.5], t: -2, p: [98, 176], m: [102, 99] } },
  hiperextensiones: { mueble: 'romana', pie: -48, A: { c: [106, 104], t: 128, p: [54, 164], m: [140, 116] }, B: { c: [106, 104], t: 42, p: [54, 164], m: [146, 84] } },

  'press-militar': { v: 'frente', con: 'barra', A: { m: [34, -9] }, B: { m: [30, -50] } },
  'press-hombro-mancuernas': { v: 'frente', y: 144, sent: 1, mueble: 'sillaF', con: 'mancuerna', A: { m: [44, -14] }, B: { m: [22, -51] } },
  'press-hombro-maquina': { v: 'frente', y: 144, sent: 1, mueble: 'sillaF', con: 'palancas', A: { m: [42, -10] }, B: { m: [34, -49] } },
  'elevaciones-laterales': { v: 'frente', con: 'mancuerna', codo: [0.7, -1], A: { m: [29, 51] }, B: { m: [73, -5] } },
  'elevaciones-laterales-polea': { v: 'frente', con: 'cableBajo', codo: [0.7, -1], A: { m: [14, 50], mi: [24, 42] }, B: { m: [73, -5], mi: [24, 42] } },
  'elevaciones-frontales': hace(dePie, [106, 98], [151, 50], { con: 'mancuerna', gira: 90 }),
  pajaros: hace({ ...inclinado, t: 72 }, [128, 134], [104, 76], { con: 'mancuerna' }),
  'contractora-inversa': { v: 'espalda', y: 144, sent: 1, mueble: 'sillaF', con: 'palancas', brazosDetras: 1, codo: [1, 0.3], A: { m: [16, 4] }, B: { m: [70, 0] } },
  'face-pull': hace({ ...dePie, t: -3 }, [146, 42], [112, 34], { cod: -1, polea: [174, 40] }),
  encogimientos: { v: 'frente', con: 'mancuerna', A: { m: [29, 51], sube: 0 }, B: { m: [29, 43], sube: 8 } },

  'curl-barra': hace(dePie, [105, 98], [114, 50], { con: 'barra', r: 15 }),
  'curl-mancuernas': hace(dePie, [105, 98], [114, 50], { con: 'mancuerna' }),
  'curl-sentado': hace(sentado, [95, 141], [105, 94], { mueble: 'silla', con: 'mancuerna' }),
  'curl-martillo': hace(dePie, [104, 98], [115, 50], { con: 'mancuerna', gira: 60 }),
  'curl-polea': hace(dePie, [108, 97], [114, 50], { polea: [170, 170] }),
  'curl-martillo-polea': hace(dePie, [108, 97], [115, 50], { polea: [170, 170], cuerda: 1 }),
  'curl-inclinado': hace(inclin, [76, 161], [90, 107], { mueble: 'inclinado', con: 'mancuerna' }),
  'curl-predicador': hace({ c: [80, 136], t: 12, p: [112, 176] }, [137, 113], [114, 74], { mueble: 'predicador', con: 'palanca', eje: [122, 104] }),

  'triceps-polea': hace({ ...dePie, t: 7 }, [122, 60], [112, 98], { polea: [130, 14] }),
  'triceps-cabeza': hace({ c: [92, 96], t: 20, p: [104, 176], p2: [70, 175] }, [94, 34], [150, 20], { polea: [26, 66] }),
  'fondos-banco': { mueble: 'banco', A: { c: [100, 146], h: [88, 101], p: [164, 172], m: [76, 128] }, B: { c: [100, 122], h: [84, 77], p: [164, 172], m: [76, 128] }, pie: -20 },

  sentadilla: { con: 'barraEspalda', k: 0, A: { c: [70, 140], t: 36, p: [98, 176], m: [112, 112] }, B: { c: [98, 92.5], t: 4, p: [98, 176], m: [108, 58] } },
  prensa: { mueble: 'prensa', con: 'plataforma', pie: -45, A: { c: [68, 146], t: -46, p: [104, 110], m: [62, 146] }, B: { c: [68, 146], t: -46, p: [126, 88], m: [62, 146] } },
  hack: { k: 0, mueble: 'hack', pie: 0, A: { c: [104, 124], t: -27, p: [120, 172], m: [84, 98] }, B: { c: [88, 96], t: -27, p: [120, 172], m: [68, 70] } },
  zancadas: { k: 0, con: 'mancuerna', A: { c: [94, 134], t: 3, p: [130, 176], p2: [54, 172], m: [98, 138] }, B: { c: [94, 101], t: 3, p: [130, 176], p2: [54, 172], m: [98, 105] } },
  bulgara: { k: 0, mueble: 'bancoB', con: 'mancuerna', A: { c: [92, 131], t: 10, p: [112, 176], p2: [46, 144], m: [104, 136] }, B: { c: [98, 98], t: 5, p: [112, 176], p2: [46, 144], m: [104, 102] } },
  'peso-muerto-rumano': { k: 0, con: 'barra', r: 18, A: { c: [74, 101], t: 74, p: [96, 176], m: [112, 140] }, B: { c: [96, 92.5], t: 0, p: [98, 176], m: [102, 99] } },
  'extension-cuadriceps': { mueble: 'silla', con: 'rodillo', eje: [128, 134], rod2: [8, -6], A: { c: [88, 134], t: -6, p: [124, 174], m: [90, 134] }, B: { c: [88, 134], t: -6, p: [170, 128], m: [90, 134] }, pie: -20 },
  'curl-femoral': { mueble: 'prono', con: 'rodillo', eje: [62, 126], rod2: [6, -8], pie: 80, A: { c: [106, 120], t: 90, p: [24, 126], m: [162, 152] }, B: { c: [106, 120], t: 90, p: [62, 78], m: [162, 152] } },
  'hip-thrust': { mueble: 'bancoH', con: 'barraCadera', A: { c: [96, 152], h: [62, 118], p: [138, 176], m: [100, 142] }, B: { c: [108, 116], h: [60, 115], p: [138, 176], m: [102, 108] } },
  gemelo: { mueble: 'escalon', A: { c: [98, 88.5], t: 1, p: [98, 172], m: [103, 98], pie: -14 }, B: { c: [98, 77.5], t: 1, p: [98, 161], m: [105, 86], pie: 34 } },

  'crunch-polea': { polea: [150, 14], pie: 70, A: { c: [82, 130], t: 12, p: [50, 170], m: [108, 70] }, B: { c: [80, 132], t: 74, p: [50, 170], m: [146, 128] } },
  'crunch-maquina': { mueble: 'asiento', con: 'pecho', eje: [98, 140], A: { c: [90, 136], t: -4, p: [128, 176], m: [106, 88] }, B: { c: [90, 136], t: 46, p: [128, 176], m: [140, 116] } },
  'elevacion-piernas': { mueble: 'barraFija', sinSuelo: 1, A: { c: [98, 112], t: 2, p: [98, 194], m: [100, 11] }, B: { c: [96, 112], t: -4, p: [172, 98], m: [100, 11] } },
  rueda: { con: 'rueda', pie: 80, A: { c: [72, 138], t: 58, p: [34, 172], m: [118, 168] }, B: { c: [92, 148], t: 82, p: [40, 172], m: [180, 168] } },
};
Object.assign(POSTURAS, mas(POSTURAS));
Object.assign(POSTURAS, mas2(POSTURAS));
// Unilateral: se mueve solo el lado de cerca y el otro descansa.
const LEJOS = { prensa: [96, 174], gemelo: [76, 160] };
const unilaterales = new Map();
function conUno(e, id, pierna) {
  if (!unilaterales.has(id)) {
    const quieto = (q) => {
      if (pierna) return { ...q, p2: LEJOS[id] ?? e.A.p };
      if (e.v) return { ...q, mi: e.con === 'palancas' ? e.A.m : e.sent ? [22, 44] : [29, 51] };
      return { ...q, m2: Math.abs(q.t) > 45 ? e.A.m : [q.c[0] + 10, q.c[1] + 3] };
    };
    unilaterales.set(id, { ...e, uni: true, A: quieto(e.A), B: quieto(e.B) });
  }
  return unilaterales.get(id);
}
// Ejercicios propios: se dibuja uno parecido según el músculo.
const PARECIDO = { pecho: 'press-banca-mancuernas', dorsal: 'remo-maquina', 'delt-lateral': 'press-hombro-mancuernas', biceps: 'curl-mancuernas', triceps: 'triceps-polea', cuadriceps: 'sentadilla', abdomen: 'crunch-maquina' };

export function figura(ej, k, contenido = false) {
  const id = ej.uni ? ej.id.slice(0, -2) : ej.id, cual = [id, PARECIDO[ej.p[0]], 'curl-mancuernas'].find((x) => POSTURAS[x]);
  const e = ej.uni ? conUno(POSTURAS[cual], cual, ej.grupo === 'pierna') : POSTURAS[cual];
  const p = mez(e.A, { ...e.A, ...e.B }, k ?? e.k ?? 1);
  if (e.arco) p.m = enArco(e, p, k ?? e.k ?? 1);
  let dentro = (e.v ? frente : perfil)(e, p, { p: ej.p, s: ej.s });
  // vista: se ve de más lejos, para que quepan los brazos arriba. [tamaño, a la derecha, abajo], sin mover el suelo.
  if (e.vista) { const [z, dx, dy] = e.vista; dentro = `<g transform="translate(${f1(100 * (1 - z) + dx)} ${f1(185 * (1 - z) + dy)}) scale(${z})">${dentro}</g>`; }
  return contenido ? dentro : `<svg class="fig" viewBox="0 0 200 200" aria-hidden="true">${dentro}</svg>`;
}

// Las manos giran alrededor del hombro con los brazos estirados. En línea recta se doblarían a medio camino.
function enArco(e, p, k) {
  const hombro = (q) => sum(q.c, [Math.sin(q.t * Math.PI / 180), -Math.cos(q.t * Math.PI / 180)], TORSO);
  const [a, b] = [e.A, e.B].map((q) => { const r = res(q.m, hombro(q)); return [Math.atan2(r[1], r[0]), lar(r)]; });
  const g = a[0] + (b[0] - a[0]) * k, l = a[1] + (b[1] - a[1]) * k;
  return sum(hombro(p), [Math.cos(g), Math.sin(g)], l);
}
// Por dónde va el movimiento: sube en 1 s, aguanta y baja más despacio. Todos van a la vez, así no salta al repintar.
export function fase(t) {
  const c = (t / 2600) % 1, x = c < 0.36 ? c / 0.36 : c < 0.44 ? 1 : c < 0.94 ? 1 - (c - 0.44) / 0.5 : 0;
  return x * x * (3 - 2 * x);
}
// Mueve un <svg class="fig"> entre las dos posturas. Devuelve la función que lo para.
export function animar(svg, ej) {
  let id, antes = 0;
  const paso = (t) => {
    // A 30 por segundo se ve igual y gasta menos batería.
    if (t - antes > 30) { antes = t; svg.innerHTML = figura(ej, fase(t), true); }
    id = requestAnimationFrame(paso);
  };
  id = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(id);
}

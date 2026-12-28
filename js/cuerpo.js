// Mapa del cuerpo por delante y por detrás. Dibujo propio: cada mitad derecha se refleja.
// El calor va de 0 (apagado) a 1 (el color del músculo, entero).
import { GRUPOS } from './datos.js';

const SILUETA = 'M100 50 L110 51 C110 66 118 73 139 77 C158 77 170 91 169 109 C173 123 176 139 174 154 C182 170 184 192 180 212 C185 221 186 236 181 245 C175 249 169 241 168 231 C167 225 167 219 167 213 C159 196 151 180 151 160 C147 148 145 134 144 119 C141 135 136 150 134 166 C134 180 140 191 142 206 C152 228 154 268 146 302 C144 311 144 318 145 326 C148 347 143 371 136 393 C135 403 137 410 143 419 C146 427 140 430 130 430 L116 430 C112 424 116 412 117 402 C112 384 105 364 106 344 C106 332 109 322 108 312 C104 290 101 250 101 226 L100 226 Z';

const DELANTE = [
  ['trapecio', 'M110 60 C112 69 121 75 136 79 L113 84 C108 79 108 69 110 60Z'],
  ['pecho', 'M101.5 91 C111 83 129 82 141 88 C145 98 143 111 133 119 C122 126 108 125 101.5 118Z'],
  ['delt-frontal', 'M138 81 C149 80 154 88 155 97 C155 106 151 113 147 117 C147 106 147 96 143 88Z'],
  ['delt-lateral', 'M145 79 C159 79 168 91 167 106 C167 114 164 119 160 123 C161 111 159 98 156 91 C154 85 150 81 145 79Z'],
  ['biceps', 'M149 120 C152 113 158 118 162 125 C168 135 169 148 165 157 C159 158 153 151 150 141 C147 133 146 126 149 120Z'],
  ['triceps', 'M166 116 C172 127 174 142 170 154 C168.500 146 170 132 164.500 122Z'],
  ['antebrazo', 'M154 161 C159 164 168 163 173 158 C180 171 181 190 178 211 L169.500 212 C163 197 155 180 154 161Z'],
  ['abdomen', 'M101.500 129 C107 128 114 128 117 130 C118 135 118 139 117 143 L101.500 143Z'],
  ['abdomen', 'M101.500 145.500 L117 145.500 C118 151 118 156 117 160 L101.500 160Z'],
  ['abdomen', 'M101.500 162.500 L117 162.500 C118 168 118 173 118 177 L101.500 177Z'],
  ['abdomen', 'M101.500 179.500 L118.500 179.500 C119 190 115 206 104 217 L101.500 218Z'],
  ['oblicuos', 'M120 129 C128 127 135 123 139 119 C138 137 133 152 131.500 166 C131.500 178 134 186 137 195 L122 208 C120 190 119.500 158 120 129Z'],
  ['aductor', 'M103 222 C109 223 116 218 121 213 C114 230 112 246 111 263 C106 252 103 238 103 222Z'],
  ['cuadriceps', 'M138.500 203 C149 226 151 264 143 300 C140 307 135 305 133 298 C137 270 137 238 129 213Z'],
  ['cuadriceps', 'M126.500 214 C135 236 135 272 130 300 C122 297 117 272 116 249 C117 237 120 223 126.500 214Z'],
  ['cuadriceps', 'M114 263 C117 281 122 297 127 304 C123 315 114 314 111 307 C109 293 110 275 114 263Z'],
  ['gemelo', 'M111.500 328 C107 344 108 362 114 380 C117 366 118 346 116 330Z'],
  ['gemelo', 'M133 326 C143 344 142 368 134 390 C129 370 127 346 129 329Z'],
];

const DETRAS = [
  ['trapecio', 'M100.800 56 L109 60 C111 70 122 77 137 80 C124 92 111 112 102 141 L100.800 142Z'],
  ['delt-posterior', 'M140 80 C156 78 168 91 167.500 107 C159 108 149 102 138 91Z'],
  ['dorsal', 'M136 93.500 C145 101 150 105 148 113 C139 115 126 112 117 111 C122 104 128 97 136 93.500Z'],
  ['dorsal', 'M115.500 114 C126 115 139 118 147 116 C146 134 139 151 131 166 C120 163 108 156 103 146 C106 134 110 123 115.500 114Z'],
  ['lumbar', 'M101.200 149 C108 160 118 167 129 169.500 C129 179 131 187 133 194 C121 193 109 197 101.200 204Z'],
  ['triceps', 'M150 109 C153 106 159 109 160 112 C163 126 163 143 162 156 C156 154 152 146 150.500 137 C148 127 148 117 150 109Z'],
  ['triceps', 'M162.500 110.500 C166 109 168 110 169 113 C175 127 175 143 170.500 155 L165 157 C166 142 166 124 162.500 110.500Z'],
  ['antebrazo', 'M154 161 C159 165 168 164 173 159 C180 171 181 190 178 211 L169.500 212 C163 197 155 180 154 161Z'],
  ['gluteo', 'M101.500 208 C111 196 130 196 140 204 C147 218 145 236 135 242 C121 248 106 243 101.500 233Z'],
  ['femoral', 'M106 247 C113 251 120 251 124 249 C128 268 127 288 121 309 C114 307 109 290 107 272Z'],
  ['femoral', 'M127 248.500 C134 247 141 243 145.500 238 C150 260 149 285 141 310 C135 310 131 300 129.500 284 C129.500 270 128.500 259 127 248.500Z'],
  ['gemelo', 'M110 320 C118 318 123 325 124 336 C125 352 122 364 117 373 C110 361 105 340 110 320Z'],
  ['gemelo', 'M127 327 C130 318 140 319 143.500 328 C147 345 142 362 134.500 374 C129 363 126 345 127 327Z'],
];

// Cada músculo se enciende de su color: 0 es apagado y 1, el color entero.
const APAGADO = [44, 74, 87];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const TONO = Object.fromEntries(Object.values(GRUPOS).flatMap((g) => g.musculos.map((m) => [m, rgb(g.color)])));
export function color(calor, m) {
  const x = Math.min(1, Math.max(0, calor || 0)), k = x < 0.03 ? 0 : 0.2 + 0.8 * x;
  return `rgb(${APAGADO.map((c, i) => Math.round(c + (TONO[m][i] - c) * k)).join()})`;
}

const mitad = (piezas, calor) => piezas.map(([m, d]) =>
  `<path d="${d}" fill="${color(calor[m], m)}"${calor[m] > 0.03 ? ' class="arde"' : ''}/>`).join('');

const CABEZA = [
  '<path class="sil" d="M100 6 C115 6 120 18 119 30 C118 44 109 57 100 58 C91 57 82 44 81 30 C80 18 85 6 100 6Z"/>',
  '<path class="sil" d="M100 6 C115 6 120 18 119 31 C118 43 111 53 100 54 C89 53 82 43 81 31 C80 18 85 6 100 6Z"/>',
];
const reflejar = (lado) => `${lado}<g transform="translate(200 0) scale(-1 1)">${lado}</g>`;
const cara = (piezas, calor, dx, detras) => `<g transform="translate(${dx} 0)">${reflejar(`<path class="sil" d="${SILUETA}"/>${mitad(piezas, calor)}`)}${CABEZA[+detras]}</g>`;

// ver: 'ambas' | 'delante' | 'detras'
export function cuerpo(calor, { ver = 'ambas', etiqueta = '' } = {}) {
  const caras = ver === 'ambas' ? cara(DELANTE, calor, -10, false) + cara(DETRAS, calor, 170, true)
    : cara(ver === 'detras' ? DETRAS : DELANTE, calor, 0, ver === 'detras');
  return `<svg class="cuerpo" viewBox="${ver === 'ambas' ? '0 0 360 436' : '10 0 180 436'}" ${etiqueta ? `role="img" aria-label="${etiqueta}"` : 'aria-hidden="true"'}>${caras}</svg>`;
}
export const ladoDe = (musculo) => (DELANTE.some(([m]) => m === musculo) ? 'delante' : 'detras');

// Un trozo del cuerpo muy de cerca, para los botones grandes de cada músculo.
const CORTES = {
  pecho: [0, '44 56 112 112'], espalda: [1, '32 58 136 136'], hombro: [0, '94 46 88 88'], biceps: [0, '124 100 66 66'],
  triceps: [1, '126 96 66 66'], pierna: [0, '44 202 112 112'], abdomen: [0, '50 118 100 100'],
};
export function zona(grupo) {
  const [detras, caja] = CORTES[grupo], suyos = GRUPOS[grupo].musculos;
  const lado = `<path class="zs" d="${SILUETA}"/>${(detras ? DETRAS : DELANTE).map(([m, d]) => `<path class="${suyos.includes(m) ? 'z1' : 'z0'}" d="${d}"/>`).join('')}`;
  return `<svg class="zona-c" viewBox="${caja}" aria-hidden="true">${reflejar(lado)}${CABEZA[detras].replace('sil', 'zs')}</svg>`;
}

'use strict';
// Fire Flask (BA, 2026-12-23; the old picture kept). A lane of lit windows by night, close on one foe. The amber flask has come down on the front of its hood and burst: neck and cork spin off, thick pieces of the belly fly out
// -> the oil in it splashes over the crown, runs down the cloth and is alight -> the foe throws up a hand, its axe still raised behind. Layers: lane -> foe -> oil on the hood -> flask's back, oil, front pieces -> fire off the crown -> drops of fire.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), PV = require('../parts_pv'), M4 = require('../parts_al4'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_fire', { land: [600, 210] }), lit = '#ffc07a', r = Z.rng(8);
  M4.lay(C, () => require('../parts_bm3').washAlley(C, { seed: 8 }), { flip: true, wash: ['#0c0e1a', 0.5], pool: [610, 200, 380, '#ff9a48', 0.42], dim: 0.55, soften: 1.6 });
  PV.halo(C, [640, 190], 380, 0.8, '#ff9a40');
  const M = Z.foe(C, [752, 1262], 1070, { k: 1.42, face: -1, bend: [0, 0, 0, 0, -14], head: -6, L: [560, 60], lit, glow: 0.34, eyes: 'wide', seed: 6, shadow: false, back: { s: -0.7, el: [1016, 490], wr: [1004, 312], a: -98, kind: 'axe', L: 160, side: -1, W: 62 }, armN: [[470, 640], [404, 452], { hand: 'open', a: -4, s: 1.02 }] });
  // the hood's own top edge, measured off a render
  const o = [[635, 272], [650, 237], [672, 205], [710, 179], [750, 152], [785, 132], [805, 134], [825, 162], [838, 222], [841, 292]], top = [790, 131], crown = x => { for (let i = 1; i < o.length; i++) if (x <= o[i][0]) return o[i - 1][1] + (o[i][1] - o[i - 1][1]) * Math.max(0, x - o[i - 1][0]) / (o[i][0] - o[i - 1][0]); return 292; };
  const T = (p, a, l, w, b, sd) => A2.tongue(p, a, l, w, b, sd), S = [694, crown(694)], cr = (x, d = 0) => [x, crown(x) + d];
  // the oil on the hood: one sheet over the crown from the strike, runs of unlike length down the cloth, none across the eyes
  A3.hoodClip(C, M, () => { const D = q => smooth(q, true, 0.8); A3.wetMass(C, [D([[640, S[1] - 40], [700, S[1] - 70], [800, top[1] - 30], [850, top[1] + 40], [852, top[1] + 120], [838, top[1] + 112], [820, top[1] + 74], [794, top[1] + 92], [770, top[1] + 66], [744, S[1] + 34], [722, S[1] + 22], [706, S[1] + 30], [684, S[1] + 14], [662, S[1] + 34]]), A3.drip([782, top[1] + 70], 120, 9), A3.drip([746, S[1] + 22], 74, 7, 2), A3.drip([822, top[1] + 80], 170, 10, 4), A3.drip([850, top[1] + 100], 90, 7)], { body: '#e8821c', low: '#a8480c', lite: '#fff0b0', deep: '#4a1a04', seed: 5, gloss: 1.1 }); });
  // the fire off the crown, behind the flask's pieces
  PV.halo(C, [770, 130], 230, 0.7, '#ffa848');
  const lk = [[706, 100, 20, -104, 16], [736, 150, 26, -96, -16], [766, 176, 30, -88, 18], [798, 150, 27, -80, -18], [826, 120, 22, -70, 16], [838, 84, 16, -60, -14]];
  A2.tornFire(C, [A.ribD([[690, S[1] + 4], cr(724, 4), cr(766, 6), cr(806, 6), [836, 210], [842, 270]], [14, 24, 28, 26, 20, 8], 50, 0.3, 5), ...lk.map(([x, l, w, a, b], k) => T(cr(x, 8), a, l, w, b, k + 3)), T([842, 262], -66, 80, 15, 16, 9), T([846, 300], -74, 60, 12, -14, 4)], [], { seed: 7, warp: 26, r: [6, 14, 26], eat: 0.5, glow: 0.5 });
  // pieces thrown out behind it, up and to the sides, none before the face
  const sh = (x, y, a, z, v) => A.bottleShard(C, [x, y], a, z, { v, tint: '#d8801c', dark: '#4a1e04', lite: '#ffe8a0' }); for (const e of [[540, 178, 200, 46, 0], [668, 26, 20, 40, 1], [500, 104, 120, 32, 2], [588, 236, 60, 34, 3], [616, 20, -40, 26, 4]]) sh(...e);
  // the flask: amber glass, its belly broken open on the hood, neck and cork kicked back up the way it came
  const k = 1.42, prof = [[0, 38], [8, 50], [36, 58], [64, 52], [86, 32], [98, 15], [124, 13], [134, 16]].map(([h, q]) => [h * k, q * k]), dir = [0.78, 0.62], an = Math.atan2(-dir[0], dir[1]) / Z.D2, r0 = C.r, NB = 48; let bi = 0;
  const bk = { h: 44 * k, n: NB, get amp() { const t = bi / NB, y = 12 * Math.sin(t * 5.2 + 0.7) + 6 * Math.sin(t * 12.3 + 2) + 20 * Math.exp(-Math.pow((t - 0.62) / 0.07, 2)) - 11 * Math.exp(-Math.pow((t - 0.36) / 0.05, 2)); return y * (bi++ % 2 ? -1 : 1); } }; C.r = () => 1;
  A.glassVessel(C, [S[0] + 6, S[1] - 6], an, prof, { brk: bk, cork: '#a87a4a', tint: '#ffb040', far: '#7a3c0a', rimDark: '#4a2004', inside: C2 => C2.raw(`<path d="M-120,${f(-76 * k)}Q0,${f(-88 * k)} 120,${f(-76 * k)}L120,60L-120,60Z" fill="${C.rad('#ffd880', '#d0600e', 0.4, 0.6, 0.8)}"/>`) }); C.r = r0;
  // the oil out of the break: thrown forward along the crown and out to the sides in thin torn tongues, all from one place
  const R1 = A.ribD, c = [S[0] - 16, S[1] - 20];
  A3.wetMass(C, [smooth([[c[0] - 40, c[1] + 22], [c[0] - 30, c[1] - 12], [c[0] - 4, c[1] - 44], [c[0] + 26, c[1] - 58], [c[0] + 62, c[1] - 52], [c[0] + 98, c[1] - 42], [c[0] + 112, c[1] - 26], [c[0] + 70, c[1] - 12], [c[0] + 34, c[1] + 12], [c[0] + 4, c[1] + 26], [c[0] - 22, c[1] + 40]], true, 0.8), A3.drip([c[0] - 22, c[1] + 32], 34, 6, -4)], { body: '#f0901e', low: '#c8600e', lite: '#fff6c8', deep: '#6a2a08', tear: 9, seed: 8, r: 6, edge: 1.4 });
  for (const [x, y, z] of [[-74, 44, 7], [-92, 70, 5], [-60, 82, 4], [30, -92, 7], [66, -104, 5], [-6, -84, 5]]) C.raw(`<path d="${smooth([[c[0] + x - z * 1.3, c[1] + y], [c[0] + x, c[1] + y - z * 0.8], [c[0] + x + z * 1.2, c[1] + y - z * 0.2], [c[0] + x, c[1] + y + z * 0.9]], true, 0.9)}" fill="#ffb040" stroke="#5a2206" stroke-width="2.6"/>`); void R1;
  A2.tornFire(C, [T([c[0] + 6, c[1] - 8], -96, 92, 15, 16, 4), T([c[0] + 34, c[1] - 22], -84, 120, 19, -16, 6), T([c[0] - 14, c[1] + 8], -110, 68, 13, 14, 8), T([c[0] + 70, c[1] - 30], -76, 90, 16, 12, 5), T([c[0] + 98, c[1] - 26], -66, 60, 12, 12, 5)], [], { seed: 11, warp: 18, r: [4, 10, 18], eat: 0.4, glow: 0.4 });
  // burning drops falling clear of the face and the hand
  for (const [x, y, z] of [[572, 330, 6], [524, 226, 6], [606, 420, 5], [500, 268, 5], [900, 236, 6], [884, 420, 5]]) A.fireDrop(C, [x, y], z, [0, 1], 34);
  void A; void A2; void A3; void r; void f; void smooth; void INK; return C.svg(); };

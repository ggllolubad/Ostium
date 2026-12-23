'use strict';
// Plague Flask (AA, 2026-12-23). A stone bridge over a town canal, dawn fog. From the quay at the left he has thrown (arm still out, hand open) -> the big green flask has just burst on the breast of the middle foe of three ->
// its green mist rolls off to both sides, thickest on the middle one, over the foe on its left and the foe on its right. Layers: houses, water -> bridge -> mist behind -> foes -> mist before them -> flask -> quay, him.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), PV = require('../parts_pv'), F9 = require('../parts_fix9'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const P = [742, 262], C = hy.card('al_plague_flask', { land: P }), lit = '#f0e0b0', L = [420, 60], r = Z.rng(8), fog = '#cdbf9c';
  Z.sky(C, 330, ['#8a968e', '#c4bc9c', '#f4dca4'], { cl: '#fff0cc', op: 0.35, seed: 9 }); PV.halo(C, [430, 210], 330, 0.75, '#fff0c0');
  [[-30, 96, 210, 3], [70, 84, 250, 5], [158, 100, 226, 8], [262, 80, 190, 2], [348, 92, 232, 6], [444, 86, 206, 9], [534, 100, 240, 4], [638, 84, 216, 7], [726, 96, 250, 12], [826, 88, 222, 14], [918, 100, 244, 11], [1022, 110, 214, 16]].forEach(([x, w, h, s], i) => Z.canalHouse(C, x, w, 352, h, { k: 0.3, fog, seed: s, step: i % 3 !== 1, col: ['#7a4a38', '#8a6a48', '#5e4a40'][i % 3], lit: 0.05 }));
  Z.waves(C, 350, 640, { base: ['#b8ac8a', '#2e342c'], cold: '#d8ccaa', lights: [[430, 380, 360, '#fff0c0', 0.8]], n: 420, seed: 4 });
  C.raw(`<rect x="-10" y="300" width="1140" height="110" fill="${fog}" opacity="0.5" ${Z.blur(C, 22)}/>`);
  // the bridge: a low hump on one wide arch, its kerb on the far side, its stones on ours
  const T = x => 492 - 24 * Math.cos((x - 740) / 560 * 1.5), xs = Array.from({ length: 21 }, (_, i) => 330 + i * 41), up = xs.map(x => [x, T(x) - 58]), lo = xs.map(x => [x, T(x)]);
  C.raw(`<path d="${smooth(up.map(([x, y]) => [x, y - 24]), false)}L${up[20].map(f)}${up.slice().reverse().map(p => 'L' + p.map(f)).join('')}Z" fill="#8a7e66" stroke="${INK}" stroke-width="4"/>`); for (let i = 0; i < 20; i += 2) Z.line(C, [[up[i][0], up[i][1] - 22], up[i]], 2.4, '#2a241a', 0.7);
  Z.line(C, up.map(([x, y]) => [x, y - 25]), 12, INK); Z.line(C, up.map(([x, y]) => [x, y - 26]), 7, '#b8aa88');
  C.raw(`<path d="${smooth(up, false)}L${lo[20].map(f)}${lo.slice().reverse().map(p => 'L' + p.map(f)).join('')}Z" fill="${Z.lin(C, [330, 0], [1150, 0], [[0, '#b8a884'], [0.5, '#8e8266'], [1, '#5e5644']])}" stroke="${INK}" stroke-width="4"/>`);
  for (let j = 1; j < 4; j++) Z.line(C, xs.map(x => [x, T(x) - 58 + j * j * 3.8 + j * 6]), 1.8, '#2e281c', 0.6); for (let i = 0; i < 44; i++) { const j = i % 4, y0 = [0, 9.8, 27, 52][j], y1 = [9.8, 27, 52, 58][j], x = 340 + (i / 44) * 800 + r() * 12; C.raw(`<path d="M${f(x)},${f(T(x) - 58 + y0)}L${f(x + (x - 700) * 0.03)},${f(T(x) - 58 + y1)}" stroke="#2e281c" stroke-width="1.8" opacity="0.6"/>`); }
  { const w = 262, sp = 640, ar = Array.from({ length: 25 }, (_, i) => { const a = Math.PI * i / 24; return [740 - Math.cos(a) * w, sp - Math.sin(a) * 112]; }); C.raw(`<path d="${smooth(lo, false)}L1150,640${ar.slice().reverse().map(p => 'L' + p.map(f)).join('')}L330,640Z" fill="${Z.lin(C, [330, 0], [1150, 0], [[0, '#988a6c'], [0.6, '#6c614c'], [1, '#463e30']])}" stroke="${INK}" stroke-width="4"/>`);
    for (let i = 0; i <= 24; i += 2) { const p = ar[i], q = [740 + (p[0] - 740) * 1.1, sp + (p[1] - sp) * 1.26]; Z.line(C, [p, q], 2.6, '#241e14', 0.8); } Z.line(C, ar.map(p => [740 + (p[0] - 740) * 1.1, sp + (p[1] - sp) * 1.26]), 2.6, '#241e14', 0.8); Z.line(C, lo.map(([x, y]) => [x, y + 2]), 11, INK); Z.line(C, lo, 6, '#d0c09a'); }
  // the mist, its far part: two rolling banks away from the middle one
  const g = { body: '#8aa83a', shade: '#33461a', lite: '#e6f49c' }, S = q => smooth(q, true, 0.9);
  PV.halo(C, P, 260, 0.6, '#b8dc60');
  F9.softly(C, 5, 0.9, P, () => A3.gasMass(C, [S([[742, 210], [650, 190], [560, 230], [480, 300], [430, 390], [470, 440], [620, 440], [742, 430], [880, 440], [1010, 436], [1090, 392], [1060, 300], [970, 226], [850, 186]])], { ...g, seed: 7, op: 0.85, tear: 60, thin: 0.46 }));
  // three foes in three attitudes
  Z.foe(C, [560, 470], 316, { k: 0.45, face: 1, bend: [-10, -8, -4, 4, 14], head: 16, L, lit, eyes: 'wide', seed: 5, back: { sh: [530, 252], el: [496, 226], wr: [490, 160], a: -98, kind: 'cleaver', side: 1 }, armN: [[610, 322], [630, 274], { hand: 'open', a: -10 }] });
  Z.foe(C, [976, 468], 322, { k: 0.46, face: -1, bend: [16, 14, 12, 14, 12], head: -12, L, lit, eyes: 'wide', seed: 9, back: { sh: [1008, 246], el: [1048, 226], wr: [1066, 160], a: -76, kind: 'axe', L: 64, side: -1 }, armN: [[926, 318], [918, 248], { hand: 'open', flip: true }] });
  Z.swordArm(C, [738, 254], [688, 254], [668, 188], 0.5, -104, 104, { rim: lit });
  Z.foe(C, [748, 486], 356, { k: 0.5, face: -1, bend: [-14, -8, 6, 20, 34], head: -22, L, lit, eyes: 'wide', seed: 4, armN: [[842, 316], [862, 262], { hand: 'open', a: 10 }] });
  // the mist before them: thick round the middle one's robe, thinning outward, under the hoods of the other two
  const mist = (q, o) => F9.softly(C, 1.2, 1, [236, 300], () => A3.gasMass(C, q.map(S), { ...g, op: 1, ...o }));
  mist([[[742, 372], [690, 330], [630, 330], [590, 356], [540, 350], [500, 372], [452, 372], [408, 410], [398, 456], [440, 486], [540, 482], [620, 496], [700, 490], [742, 470]], [[590, 372], [556, 330], [520, 322], [486, 344], [500, 384], [560, 392]]], { seed: 14, tear: 40, thin: 0.5 });
  mist([[[742, 376], [800, 334], [850, 344], [890, 366], [940, 348], [986, 366], [1040, 362], [1096, 398], [1112, 450], [1070, 484], [960, 480], [880, 494], [790, 492], [742, 474]], [[900, 380], [926, 326], [966, 316], [1000, 340], [992, 386], [940, 396]]], { seed: 21, tear: 40, thin: 0.5 });
  mist([[[690, 330], [724, 306], [764, 312], [802, 336], [820, 392], [812, 450], [840, 500], [742, 512], [660, 500], [676, 440], [664, 384]]], { seed: 9, tear: 34, thin: 0.5 });
  // the flask, going to pieces against its breast
  Z.flaskBurst(C, P, 46, { na: -96, seed: 6, tint: '#5c9a3a', fn: () => { PV.halo(C, P, 46, 0.9, '#e8ff9c'); A.gobs(C, Array.from({ length: 30 }, () => { const a = r() * 6.28, d = 20 + r() * r() * 120; return [P[0] + Math.cos(a) * d, P[1] + Math.sin(a) * d * 0.8, 3 + r() * 6, a, 1.4]; }), { body: '#8ab83a', lite: '#f0ffb0', deep: '#2e4a10' }); } });
  // the quay, and him on it
  const qy = [[-20, 548], [330, 538], [392, 566], [404, 640], [-20, 640]]; Z.poly(C, qy, Z.lin(C, [0, 540], [0, 640], [[0, '#a89a78'], [1, '#6a604a']]), 5); for (const [a, b] of [[[-20, 578], [396, 586]], [[110, 545], [70, 640]], [[250, 540], [246, 640]]]) Z.line(C, [a, b], 2.6, '#2e281c', 0.7);
  const R = Z.al(C, { torso: 26, head: -12, thigh_n: 26, shin_n: 4, thigh_f: -44, shin_f: 34 }, { foot: [146, 594], scale: 0.82, lit: { dx: -6, dy: 4, rim: lit } }, { f: { to: [418, 262], hand: 'open', front: true, turn: 14 }, n: { to: [78, 372], hand: 'fist' } });
  R.put();
  return C.svg(); };

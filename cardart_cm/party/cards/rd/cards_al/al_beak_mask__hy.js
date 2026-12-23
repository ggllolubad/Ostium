'use strict';
// Beak Mask (AR, 2026-12-23; the old picture kept). A house shut up for the plague: a boarded window with thin day between the boards, a stripped cot. The plaguewright settles his mask before he goes in to the sick: his gloved hand is under the beak,
// fingers up round its far side, thumb on the near -> pressed, it sheds the dry herbs it is stuffed with from its tip. Anchors: the beak's underside, the elbow of his near arm. Layers: room -> him -> gauntlet and hand from his elbow -> herbs.
const K = require('../r2kit'), A = require('../parts_al'), M4 = require('../parts_al4'), PV = require('../parts_pv'), Z = require('../parts_al6'), AR = require('../parts_alr'), Y = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_beak_mask', { land: [760, 240] }), r = Z.rng(5), D = Math.PI / 180;
  const c = AR.chamber(C, { v: [640, 240], H: 1.4, zb: 3.8, hw: 3.3, h: 2.8, wall: 'plaster', col: '#8a8a70', timber: '#4a3c2c', floor: 'boards', fcol: '#5c503c', ccol: '#463626', L: [1.1, 1.9, 2.8], R: 6, warm: '#e8f0b0', cold: '#0a0c0a', amb: 0.2, seed: 31, spill: 0.1, wins: [{ x: 1.05, y: 1.05, w: 1.05, h: 1.15, sky: ['#dce8c4', '#f6f4cc'], bars: [1, 1], glow: 260 }] });
  // boards nailed over the window, askew, day in the slits
  for (const [y, a, w] of [[1.12, 2, 1.5], [1.36, -3, 1.42], [1.61, 1.5, 1.55], [1.86, -2, 1.46], [2.08, 3, 1.5]]) { const p = c.P(1.05, y, 3.7), s = c.s(3.7), h = 0.2 * s, l = w * s; C.raw(`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${a})"><rect x="${f(-l / 2)}" y="${f(-h / 2)}" width="${f(l)}" height="${f(h)}" fill="${Z.lin(C, [0, -h / 2], [0, h / 2], [[0, '#8a7450'], [0.3, '#5e4c34'], [1, '#2e2418']])}" stroke="${INK}" stroke-width="4"/><path d="M${f(-l / 2 + 8)},${f(-h * 0.1)}q${f(l / 2)},4 ${f(l - 16)},-2M${f(-l / 2 + 20)},${f(h * 0.2)}h${f(l * 0.4)}" stroke="#1c140c" stroke-width="2" fill="none" opacity="0.7"/>${[-1, 1].map(q => `<circle cx="${f(q * (l / 2 - 12))}" cy="0" r="3.6" fill="#1a1612" stroke="#a09878" stroke-width="1.4"/>`).join('')}</g>`); }
  A.cot(C, 830, 1140, 520, { k: 1.05, seed: 4 });
  // him
  const o = { cls: 'alchemist_plaguewright', scale: 1.7, hide: ['flask', 'cane', 'upperarm_f', 'forearm_f', 'hand_f'], at: [400, 670] }, base = { newRest: true, torso: 4, head: 10 }, P = [600, 312];
  const bn = A.reach(C, base, 'n', P, o, { ua: [-180, 180, 5], fa: [-150, 150, 5] }), o2 = Object.assign({}, o, { hide: [...o.hide, 'hand_n', 'forearm_n'] }), R = A.hero(C, bn.pose, o2); R.put(); const el = R.J('forearm_n');
  // his coat sleeve: upper arm out from under the cape, round the elbow, forearm to the gauntlet: one piece, inked once round both
  // (between collar and glove: his own coat in shadow)
  C.raw(`<path d="${smooth([[486, 300], [520, 262], [566, 262], [590, 290], [566, 336], [520, 366], [480, 350]], true, 0.6)}" fill="#141214"/>`);
  { const sh = R.J('upperarm_n'), s0 = [sh[0] + 62, sh[1] + 74], e = [el[0] + (P[0] - el[0]) * 0.52, el[1] + (P[1] - el[1]) * 0.52]; Y.greatSleeve(C, [[s0[0] - 40, s0[1] - 44], s0, [(s0[0] + el[0]) / 2 - 3, (s0[1] + el[1]) / 2 + 4], [el[0], el[1] + 3], [(el[0] + e[0]) / 2 + 3, (el[1] + e[1]) / 2], e], [40, 50, 49, 47, 43, 38]); }
  const wr = [P[0] - 26, P[1] + 22], a = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
  M4.gloveOut(C, el, [P[0], P[1]], { hand: 'clasp', span: 1.75, k: 1.75, cut: 0.42, s: 30, lit: { dx: 3, dy: 3, rim: '#8a8468' } }); void a; void wr;
  // the herbs: a loose sift out of the beak's end, spreading as it falls; leaf, straw, lavender crumbs, a few sprigs
  const tip = [692, 316], cols = ['#8a8a4a', '#a89a5a', '#6e7a40', '#c8b870', '#7a6a3a', '#a49ac0'];
  PV.halo(C, [tip[0] + 6, tip[1] + 40], 80, 0.4, '#d8d090'); for (let i = 0; i < 70; i++) { const t = Math.pow(r(), 0.8), x = tip[0] - 4 + (r() - 0.45) * (12 + t * 90), y = tip[1] + 4 + t * 270, k = 0.7 + r() * 1.0; C.raw(`<g transform="translate(${f(x)},${f(y)}) rotate(${f(r() * 360)}) scale(${f(k)})"><path d="M-7,0C-4,-5 4,-6 8,-1C5,3 -2,5 -7,0Z" fill="${cols[i % 6]}" stroke="${INK}" stroke-width="${f(1.5 / k)}"/><path d="M-6,0L7,-1" stroke="#20180c" stroke-width="${f(0.9 / k)}" opacity="0.6"/></g>`); }
  for (const [x, y, t, k] of [[704, 380, 50, 1.3], [672, 470, -30, 1.15], [742, 540, 110, 1.2]]) C.raw(`<g transform="translate(${x},${y}) rotate(${t}) scale(${k})"><path d="M0,0L26,2" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M0,0L26,2" stroke="#9a8a50" stroke-width="2"/>${[[7, -1], [13, 1], [19, -1]].map(([q, s]) => `<path d="M${q},1C${q + 2},${1 + s * 9} ${q + 10},${1 + s * 10} ${q + 12},${1 + s * 4}C${q + 8},${1 + s * 2} ${q + 4},${1 + s} ${q},1Z" fill="#7e9048" stroke="${INK}" stroke-width="1.6"/>`).join('')}</g>`);
  void D; return C.svg(); };

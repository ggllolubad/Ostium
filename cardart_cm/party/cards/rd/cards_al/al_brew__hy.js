'use strict';
// Brew (B+ pass 2026-12-22). A kitchen cellar hung with drying herbs. A black cauldron stands on its trivet over a low fire on the bench; behind it
// he dips the ladle and fills a row of flasks -> the first is filling, two are full, corked and glowing, one waits empty.
// Layers: cellar -> him -> bench -> fire, trivet, cauldron -> brew -> flasks -> ladle -> pour -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), BW = require('../parts_bw'), A2 = require('../parts_al2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_brew', { land: [560, 330] }); A2.herbCellar(C); const r = PV.rng11(5), LQ = '#e07a22', c = [470, 512]; PV.halo(C, [c[0], 420], 380, 0.45, '#ff9a40');
  const o = { at: [250, 520], scale: 1.22, hide: ['flask'] }, gN = [470, 262], gF = [428, 330], R = A.fig(C, { torso: 12, head: 10 }, o, { n: gN, f: gF }); PV.log('al_brew', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} sh ${R.J('upperarm_n').map(Math.round)} ${R.J('upperarm_f').map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 8, dy: 3, rim: '#ffb870' });
  BW.plankBench(C, 486, 574, { L: [470, 440], lit: '#ffcf90' });
  // the low fire in its clay tray, the trivet, the pot
  A2.shadow(C, c[0], 540, 190, 18, 0.7); A.lathe(C, [c[0], 548], [[0, 118], [10, 134], [20, 138]], { e: 0.16, col: '#8a5a3c', dark: '#20100a', lite: '#ffb070', top: 'open', inside: '#2a1008', w: 4 }); PV.coalBed(C, [c[0], 530], 236, 26, { seed: 4, size: 15 });
  A2.fireBody(C, Array.from({ length: 13 }, (_, i) => A2.tongue([c[0] - 96 + i * 16, 534], -90 + (r() - 0.5) * 34, 34 + r() * 44, 8 + r() * 5, (i % 2 ? 1 : -1) * (20 + r() * 24), i)), { seed: 6, r: [2.6, 6, 10], warp: 8, glow: 0.5 });
  const IR = { col: '#3e3a38', dark: '#0c0a09', lite: '#b89478', w: 4, lx: 1, bounce: '#ff8a30', kb: 0.7 }; for (const [x, y] of [[-112, 548], [112, 548]]) A.tube(C, [[c[0] + x * 0.8, 462], [c[0] + x * 1.02, y]], 12, 10, IR);
  const v = A.lathe(C, [c[0], 484], [[0, 60], [14, 92], [52, 116], [96, 112], [128, 94], [138, 98], [146, 106], [152, 104]], Object.assign({ e: 0.27, top: 'open', inside: '#160a05' }, IR)); A.tube(C, [[c[0] + 120, 548 - 84], [c[0] + 10, 498], [c[0] - 120, 548 - 84]], 9, 9, IR); A.tube(C, [[c[0] + 10, 498], [c[0] + 14, 566]], 12, 10, IR); A.seam(C, v, 112, { nr: 0 });
  { const t = v.top; C.raw(`<ellipse cx="${t.c[0]}" cy="${t.c[1] + 7}" rx="92" ry="20" fill="${LQ}" stroke="#4a1c06" stroke-width="3"/><ellipse cx="${t.c[0] - 16}" cy="${t.c[1] + 4}" rx="56" ry="10" fill="#ffc860" opacity="0.75" filter="url(#soft)"/>`); for (const [x, y, z] of [[-50, 10, 7], [-28, 2, 4.4], [22, 12, 8], [46, 5, 5], [2, 6, 4]]) C.raw(`<path d="M${t.c[0] + x - z},${t.c[1] + y}a${z},${z * 0.9} 0 0 1 ${2 * z},0" fill="#ffb84a" stroke="#6a2c08" stroke-width="2"/>`); }
  A.softGas(C, [[c[0] + 20, 326], [c[0] + 36, 260], [c[0] + 8, 190], [c[0] + 40, 120]], 30, 62, { seed: 6, n: 12, body: '#c8a888', shade: '#6a5040', lite: '#fff0dc', op: 0.34, curls: 3 });
  // the flasks
  const X = [712, 822, 924, 1024], FB = 552; for (const x of X) A2.shadow(C, x + 8, FB + 2, 50, 9, 0.6);
  for (const [i, x] of X.entries()) { if (i === 1 || i === 2) PV.halo(C, [x, FB - 60], 90, 0.45, '#ff9a30'); A2.bigFlask(C, [x, FB], 0, i === 0 ? 1.62 : [0, 1.5, 1.62, 1.46][i], i === 3 ? '#8a9a94' : LQ, { shape: [0, 1, 0, 1][i], level: i === 0 ? 0.62 : i === 3 ? 0 : 1.05, cork: i === 1 || i === 2 ? '#a87a4a' : null }); }
  // the ladle over the first, and the pour
  const b = [688, 316]; A2.ladle(C, [gN[0] - 40, gN[1] - 8], b, 38, 1.05, LQ); A2.pourRun(C, [b[0] + 27, b[1] + 24], [X[0], FB - 90], 8, { body: LQ, seed: 4, sag: 4, brk: 0.86 });
  R.top(['hand_n']);
  return C.svg();
};

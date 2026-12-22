'use strict';
// Superheat (B+ pass 2026-12-22). A glassblower's shop, the furnace open behind him. In long tongs he holds out a round flask straight from the fire, its brew boiling white -> he keeps it a hand's breadth from the foe ->
// on that side the robe browns, chars and smokes, its edge crawling with sparks; the foe bends away from it. Layers: shop -> foe -> char -> him -> flask, tongs -> steam -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { line } = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_superheat', { land: [470, 330] }); A3.glassHouse(C); const B = [468, 336], Rb = 66, lit = '#ffb868', r = PV.rng11(5); PV.halo(C, B, 420, 0.5, '#ffa850');
  const o = { at: [856, 356], scale: 0.98, mirror: true, hide: ['flask'] }, h = [664, 216], R = A.fig(C, { torso: 8, head: 4, thigh_n: 10, shin_n: 6, thigh_f: -16, shin_f: 10 }, o, { f: h, n: [752, 196] }); PV.log('al_super', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`);
  const M = E3.stand(C, [196, 600], 1.04, { bend: [70, 34, -6, -42, -54], dy: [0, 2, 8, 18, 22], face: 1, head: -14, L: B, lit, eyes: 'wide', seed: 5, glow: 0.46, nearTop: true, near: { el: [-130, -150], wr: [-150, -50], hand: 'open', sh: [-72, -232] }, far: { el: [40, -330], wr: [96, -420], hand: 'open', sh: [20, -240] } });
  // the side toward the flask: scorched, holed, creeping with sparks
  const ed = [26, 23, 20, 17, 14, 11, 8].map(i => M.at(i, 0.8)); A.clipTo(C, M.outline, () => { const d = [...[25, 21, 17, 13, 9, 5].map(i => M.at(i, 1.15)), ...[6, 9, 12, 15, 18, 21, 24].map((i, k) => M.at(i, k % 2 ? 0.34 : 0.08))]; C.raw(`<path d="${smooth(d, true, 0.6)}" fill="#5a3018" opacity="0.6" filter="url(#soft)"/>`); });
  A.burntCloth(C, [[...M.at(20, 0.62), 26, 34, 12], [...M.at(14.5, 0.5), 17, 22, -10], [...M.at(11, 0.84), 20, 26, 8]], { seed: 6, under: '#5a3a20' });
  for (const [q, w, sd] of [[[M.at(21, 0.8), [M.at(21, 0.8)[0] + 34, M.at(21, 0.8)[1] - 60], [M.at(21, 0.8)[0] + 14, M.at(21, 0.8)[1] - 130]], 26, 3], [[M.at(12, 0.9), [M.at(12, 0.9)[0] + 44, M.at(12, 0.9)[1] - 50], [M.at(12, 0.9)[0] + 40, M.at(12, 0.9)[1] - 120]], 20, 7]]) A3.gasMass(C, [A.ribD(q, [6, w, w * 0.8, 3], 30, 0.3, sd)], { body: '#8c7e70', shade: '#2e2620', lite: '#f0d8b4', seed: sd, tear: 18, thin: 0.46, deep: 9, fx: 0.014, fy: 0.018, op: 0.8 });
  for (let i = 0; i < 44; i++) { const e = M.at(6 + r() * 19, 0.5 + r() * 0.55); C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(1.2 + r() * 2.4)}" fill="${i % 3 ? '#ff8a2c' : '#ffe08a'}"/>`); }
  A2.shadow(C, 856, 600, 150, 14); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffc890' });
  const T = A3.tongFlask(C, h, B, Rb, -72, {}), nk = T.neck; A3.gasMass(C, [A.ribD([nk, [nk[0] + 4, nk[1] - 60], [nk[0] - 34, nk[1] - 120], [nk[0] - 8, nk[1] - 190]], [10, 30, 34, 6], 30, 0.3, 4)], { body: '#e8dcc8', shade: '#8a6a50', lite: '#ffffff', seed: 9, tear: 24, thin: 0.46, deep: 12, fx: 0.012, fy: 0.016, op: 0.85 }); R.top(['hand_f', 'hand_n']);
  return C.svg();
};

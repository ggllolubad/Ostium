'use strict';
// Second Wind (repair 2026-12-21). A frosted field at sunrise, a bare hedge. The duelist was down on one knee; now he comes up under the foe's raised guard with a rising
// thrust, and one long soft white breath curls out of his open mouth in the cold. Anchor: the blade's line into the foe's breast.
// Layers: sky, sun, hedge, field -> foe (weapon still up) -> him -> breath -> blade -> fist -> frosted grass.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), LV = require('../parts_lvd'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_second_wind', { land: [620, 330] }), L = [610, 330], lit = '#ffc890'; U.frostField(C, { sun: L });
  const F = { spine: [[214, 640], [236, 520], [262, 420], [250, 340], [204, 268]], k: 1.2, face: 1, head: -16, L, lit, eyes: 'wide', seed: 6, glow: 0.35 }, M = PV.cloakAt(C, F), g0 = [628, 398], a = 197, q = [Math.cos(a * U.D2), Math.sin(a * U.D2)], X = PV.crossings(M.outline, g0, q), ent = [g0[0] + q[0] * X[0], g0[1] + q[1] * X[0]];
  W.battleAxe(C, [236, 30], [470, 66], { sd: 1, W: 78, lit: '#ffe8d0' }); PV.cloak(C, Object.assign({}, F, { far: { el: [400, 226], wr: [366, 62], hand: 'fist' } })); PV.gripFist(C, [366, 52], [234, 36], 1.1, { col: '#0c0807', rim: '#e0b080' });
  const o = { at: [842, 420], scale: 1.12, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [690, 960], 590); const R = U.fit(C, 'duelist', { torso: 22, head: -20, cape: -30, sash: -14 }, o, { n: g0, f: [964, 300], feet: { n: [704, 556], f: [1004, 548] }, aimN: a }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffd8a8' });
  const h = R.J('head'), hb = LV.headBox(R), P = R.P, lp = LV.headP(R, 0.36, 0.27), mt = [lp[0] - 10, lp[1] + 6]; U.LOG('head ' + h.map(Math.round) + ' box ' + hb.map(Math.round) + ' entry ' + ent.map(Math.round));
  U.rapier(C, g0, a, X[0] + 10, { k: 1.1, wet: [0.7, 1] }); U.rent(C, [[ent[0] - 2, ent[1] - 26], [ent[0] - 8, ent[1] - 4], [ent[0] - 5, ent[1] + 22]], 8, [], { lit, flap: 0, seed: 4 }); U.rapier(C, g0, a, X[0] + 10, { k: 1.1, wet: [0.7, 1] }); for (const [dx, y0, l, w, s] of [[-7, 14, 104, 4.4, 3], [-20, 12, 56, 3.4, -2], [2, 16, 34, 3, 2]]) LV.trickle(C, [0, 0.3, 0.62, 1].map((t, i) => [ent[0] + dx + (i % 2 ? s : 0), ent[1] + y0 + l * t]), w, { col: '#a01c12', lite: '#ff9a80' }); R.top(['hand_n']);
  LV.coldBreath(C, [mt, [mt[0] - 36, mt[1] + 3], [mt[0] - 82, mt[1] - 6], [mt[0] - 126, mt[1] - 30], [mt[0] - 158, mt[1] - 70], [mt[0] - 166, mt[1] - 112]], 5, 40, { op: 0.95 }); U.frostGrass(C);
  return C.svg();
};

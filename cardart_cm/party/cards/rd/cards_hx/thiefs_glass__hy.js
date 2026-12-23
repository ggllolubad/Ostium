'use strict';
// Cutpurse (thiefs_glass; hx-M 2026-12-22). A night fair, lanterns on lines, people going by. She has come up close behind the foe and reached past its hood to hold a little mirror up before its face -> it stares at its own eyes -> her knife, now between her teeth, has gone through the strings at its belt, and the fat purse drops into her open palm behind its back.
// Anchor: the purse over the palm. Layers: fair -> her, far arm -> mirror, fist -> foe, belt, cut strings -> her near arm, palm -> purse -> knife.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), J = require('../parts_hx4'), Z6 = require('../parts_hx6'), Z = require('../parts_hx7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('thiefs_glass', { land: [500, 420] }), lit = '#ffd890'; Z.nightFair(C);
  const s = 1.24, o = { at: [352, 520], scale: s, hide: ['pin', 'poppet', 'hand_n'] }, gf = [690, 278], w = [438, 536], R = U.fit(C, 'hexweaver', { torso: 0, head: 0 }, o, { n: w, f: gf }); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit });
  const m = [730, 190]; Z.handGlass(C, m, 40, 52, 113, 52, () => Z.smallFoe(C, [m[0] - 2, m[1] + 8], 48, -1), { tilt: 6 }); R.top(['hand_f']);
  const M = Y.foe(C, [[606, 700], [604, 580], [602, 462], [598, 358], [590, 290]], 1.08, 1, { L: [940, 160], lit, eyes: 'wide', seed: 5, rimW: 4.4, alw: 3.6, head: 2, shadow: false });
  const b = Z.foeBelt(C, M, 17)[0]; J.up(C, M, [628, 376], [690, 486], [768, 424]);
  const kp = [506, 482]; for (const [x, l, d] of [[8, 26, -5], [30, 20, 5]]) { const q = [b[0] + x, b[1] + 8 + x * 0.12]; U.ropeLine(C, [q, [q[0] + d * 0.3, q[1] + l * 0.5], [q[0] + d, q[1] + l]], 6, { col: '#e8cc98' }); U.frayed(C, [q[0] + d, q[1] + l], 80, 11, 5, 3, '#f4e0b0'); }
  R.top(['upperarm_n', 'forearm_n']); const a = U.ang(R.J('forearm_n'), w); J.palmUp(C, w, a, 0.56, -1); J.wristRag2(C, w, a, 20);
  PV.halo(C, [508, 520], 90, 0.45, '#ffd080'); Z.fatPurse(C, [kp[0], kp[1] + 8], 86, 6, { ends: [[-0.34, -0.3], [0.3, -0.36]] });
  Z.teethKnife(C, J.headAt(R, 0, s, false, 66, -4), 1.1);
  return C.svg();
};

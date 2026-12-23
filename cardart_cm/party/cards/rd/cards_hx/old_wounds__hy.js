'use strict';
// Old Wounds (new picture 2026-12-22). One poor room at night under a hanging lamp. She sits at a trestle table, her arm laid along it, and draws the long bandage off her upper arm with the other hand -> under it are the marks of old battles, healed long ago: the puckered hole of an arrow, one ragged old bite of a beast, a burn; the bite has begun to glow and her eyes rest on it. The bandage falls from her fist to the floor.
// Nothing on the forearm, nothing fresh, no blade. Anchor: the bared upper arm. Layers: room, bed, lamp -> her -> table -> bare arm, scars, last turns -> strip -> her far fist over it.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), H5 = require('../parts_hx5'), L6 = require('../parts_hx6'), HL = require('../parts_hxl'), E6 = require('../parts_el6'), Z = require('../parts_hxt'), N = require('../parts_hxu'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => {
  const C = hy.card('old_wounds', { land: [440, 380] }), lit = '#ffd8a0', L = [880, 150]; Z.poorRoom(C, { L }); PV.halo(C, L, 330, 0.9, '#ffcc80'); H.hangLamp(C, L, 1.25, 20);
  const s = 1.9, o = { at: [262, 596], scale: s, hide: ['pin', 'poppet', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, g = [716, 336], R = U.fit(C, 'hexweaver', { torso: 2, head: 22 }, o, { f: g });
  const sh = R.J('upperarm_n'), el = [sh[0] + 142, sh[1] + 112], wr = [el[0] + 196, el[1] + 50], arm = Z.bareArm(C, R, s, sh, el, wr, { sleeve: 0, w: 1.16, cap: 26, end: 7.8 }), q = arm.at; if (process.env.HXDBG) console.warn('HY sh', sh, 'el', el, 'wr', wr, 'far', R.J('hand_f'), 'fsh', R.J('upperarm_f'), 'head', R.J('head'));
  const FH = () => J.plain(C, () => require('../parts_el3').handFist(C, [g[0] - 14, g[1] + 12], -33, 0.6, { sk: J.SK || '#b8967a', light: 0, side: 1, thumb: 'over' }).draw());   // her far fist, closed on the strip
  J.litClean(C, R, { dx: 5, dy: 4, rim: lit });
  require('../parts_hxz').bentArm(C, [sh[0] + 128, sh[1] + 34], [g[0] - 150, g[1] + 88], [g[0] - 6, g[1] + 6], 1.5, { cuff: 0.3, cords: true }); { const e = [g[0] - 150, g[1] + 88], w2 = [g[0] - 6, g[1] + 6], d = [w2[0] - e[0], w2[1] - e[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], m = [e[0] + d[0] * 0.2, e[1] + d[1] * 0.2]; Z.raggedHem(C, [m[0] + u[1] * 37, m[1] - u[0] * 37], [m[0] - u[1] * 37, m[1] + u[0] * 37], u, 24); } L6.overArm(C, R); FH();
  HL.plankTable(C, 420, 690, wr[1] + 34, 44);
  C.raw(`<ellipse cx="${wr[0] + 34}" cy="${wr[1] + 26}" rx="92" ry="10" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  J.litClean(C, { draw() { arm.put(); N.shawlCap(C, sh, el, s, { cap: 26 }); } }, { dx: 3, dy: 3, rim: '#f0c490' });
  J.plain(C, () => E6.hand6(C, [wr[0] - 2, wr[1] - 1], 12, 0.66, { fade: true, sk: '#b89c80', light: 0, side: 1, fg: { thumb: { d: -26, b: [16] }, index: { d: -6, b: [8, 10] }, middle: { d: 0, b: [8, 10] }, ring: { d: 6, b: [6, 10] }, little: { d: 13, b: [4, 8] } } }).draw());
  Z.burnScar(C, [q(0.15, 0.62), q(0.2, 0.36), q(0.28, 0.42), q(0.33, 0.66), q(0.29, 0.95), q(0.2, 0.97), q(0.14, 0.86)]);
  N.arrowHole(C, q(0.3, -0.66), 13, 4);
  N.biteScar(C, q(0.535, 0.24), 48, 38, { glow: '#c890ff', seed: 5 });
  Z.turns(C, q, [[1.12, 0.03, 0.075], [1.03, -0.05, 0.08]]);
  // the strip: off the arm, across to her fist, through it and down to the floor
  const a0 = q(0.96, -0.86); Z.strip(C, [a0, [a0[0] + 90, a0[1] - 2], [a0[0] + 190, a0[1] - 22], [g[0] - 40, g[1] + 4], [g[0] + 30, g[1] - 14]], 24, { tw: [0.4], end: false, seed: 4 }); Z.turns(C, q, [[0.96, 0.03, 0.075]]);
  Z.strip(C, [[g[0] + 48, g[1] - 4], [g[0] + 50, g[1] + 60], [g[0] + 14, g[1] + 150], [g[0] + 34, g[1] + 222], [g[0] + 30, g[1] + 246], [g[0] + 78, g[1] + 256], [g[0] + 140, g[1] + 244], [g[0] + 184, g[1] + 256]], 24, { tw: [0.34, 0.68], seed: 7 });
  FH(); require('../parts_hxr').wraps(C, [g[0] - 16, g[1] + 13], -33, 19, { n: 4 });
  N.gaze(C, -4.6, 1.2);
  return C.svg();
};

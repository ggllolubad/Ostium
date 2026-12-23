'use strict';
// Raven (hx-J 2026-12-22). A castle wall in fog at first light. She stands up on a merlon at the right, her arm still out where the bird left it -> a raven bigger than life has come down on the foe's raised blade, its wings not yet folded, and bends to look it in the eye -> the foe, sword held up in both fists, stares back, its guard weighed down.
// Anchor: the raven, black on the fog. Layers: fog, tower -> merlon, her -> foe -> blade -> raven -> its claws over the blade -> fog low down.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('prophet_of_doom', { land: [470, 260] }), lit = '#fcfff4', P = J.fogWall(C); P.near(); P.fog(); // the fog lies behind the foe: over its robe it made it see-through
  const s = 1.0, o = { at: [992, 336], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n'] }, w = [838, 226], R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 8, head: 2, skirt: 22 }, o, { n: w, f: [862, 316], feet: { n: [936, 506], f: [1040, 504] } }, { back: 26 }); H.shade(C, 990, 514, 110); J.litClean(C, R, { dx: 7, dy: 4, rim: lit }); { const a = U.ang(R.J('forearm_n'), w); require('../parts_hxu').palm6(C, w, a, s, { side: 1, open: 1.1, k: 0.44 }); require('../parts_hxr').wraps(C, w, a, 13.5 * s, { n: 4 }); } J.blackFeather(C, [862, 316], -152, 104); R.top(['hand_f']);
  const M = Y.foe(C, [[120, 680], [124, 560], [128, 440], [146, 330], [168, 280]], 1.24, 1, { L: [640, 80], lit, eyes: 'wide', seed: 5, rimW: 4, head: 2, shadow: false });
  const g = [262, 486], deg = -20, L = 520, q = t => [g[0] + Math.cos(deg * U.D2) * L * t, g[1] + Math.sin(deg * U.D2) * L * t]; const sg = J.swordGuard(C, g, deg, { back: 100, fore: 46, w: 40 }); M.arm([80, 400], [106, 552], [g[0] - 58, g[1] + 21], null, true); M.arm([190, 398], [226, 520], g, null); require('../parts_bw').sword(C, q(21 / L), q(1), { w: 13 }); sg.grip(); sg.cross(); M.grip([g[0] - 52, g[1] + 19], deg, 1); M.grip([g[0] - 2, g[1] + 1], deg, 1); require('../parts_hxw').pommel(C, q(-86 / L), q(-108 / L));
  const rv = J.bigRaven(C, [q(0.62)[0], q(0.62)[1] - 6], 1.06, -1, { tilt: 12 }); rv.feet();
  return C.svg();
};

'use strict';
// Steady Hand. Chain: the alchemist stands square and holds his far arm out dead level -> from his fist hangs the
// plumb line, straight as a rule, the brass bob at rest -> its point hangs a finger above the very middle of the
// mouth of a phial standing on a stone block: a hand steady enough to dose it to the drop (Improve 1 flask).
// Anchors: the line's top end is in the rig's measured far fist and the line hangs straight down from it; the phial
// is placed FROM the bob (its mouth straight under the bob's point); the block's top is placed from the phial's foot.
// Layers: block -> phial -> the alchemist -> plumb line and bob -> his fist over the line's end -> the glint.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_steady_hand', { land: [640, 300] });
  P.inkDefs(C);
  const scale = 0.86, at = [330, 598 - 262 * scale], base = { torso: -3, head: 8, upperarm_n: 6, forearm_n: -4 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), sh = R0.J('upperarm_f'), L0 = Math.hypot(R0.J('forearm_f')[0] - sh[0], R0.J('forearm_f')[1] - sh[1]) + Math.hypot(R0.J('hand_f')[0] - R0.J('forearm_f')[0], R0.J('hand_f')[1] - R0.J('forearm_f')[1]);
  const bf = A.reach(C, base, 'f', [sh[0] + L0 * 0.985, sh[1] + L0 * 0.02], Object.assign({ bend: [-30, 0] }, o), { ua: [-90, 150, 3], fa: [-150, 90, 3] });
  const R = A.hero(C, bf.pose, o), fist = R.fist('f');
  // the plumb line from his fist, straight down; the bob's point is where everything below is placed from
  const id = 'al_steady_hand', top = [fist[0] + 2, fist[1] + 4], Lp = 270, H = A.hold(C, id, [168, 8], [168, 1086], top, 90, Lp, { skip: true }), tip = H.at([168, 1088]);
  const k = 0.9, mouth = [tip[0], tip[1] + 11], foot = mouth[1] + 102 * k;
  S.slab(C, mouth[0] - 150, mouth[0] + 170, foot - 22, foot + 16, { col: '#6f6a60', inset: 40 });
  P.ground(C, mouth[0] + 4, 34, foot + 1, 0.5);
  A.phial(C, mouth, 0, k, { liq: '#7a2a8c', level: mouth[1] + 46 });
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s);
  R.over(['hand_f']);
  // the bob at rest: one hard glint on its shoulder, and the point's faint mirror in the phial's lip
  C.glow(tip[0], tip[1] - 60, 46, '#ffe9a8', 0.35);
  C.raw(`<path d="M${f(tip[0] - 7)},${f(mouth[1] + 3)}h14" stroke="#fff6d8" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `steady reach ${bf.d.toFixed(1)} fist ${fist.map(Math.round)} tip ${tip.map(Math.round)}\n`);
  return C.svg();
};

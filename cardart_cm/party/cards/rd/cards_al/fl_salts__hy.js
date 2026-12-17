'use strict';
// Smelling Salts. Chain: seen close, the alchemist holds a small vial of hartshorn salts in his near fist, its cork
// pulled and hanging by its thread, the open mouth a finger under his nose -> two thin sharp wisps of the reek go up
// off the white crystals into his nostrils -> his head has jerked back from it, chin up, a tear started in his eye: the
// fog is gone (sheds 10 stress).
// Anchors: the vial's mouth is placed from the rig's own nose point; the fist is solved onto the vial's lower half; the
// wisps start at the vial's mouth and end at the nose.
// Layers: the alchemist -> the vial -> his fist over its lower half -> the cork on its thread -> the wisps -> the tear.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_salts', { land: [600, 200] });
  P.inkDefs(C);
  const at = [520, 760], scale = 1.7, base = { head: -30, torso: -8, upperarm_f: 150, forearm_f: 30 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const R0 = A.hero(C, base, o), nose = R0.nose();
  // the vial: its mouth a finger under and ahead of the nose, leaning in toward him; the fist round its lower half
  const vk = 1.3, va = -14, vm = [nose[0] + 32, nose[1] + 56], vr = va * Math.PI / 180, V = q => [vm[0] + (q[0] * Math.cos(vr) - q[1] * Math.sin(vr)) * vk, vm[1] + (q[0] * Math.sin(vr) + q[1] * Math.cos(vr)) * vk];
  const best = A.reach(C, base, 'n', V([0, 84]), o, { ua: [-120, 30, 3], fa: [-150, 30, 3] });
  const R = A.hero(C, best.pose, o);
  // the jerk of his head: where the crown of it was a moment ago, in two short strokes ahead of it
  const hj = R.J('head'), hb = R.bbox('head'), topP = [(hb[0] + hb[2]) / 2 - 10, hb[1] + 6], rr = Math.hypot(topP[0] - hj[0], topP[1] - hj[1]), a0 = Math.atan2(topP[1] - hj[1], topP[0] - hj[0]);
  for (const [k, da, w, op] of [[1.06, 0.2, 9, 0.42], [1.2, 0.3, 6, 0.3]]) { const pts = []; for (let i = 0; i <= 6; i++) { const t = a0 + da + 0.5 * i / 6; pts.push([hj[0] + Math.cos(t) * rr * k, hj[1] + Math.sin(t) * rr * k]); } P.dry(C, pts.reverse(), w, C.pal[3], { dry: 0.9, body: false, op, bristles: 4, profile: t => 1 - t * 0.7 }); }
  R.put();
  A.phial(C, vm, va, vk, { crystals: true });
  R.over(['hand_n']);
  // the pulled cork, hanging from the neck by its thread
  const nk = V([-10, 12]), ck = [nk[0] - 20, nk[1] + 46];
  C.raw(`<path d="M${f(nk[0])},${f(nk[1])}Q${f(nk[0] - 22)},${f(nk[1] + 8)} ${f(ck[0])},${f(ck[1] - 8)}" fill="none" stroke="#3a2a1a" stroke-width="1.6"/><path d="M${f(V([-10, 11])[0])},${f(V([-10, 11])[1])}L${f(V([10, 11])[0])},${f(V([10, 11])[1])}" stroke="#3a2a1a" stroke-width="2.2"/>`);
  P.at(C, ck, 14, 1, C2 => C2.cel(poly([[-8, -8], [8, -8], [6.5, 9], [-6.5, 9]]), '#a8804e', { w: 2.2, tone: 0.2, hatch: 0.2, shadow: poly([[0, -10], [10, -10], [10, 10], [0, 10]]), rough: false }));
  // the reek: two thin wisps off the crystals, wavering, drawn up into the nostrils
  const nos = R.nose(), b = V([0, -2]);
  for (const [dx, w, op, ph] of [[-3, 8, 0.98, 0], [6, 5, 0.8, 2]]) { const pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9; pts.push([b[0] + dx + (nos[0] + 2 + dx * 0.4 - b[0] - dx) * t + Math.sin(t * 7 + ph) * 7 * (1 - t) * (0.4 + t), b[1] + (nos[1] + 6 - b[1]) * t]); }
    P.dry(C, pts, w, ph ? '#cfdcb0' : '#f2f4ea', { dry: 0.55, op, bristles: 3, profile: t => 1 - t * 0.75 }); }
  // a tear started at the corner of his eye
  const e = R.eye(); A.bead(C, [e[0] - 9, e[1] + 9], 2.8, [-0.5, 1]);
  return C.svg();
};

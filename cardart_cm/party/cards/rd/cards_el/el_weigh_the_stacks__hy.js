'use strict';
// Plumb. Arm at full stretch, the other hanging. Chain: the foe is loaded with the attuned ink, counted out on its breast
// as four brushed bars of fire ink one above the other, like tally marks (the stacks) -> the elementalist holds his plumb
// line out at full arm's length -> the brass bob, swung on its cord, strikes the top of the stack -> a short hard impact,
// the foe rocked back by the weight of its own ink (2 for each stack).
// Anchors: the cord runs from his far fist; the bob's point is the contact, and the foe is placed FROM it; the tally bars
// run across the foe's measured breast, clipped to its cloak. Layers: foe; bars; hero; cord; bob; swing strokes; flash;
// his fist over the cord.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_weigh_the_stacks', C = hy.card(id, { land: [640, 260], course: 'fire' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, base = Object.assign({ torso: 10, head: -6, upperarm_f: -88, forearm_f: 2, thigh_n: -26, shin_n: 30, thigh_f: 22 }, EL.HANG);
  const pose = EL.aimFar(C, base, [220, 490], 1.0, -90, o), R = EL.hero(C, pose, [220, 490], 1.0, o), g = R.grip();
  // the cord: from his fist, swung out and down to the bob, which strikes the top bar of the tally on the foe's breast
  const cl = 200, ca = 38 * Math.PI / 180, hit = [g[0] + Math.cos(ca) * cl + 60, g[1] + Math.sin(ca) * cl + 30];
  const F = EL.foeOn(C, 'recoil', [hit[0] + 4, hit[1] + 6], 0.3, { h: 500 });   // the foe is placed FROM the bob's point: it lands on its breast
  // the tally: four bars of fire ink brushed across its breast, one above the other, a little uneven
  EL.inFoe(C, F, () => { for (let k = 0; k < 4; k++) { const y = hit[1] + 14 + k * 30, a0 = EL.onFoeY(F, y + 4, 0.1 + (k % 2) * 0.05), a1 = EL.onFoeY(F, y + 2 - k, 0.8 - (k % 2) * 0.06); EL.inkStroke(C, [a0, [(a0[0] + a1[0]) / 2, y - 2], a1], 18, 'fire', { drips: k === 3 ? 1 : 0 }); } });   // each bar runs across its measured breast
  P.ground(C, 270, 150, 600);
  R.put();
  // the bob on its cord, its point along the pull, striking the top bar
  const M = K.meta(id), tipI = [180, 1030], topI = [180, 270], s = 0.2, bl = (tipI[1] - topI[1]) * s;
  const dv = [hit[0] - g[0], hit[1] - g[1]], dl = Math.hypot(dv[0], dv[1]), u = [dv[0] / dl, dv[1] / dl], bt = [hit[0] - u[0] * bl, hit[1] - u[1] * bl];
  EL.cord(C, [g, [(g[0] + bt[0]) / 2, (g[1] + bt[1]) / 2 + 4], bt], 4, { col: '#d8c49a', dark: '#6a5434' });
  EL.pinPart(C, id, tipI, hit, Math.atan2(u[1], u[0]) * 180 / Math.PI - 90, s, [[0, 260], [312, 260], [312, 1041], [0, 1041]]);
  // the swing it came on: arcs round his fist behind the bob
  { const tg = [-u[1], u[0]]; for (const k of [-1, 0, 1]) { const q = [bt[0] - u[0] * 10 + u[0] * k * 16, bt[1] - u[1] * 10 + u[1] * k * 16]; P.dry(C, [[q[0] - tg[0] * 70, q[1] - tg[1] * 70], [q[0] - tg[0] * 14, q[1] - tg[1] * 14]], 5, C.pal[3], { dry: 1, op: 0.6, bristles: 3, body: false, profile: t => 0.3 + 0.7 * t }); } }
  // the impact: a short hard flash at the point, ink flecks thrown off the bar
  C.burst([hit[0] + 4, hit[1] + 4], 36, { dir: [0.6, 0.8] });
  R.over(['hand_f']);
  return C.svg();
};

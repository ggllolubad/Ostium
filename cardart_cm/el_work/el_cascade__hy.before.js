'use strict';
// Cascade. Pouring high from a jug by its handle, the spare arm hanging. Chain: the foe already carries fire ink,
// brushed down its hood and breast -> the elementalist pours water ink from the pewter jug held high by its handle -> the
// stream falls onto its hood and runs down over it -> where it meets the fire ink it flares, once at the hood, then again
// lower on the breast as the cascade runs on (Conjoin, then Conjoin again).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_cascade', C = hy.card(id, { land: [640, 280], course: 'water' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, base = Object.assign({ torso: 6, head: -10, upperarm_f: -110, forearm_f: 10, thigh_n: -24, shin_n: 26, thigh_f: 20 }, EL.HANG);
  const pose = EL.aimFar(C, base, [200, 500], 1.0, -100, o), R = EL.hero(C, pose, [200, 500], 1.0, o), g = R.grip(), ax = R.gripAxis(0);
  // the jug by its handle: the handle's back bar through his fist, the jug tipped forward so its spout leans down
  const hI = [860, 430], ja = 62, js = 0.22;
  const J = q => P.pinAt(hI, g, ja, js, q, true), spout = J([10, 14]);
  const F = hy.foe(C, 'kneel', { at: [spout[0] + 110, 606], h: 470 }), o2 = F.outline;
  // the fire ink already on it, two strokes down the hood and the breast
  EL.inkStroke(C, [[F.top[0] + 10, F.top[1] + 20], [F.top[0] + 24, F.top[1] + 70], [F.top[0] + 20, F.top[1] + 120]], 24, 'fire', { drips: 1 });
  EL.inkStroke(C, [[F.chest[0] + 30, F.chest[1] - 10], [F.chest[0] + 40, F.chest[1] + 50], [F.chest[0] + 34, F.chest[1] + 110]], 26, 'fire', { drips: 1 });
  P.ground(C, 300, 150, 600);
  R.put();
  EL.pin(C, id, hI, g, ja, js, { flip: true, filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the cascade: from the spout falling onto the hood, then running on down the front
  const land = [F.top[0] + 14, F.top[1] + 24], arc = []; for (let i = 0; i <= 7; i++) { const t = i / 7; arc.push([spout[0] + (land[0] - spout[0]) * t, spout[1] + (land[1] - spout[1]) * t * t - Math.sin(Math.PI * t) * 30]); }
  EL.liquid(C, arc, 18, 30, { body: '#2a62a4', core: '#cfe4f4', shade: '#0e1e34', splash: false });
  EL.liquid(C, [land, [land[0] + 24, land[1] + 70], [F.chest[0] + 34, F.chest[1] + 20], [F.chest[0] + 40, F.chest[1] + 130]], 26, 10, { body: '#2a62a4', core: '#cfe4f4', shade: '#0e1e34', drops: 3 });
  // the two flares, chasing down it: one where the water meets the fire on the hood, the next lower on the breast
  for (const [q, R2] of [[[land[0] + 12, land[1] + 40], 60], [[F.chest[0] + 38, F.chest[1] + 40], 70]]) { C.glow(q[0], q[1], R2, '#fff2d0', 0.95); EL.glow(C, q, R2 * 1.4, 'fire', 0.7);
    P.dry(C, [[q[0] + 6, q[1] - 10], [q[0] + 26, q[1] - 40], [q[0] + 18, q[1] - 70]], 10, '#eef0ec', { dry: 1, op: 0.55, bristles: 4, body: false }); }
  return C.svg();
};

'use strict';
// Powder Pot. Chain: the alchemist has thrown the black pot of powder, its fuse burnt down, and stands braced back
// from it, arms down -> it has gone off at the feet of the two foes in front: the pot bursts apart, its sherds and its
// fused neck flying -> the blast of fire and powder smoke takes both foes (Deal 3 and 1 Fire to ranks 1 and 2).
// Anchors: the blast is placed FROM the front foe's own front outline (at its foot); the fire on each foe stands on
// that foe's outline; the line of the throw starts at the rig's measured far fist.
// Layers: rear foe -> front foe -> smoke -> the blast -> fire on each foe -> sherds and the neck -> the alchemist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_powder_pot', { land: [720, 400] });
  P.inkDefs(C);
  const F2 = hy.foe(C, 'cower', { at: [966, 612], h: 430, back: true });
  const F1 = hy.foe(C, 'recoil', { at: [770, 612], h: 452 }), b = [F1.front[0] - 6, 560];
  P.puffs(C, [b[0] + 10, b[1] - 60], 330, { w: 96, n: 8, drift: 0.16, col: '#5a534c', shade: '#1c1814', op: 0.8 });
  C.glow(b[0], b[1] - 60, 230, '#ffe9a8', 0.8);
  A.fire(C, [b[0] + 10, b[1] + 40], 300, 300, { n: 7, smoke: 0.7, drift: 0.12, embers: 26 });
  A.fire(C, [F1.chest[0] + 10, F1.chest[1] + 90], 70, 130, { n: 3, smoke: 0, drift: 0.3, embers: 5, bare: true });
  A.fire(C, [F2.front[0] + 10, F2.front[1] + 120], 70, 130, { n: 3, smoke: 0, drift: 0.3, embers: 5, bare: true });
  // the flash of it: hard bright rays out of the heart of the blast, uneven
  for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.04 + 0.92 * (i + C.r() * 0.6) / 14), d0 = 70 + C.r() * 40, d1 = 190 + C.r() * 170; C.line(`M${f(b[0] + Math.cos(a) * d0)},${f(b[1] - 60 + Math.sin(a) * d0)}L${f(b[0] + Math.cos(a) * d1)},${f(b[1] - 60 + Math.sin(a) * d1)}`, { w: 2 + C.r() * 4, col: '#ffe9a8', op: 0.55 }); }
  A.foeEyes(C, F1); A.foeEyes(C, F2, 0.6);
  // the pot blown apart: its neck and fuse going up whole, three sherds of its black belly out of the fire
  const id = 'al_powder_pot';
  A.shard(C, id, [[250, -10], [470, -10], [520, 200], [600, 330], [400, 380], [240, 330], [200, 200]], [360, 200], [b[0] - 60, b[1] - 330], -34, 0.2, { body: '#8a6a50', band: 16, filter: null });
  for (const [dx, dy, a, k, v] of [[-200, -150, -20, 1.7, 0], [150, -290, 60, 1.4, 1], [-150, -30, 110, 1.2, 2]]) A.sherd(C, [b[0] + dx, b[1] + dy], a, k, { v, glaze: '#34302e', clay: '#8a6a50', band: '#5c5650' });
  // the alchemist, braced back from it
  const scale = 0.88, at = [200, 598 - 262 * scale], pose = { torso: -12, head: -8, thigh_f: -22, shin_f: 12, thigh_n: 16, shin_n: 4, upperarm_f: 132, forearm_f: 34, upperarm_n: 14, forearm_n: -8 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R = A.hero(C, pose, o), fist = R.fist('f');
  P.dry(C, A.arc([fist[0] + 20, fist[1] - 30], [b[0] - 40, b[1] - 40], 210, 9), 5, C.pal[3], { dry: 1, body: false, op: 0.4, bristles: 3 });
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  R.put();
  return C.svg();
};

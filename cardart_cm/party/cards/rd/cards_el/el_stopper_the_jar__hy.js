'use strict';
// Covered Jar. Chain: the covered jar has been flung at the foe and is still in the air, mouth first, turning (motion
// strokes behind it) -> its wooden cover has jumped off the mouth and tumbles above it -> the water ink inside leaves the
// mouth as one sheet and flies on in a falling arc -> it lands on the breast of a foe already soaked in the same ink (dark
// wet patches with runs on its hood and front) -> it splashes over the old stain and runs down: one more of the course it
// already holds.
// Anchors: the jar is placed on the line of his thrown (open) hand; the ink leaves the jar's own mouth (image point
// through the jar's placement) and comes down on a measured point of the foe's breast; the old stains are set on the
// foe's measured body and clipped to its cloak.
// Layers: foe; old stains (in the foe); hero (arm thrown out, hand open); motion strokes; jar; lid; the sheet of ink.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_stopper_the_jar', C = hy.card(id, { land: [820, 300], course: 'water' });
  P.inkDefs(C);
  // the foe, already soaked in the water ink: wet patches and runs on the back of its hood and down its front
  const F = hy.foe(C, 'recoil', { at: [930, 606], h: 480 });
  EL.inFoe(C, F, () => { for (const [v, u, r, n] of [[0.72, 0.8, 19, 2], [0.5, 0.66, 16, 1], [0.3, 0.4, 21, 2]]) EL.inkBlot(C, EL.onFoe(F, v, u), r, 'water', { runs: n }); });
  // the elementalist, small at the left: the throwing arm out along the jar's flight, its hand open, the other arm back
  const R = EL.hero(C, { torso: 22, head: -10, upperarm_n: -66, forearm_n: 88, hand_n: 10, upperarm_f: 36, forearm_f: 24, thigh_n: -40, shin_n: 46, thigh_f: 30, shin_f: 8 }, [120, 500], 0.92, { hide: ['sign', 'book'] });
  P.ground(C, 150, 130, 600); R.put();
  const hand = R.palm();
  // the jar, flung mouth first and turning; motion strokes behind it
  const B = [hand[0] + 210, hand[1] - 70], bh = 230, rot = 76, M = K.meta(id), s = bh / M.h, toC = q => P.pinAt([M.w / 2, M.h / 2], B, rot, s, q);
  C.streaks({ from: [B[0] - 80, B[1] + 8], dir: [-1, 0.1], n: 6, len: 120, spread: 120, col: C.pal[3], op: 0.45 });
  K.obj(C, id, { at: B, h: bh, rot });
  const m0 = toC([461, 46]);
  // the cover, jumped off the mouth: a turned wooden lid with a knob, tumbling, with a turn stroke round it
  const lid = [m0[0] + 40, m0[1] - 110];
  K.lit(C, () => P.at(C, lid, -34, 1.1, C2 => {
    C2.cel('M-60,0C-60,-24 60,-24 60,0C60,22 -60,22 -60,0Z', '#6a4a2c', { w: 4, shadow: 'M-70,2L70,2L70,30L-70,30Z', hatch: 0.3 });
    C2.cel('M-54,-4C-54,-20 54,-20 54,-4C54,8 -54,8 -54,-4Z', '#8a6440', { w: 3, light: 'M-50,-16L20,-18L20,-10L-50,-8Z' });
    C2.cel('M-14,-10C-14,-34 14,-34 14,-10C14,-4 -14,-4 -14,-10Z', '#7a5634', { w: 3.5, shadow: 'M2,-40L30,-40L30,0L2,0Z', hatch: 0.3 });
    for (const r of [22, 36]) C2.raw(`<ellipse cx="0" cy="-6" rx="${r}" ry="${r * 0.22}" fill="none" stroke="#3a2412" stroke-width="1.4" opacity="0.6"/>`); }));
  // the ink: one sheet out of the mouth, rising a little, turning over and coming down on the foe's breast over the
  // old stain, its leading edge breaking
  const hit = EL.onFoe(F, 0.6, 0.3), arc = []; for (let i = 0; i <= 7; i++) { const t = i / 7; arc.push([m0[0] + (hit[0] - m0[0]) * t, m0[1] + (hit[1] - m0[1]) * t * t - Math.sin(Math.PI * t) * 44]); }
  EL.sling(C, arc, 30, 'water', { seed: 2, fingers: 3, twist: [0.4], tail: 0.6 });
  // two motion strokes over the lid: it has just been knocked off the mouth
  for (const k of [-1, 1]) P.dry(C, [[lid[0] - 34 + k * 8, lid[1] + 44 + k * 10], [lid[0] - 10 + k * 8, lid[1] + 16 + k * 10]], 4, C.pal[3], { dry: 1, op: 0.5, bristles: 3, body: false });
  return C.svg();
};

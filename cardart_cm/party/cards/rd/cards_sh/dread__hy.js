'use strict';
// Dread (SA, 2026-12-22). Inside a dark chapel, looking along the wall to its open door: day in the churchyard behind him. The Billman has come as far as the sill and cannot take the step: both hands clamp on the door frame, he leans back, eyes wide -> because the dark in there is alive: it reaches over the lit patch of floor for his boots, eats the head of his shadow, and comes round the frame for his hand.
// Whole figure. Anchor: the sill (x = xw of the cam). Layers: chapel, door, churchyard -> his shadow -> him -> his fingers over both edges of the frame -> the dark's reaches.
const K = require('../r2kit'), BM = require('../parts_bm'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('dread', { land: [780, 220] }), c = G.darkChapel(C);
  const z = 2.35, s = c.s(z) * 1.8 / 600, foot = c.P(1.8, 0, z), at = [foot[0] + 34, foot[1] - 282 * s], far = c.P(c.xw + 0.04, 1.36, c.z1), near = c.P(c.xw + 0.02, 1.27, c.z0);
  const man = () => BM.man(C, { at, scale: s, mirror: true, noBill: true, pose: { torso: -12, head: 4 }, feet: { n: [foot[0] + 82, foot[1] - 27 * s], f: [foot[0] - 2, foot[1] - 27 * s] }, n: [near[0] - 14, near[1] - 6], el: { n: -1 }, f: [far[0] + 6, far[1]], lit: { dx: 5, dy: 4, rim: '#fff6dc' } });
  const P = man(); G.clip(C, c.patch, () => G.castOn(C, [foot[0] - 30, foot[1]], [-1.3, 0.02], [0.3, -0.2], () => P.put(), { op: 0.62 }));
  for (const x of [84, 0]) { G.shade(C, foot[0] + x - 6, foot[1] + 6, 50, 8, 0.95); } G.shade(C, foot[0] + 36, foot[1] + 5, 104, 14, 0.7); G.dimmed(C, 0.66, () => P.put());
  G.clampHand(C, [far[0] - 2, far[1]], 184, 0.62, { col: '#3e2a1c', lite: '#c09868', thumb: 0.8 }); { const e = P.El.n, h = P.Ha.n, a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 57.3; C.raw(`<ellipse cx="${near[0] + 14}" cy="${near[1] + 4}" rx="26" ry="22" fill="#000" opacity="0.6" ${G.blur(C, 6)}/>`); G.clampHand(C, [near[0] - 1, near[1] - 6], a * 0.35, 0.64, { col: '#3e2a1c', lite: '#c09868', thumb: -0.8 }); }
  G.wideEye(C, [811, 137.5], 0.9, -1); G.openMouth(C, [799, 158.5], 11, 9, -1, { lip: '#5a382a' }); for (const [x, y] of [[821, 146], [826, 157], [806, 172]]) G.path(C, `M${x},${y - 5}q3,5 0,6.4q-3,-1.4 0,-6.4`, '#e8f0ea', 'opacity="0.85"');
  // the dark comes for him
  C.raw(`<rect x="-10" y="-10" width="420" height="640" fill="${G.lin(C, [60, 0], [400, 0], [[0, '#020203', 0.9], [1, '#020203', 0]])}"/>`);
  G.gloomHand(C, [[-40, 560], [140, 610], [330, 560], [470, 582], [560, 556]], 60, [[704, 548, -12], [716, 574, 6], [676, 596, 14], [640, 520, -10]], { seed: 4, w1: 15 });
  G.gloomHand(C, [[-40, 420], [120, 480], [270, 470], [380, 492]], 46, [[540, 478, -14], [566, 506, 8], [520, 528, 14]], { seed: 9, w1: 13 });
  G.gloomHand(C, [[330, -30], [430, 60], [510, 92], [566, 134]], 44, [[668, 156, -16], [662, 192, -6], [622, 196, 8]], { seed: 7, w1: 12 });
  return C.svg(); };

'use strict';
// Blotting Sand (EA, 2026-12-22). A records hall, tubs of blotting sand along its wall. Out of the tub before him he has flung a shovelful of pale sand up -> it hangs between him and the foe as a curtain -> the course the foe hurls
// from its fire-pot goes into the sand and dies there, dead grey, crumbling down. Drawn with him at the left, turned over at the end.
// Layers: hall -> tubs at the wall -> foe -> pot, stream -> curtain -> the dead course in it -> tub -> him -> shovel, hands.
const { K, A, PV, M, E6, hy, f, smooth, G, foe7, him7, clip, recordsHall, sandTub, grains, sandCurtain, deadGrey, sandScoop, firePot, shadow, rng } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_blotting_sand', { land: [600, 320], course }), cl = M.CC[course][3], c = recordsHall(C, { v: [560, 236] }), r = rng(9);
  for (const [x, z] of [[-2.2, 3.5], [-0.35, 3.55], [0.75, 3.5], [1.85, 3.5]]) sandTub(C, c.P(x, 0, z), 0.62 * c.s(z), 0.33 * c.s(z), { seed: 4 + x * 3, dug: x < 0 });
  // the foe, its fire-pot swung out on its handle
  const F = foe7(C, null, [], { p: [968, 668], k: 1.06, bend: [14, 8, -6, -26, -40], dy: [0, 2, 8, 18, 24], face: -1, head: 6, L: [640, 300], lit: cl, eyes: 'slit', seed: 6, glow: 0.34, far: { sh: [20, -276], el: [84, -204], wr: [110, -118], hand: 'fist' } });
  const mo = [772, 262], pot = part => firePot(C, mo, 172, 0.92, part, course), T = pot('back'), hp = T.handle(74), cp = [[mo[0] + 14, mo[1]], [700, 262], [620, 292], [556, 356]];
  F.arm([-34, -270], [(hp[0] + 34 - 968) / 1.06, (hp[1] + 84 - 668) / 1.06], [(hp[0] - 968) / 1.06, (hp[1] - 668) / 1.06], null); F.grip(hp, 172);
  const q = [[506, 214], [522, 120], [574, 62], [634, 70], [668, 150], [676, 300], [664, 470], [676, 622], [470, 622], [486, 470], [498, 330]];
  const flow = () => M.cast(C, course, cp[0], cp[3], { path: cp, w: 86, seed: 6 }), edge = 'M640,-20L662,150L668,300L656,460L668,640H1200V-20Z';
  M.light(C, course, [716, 270], 190, 0.6); clip(C, edge, flow); pot('front');
  sandCurtain(C, q, { seed: 5 });
  clip(C, 'M-20,-20H640L664,150L670,300L658,460L668,640H-20Z', () => deadGrey(C, flow)); grains(C, 700, () => { const t = r(), y = 60 + t * 560; return [500 + r() * 168, y]; }, r);
  // what is left of it, coming down in dead clods on the heap at the curtain's foot
  { let s = ''; for (let i = 0; i < 34; i++) { const x = 516 + r() * 130, y = 356 + r() * 220, z = 3 + r() * 8; s += `M${G(x - z)},${G(y)}l${G(z * 0.7)},${G(-z * 0.8)}l${G(z)},${G(z * 0.2)}l${G(z * 0.3)},${G(z * 0.8)}l${G(-z * 0.9)},${G(z * 0.5)}Z`; } C.raw(`<path d="${s}" fill="#8a8884" stroke="#3a3632" stroke-width="2"/>`); }
  // him: the swing carried right through
  const m = him7(C, null, [], { torso: 12, head: -2 }, { p: [176, 676], k: 0.92, course, legs: { n: -74, f: 66 }, hipY: 280 }, () => ({ f: { to: [336, 300], grip: -38, bend: 1, len: 1.1 }, n: { to: [246, 372], grip: -38, bend: 1 } }));
  m.draw({ near: false }); const S = sandScoop(C, [186, 419], [388, 260], 104, 74); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  grains(C, 420, i => { const t = r(), p = S.Q(40 + t * 90, -6 - t * 26 + (r() - 0.5) * (24 + t * 30)); return p; }, r);
  sandTub(C, [352, 640], 118, 84, { seed: 8 });
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;

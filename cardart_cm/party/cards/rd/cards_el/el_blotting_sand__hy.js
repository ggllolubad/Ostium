'use strict';
// Blotting Sand (EA, 2026-12-22). A records hall, tubs of blotting sand along its wall. Out of the tub before him he has flung a shovelful of pale sand up -> it hangs between him and the foe as a curtain -> the course the foe hurls
// from its fire-pot goes into the sand and dies there, dead grey, crumbling down. Drawn with him at the left, turned over at the end.
// Layers: hall -> tubs at the wall -> foe -> pot, stream -> curtain -> the dead course in it -> tub -> him -> shovel, hands.
const { K, A, PV, M, E6, hy, f, smooth, G, foe7, him7, V3, fadeIn, iceRush, recordsHall, sandTub, grains, sandFan, greyGrains, deadGrey, sandScoop, firePot, shadow, rng } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_blotting_sand', { land: [600, 320], course }), cl = M.CC[course][3], c = recordsHall(C, { v: [560, 236] }), r = rng(9);
  for (const [x, z] of [[-2.2, 3.5], [-0.35, 3.55], [0.75, 3.5], [1.85, 3.5]]) sandTub(C, c.P(x, 0, z), 0.62 * c.s(z), 0.33 * c.s(z), { seed: 4 + x * 3, dug: x < 0 });
  // the foe, its fire-pot swung out on its handle
  const F = foe7(C, null, [], { p: [994, 668], k: 1.06, bend: [20, 10, -4, -22, -34], dy: [0, 2, 8, 16, 22], face: -1, head: 4, L: [640, 300], lit: cl, eyes: 'slit', seed: 6, glow: 0.34 });
  F.sword([34, -276], [84, -200], [84, -120], 86, 150, 10);
  const mo = [780, 414], pot = part => firePot(C, mo, 170, 0.74, part, course), T = pot('back'), hp = T.handle(74), cp = [[mo[0] + 14, mo[1] - 2], [710, 372], [640, 350], [564, 384]], U = p => [(p[0] - 994) / 1.06, (p[1] - 668) / 1.06];
  F.arm([-34, -268], [-50, -176], U(hp), null); F.grip(hp, 170);
  const flow = () => { if (course === 'toxin') return V3.slimeFlow(C, M, cp, 44, { seed: 5, w0: 0.3, hang: [[0.3, 40, 9], [0.52, 74, 13], [0.66, 46, 10], [0.84, 96, 15]] }); M.cast(C, course, cp[0], cp[3], { path: cp, w: 96, seed: 6 }); if (course === 'frost') iceRush(C, [mo[0] - 4, mo[1] - 4], [566, 366], 16, 60, 34); };
  M.light(C, course, [720, 376], 190, 0.7); fadeIn(C, [636, 0], [682, 0], flow); pot('front');
  sandFan(C, [470, 196], { seed: 5 });
  if (course === 'void' || course === 'toxin') { fadeIn(C, [598, 0], [640, 0], () => fadeIn(C, [686, 0], [640, 0], () => deadGrey(C, flow, course === 'void' ? 0.5 : 0.62, course === 'void' ? 0.33 : 0.125))); greyGrains(C, [650, 352], -92, 52, 600, { seed: 7 }); }
  else fadeIn(C, [540, 0], [600, 0], () => fadeIn(C, [684, 0], [640, 0], () => deadGrey(C, flow)));
  grains(C, 520, () => { const t = r(); return [540 + r() * 120, 250 + t * 200]; }, r);
  // what is left of it, coming down in dead clods on the heap at the curtain's foot
  { let s = ''; for (let i = 0; i < 34; i++) { const x = 556 + r() * 96, y = 402 + r() * 196, z = 3 + r() * 8; s += `M${G(x - z)},${G(y)}l${G(z * 0.7)},${G(-z * 0.8)}l${G(z)},${G(z * 0.2)}l${G(z * 0.3)},${G(z * 0.8)}l${G(-z * 0.9)},${G(z * 0.5)}Z`; } C.raw(`<path d="${s}" fill="#8a8884" stroke="#3a3632" stroke-width="2"/>`); }
  // him: the swing carried right through
  const m = him7(C, null, [], { torso: 12, head: -2 }, { p: [176, 676], k: 0.92, course, legs: { n: -74, f: 66 }, hipY: 280 }, () => ({ f: { to: [336, 300], grip: -38, bend: 1, len: 1.1 }, n: { to: [246, 372], grip: -38, bend: 1 } }));
  m.draw({ near: false }); const S = sandScoop(C, [186, 419], [388, 260], 104, 74); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  grains(C, 420, i => { const t = r(), p = S.Q(40 + t * 90, -6 - t * 26 + (r() - 0.5) * (24 + t * 30)); return p; }, r);
  sandTub(C, [352, 640], 118, 84, { seed: 8 });
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;

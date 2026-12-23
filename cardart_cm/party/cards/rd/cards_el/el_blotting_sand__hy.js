'use strict';
// Blotting Sand (EA, 2026-12-22). A records hall, tubs of blotting sand along its wall. Out of the tub before him he has flung a shovelful of pale sand up -> it hangs between him and the foe as a curtain -> the course the foe hurls
// from its fire-pot goes into the sand and dies there, dead grey, crumbling down. Drawn with him at the left, turned over at the end.
// Layers: hall -> tubs at the wall -> foe -> pot, stream -> curtain -> the dead course in it -> tub -> him -> shovel, hands.
const E9 = require('../parts_el9'), { K, A, PV, M, E6, hy, f, smooth, G, foe7, him7, V3, fadeIn, iceRush, recordsHall, sandTub, grains, sandFan, greyGrains, deadGrey, sandScoop, firePot, shadow, rng, len } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_blotting_sand', { land: [600, 320], course }), cl = M.CC[course][3], c = recordsHall(C, { v: [560, 236] }), r = rng(9);
  for (const [x, z] of [[-2.2, 3.5], [-0.35, 3.55], [2.1, 3.5]]) sandTub(C, c.P(x, 0, z), 0.62 * c.s(z), 0.33 * c.s(z), { seed: 4 + x * 3, dug: x < 0 });
  // the foe, its fire-pot swung out on its handle
  const F = foe7(C, null, [], { p: [994, 668], k: 1.06, bend: [20, 10, -4, -22, -34], dy: [0, 2, 8, 16, 22], face: -1, head: 4, L: [640, 300], lit: cl, eyes: 'slit', seed: 6, glow: 0.34 });
  F.sword([34, -276], [84, -200], [84, -120], 86, 150, 10);
  const mo = [782, 440], pot = part => firePot(C, mo, 170, 0.74, part, course), T = pot('back'), hp = T.handle(74), cp = [[mo[0] + 2, mo[1] - 1], [712, 392], [642, 362], [564, 388]], U = p => [(p[0] - 994) / 1.06, (p[1] - 668) / 1.06];
  { C.raw('<path d="M936,366L905,372L889,398L892,432L930,440Z" fill="#0f0c0d"/>'); const el = [-74, -188], w = U(hp), l = len(el, w); F.arm([-34, -268], el, [w[0] + (el[0] - w[0]) * 13 / l, w[1] + (el[1] - w[1]) * 13 / l], null); F.grip(hp, 170, 1.12); }
  const flow = () => { if (course === 'fire') return E9.flame9(C, cp, 38, { seed: 7, w0: 0.4, end: 0.8 }); if (course === 'toxin') return require('../parts_el32').clot32(C, 'toxin', [[mo[0] + 2, mo[1] - 1], [728, 402], [676, 376], [630, 372]], [11, 17, 14, 23, 20, 28, 26], { seed: 8, drips: [[0.3, 30, 3.6], [0.46, 13, 2.6], [0.68, 52, 4.6]] }); // WB, 23 Dec: it clots into the sand in one lumpy front (was five fingers)
    if (course === 'void') return E9.flux(C, 'void', cp, 50, { seed: 6, w0: 0.4, end: 0.9 }); const N30 = require('../parts_el30'); // WB, 23 Dec: thin tapering bolts and pointed blue ice (were blunt prongs, white blocks)
    if (course === 'frost') return N30.throw30(C, cp, 13, 42, { seed: 6, z: 56, n: 46 }); if (course === 'water') return M.cast(C, course, cp[0], cp[3], { path: cp, w: 96, seed: 6 }); // water stays water (the bolt below is lightning only)
    N30.bolt24(C, [cp[0], [716, 404], [668, 356], [610, 362], [560, 350]], 7.5, { seed: 6, w0: 0.6, step: 15, forks: [[0.34, 1, 0.16]] }); N30.bolt24(C, [[cp[0][0] - 6, cp[0][1] + 5], [728, 430], [682, 410], [634, 420], [596, 408]], 4, { seed: 13, w0: 0.5, step: 13, forks: [[0.4, -1, 0.2]] }); };
  M.light(C, course, [720, 376], 190, 0.7); fadeIn(C, [636, 0], [682, 0], flow); pot('front');
  sandFan(C, [470, 196], { seed: 5 });
  // where it meets the sand it loses its colour, breaks up and comes down as wet or dead clods
  const kg = { void: [0.5, 0.33], toxin: [0.62, 0.125], water: [0.42, 0.2], fire: [0.42, 0.24] }[course] || [0.62, 0.125]; fadeIn(C, [606, 0], [650, 0], () => fadeIn(C, [688, 0], [644, 0], () => deadGrey(C, flow, ...kg)));
  greyGrains(C, [650, 362], -92, 54, 600, { seed: 7, n: course === 'frost' || course === 'lightning' ? 1500 : 2600, ...(course === 'water' ? { T: ['#a48c64', '#7a6444', '#57452e', '#392c1d'] } : {}) });
  grains(C, 520, () => { const t = r(); return [540 + r() * 120, 250 + t * 200]; }, r);
  // what is left of it, coming down in dead clods on the heap at the curtain's foot
  { let s = ''; for (let i = 0; i < 34; i++) { const x = 556 + r() * 96, y = 402 + r() * 196, z = 3 + r() * 8; s += `M${G(x - z)},${G(y)}l${G(z * 0.7)},${G(-z * 0.8)}l${G(z)},${G(z * 0.2)}l${G(z * 0.3)},${G(z * 0.8)}l${G(-z * 0.9)},${G(z * 0.5)}Z`; } C.raw(`<path d="${s}" fill="${course === 'water' ? '#7c6748' : '#8a8884'}" stroke="#3a3632" stroke-width="2"/>`); }
  // him: the swing carried right through
  const m = him7(C, null, [], { torso: 12, head: -2 }, { p: [176, 676], k: 0.92, course, legs: { n: -74, f: 66 }, hipY: 280 }, () => ({ f: { to: [336, 300], grip: -38, bend: 1, len: 1.1 }, n: { to: [246, 372], grip: -38, bend: 1 } }));
  m.draw({ near: false }); const S = sandScoop(C, [186, 419], [388, 260], 104, 74); m.top('f', ['hand']); m.top('n'); m.eye(); m.veins('n');
  grains(C, 420, i => { const t = r(), p = S.Q(40 + t * 90, -6 - t * 26 + (r() - 0.5) * (24 + t * 30)); return p; }, r);
  sandTub(C, [352, 640], 118, 84, { seed: 8 });
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;

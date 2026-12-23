'use strict';
// Arc Weld (WA, 2026-12-23). The casting floor of the storm foundry, moulds of live bronze in the sand. The Elementalist has set his bronze rod to one side of a foe -> the Duelist drives his blade against the other side -> the circle is shut: the arc goes from rod to steel straight through the foe in white gold; where it goes in and out the cloth burns.
// Anchor: the arc through the breast. Layers: shed -> moulds -> Elementalist, rod -> foe -> Duelist, blade -> arc -> hands again.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), A5 = require('../parts_al5'), V = require('../parts_pv5'), U = require('../parts_du2'), T = require('../parts_du6'), M2 = require('../parts_el2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_foundry_arc_weld', { land: [560, 300], course: 'lightning' }), L = [560, 300], lit = '#ffe6a0';
  const c = G.foundry(C, { v: [560, 250], H: 1.45, L: [0, 1.4, 1.6], cols: [[-3.9, 6.2], [3.9, 6.2], [-3.3, 4], [3.3, 4]], bolt: [[372, -10], [388, 60], [364, 120], [386, 190], [376, 236]], amb: 0.24 });
  G.moulds(C, c, [[-2.1, 4.9, 0.9, 0.5], [-0.7, 4.9, 0.9, 0.5], [0.8, 4.9, 0.9, 0.5], [2.1, 4.9, 0.9, 0.5], [-1.1, 3.1, 0.62, 0.5], [0.52, 3.1, 0.62, 0.5]]);
  const p1 = [490, 262], p2 = [644, 286];
  // him with the rod
  const r0 = [232, 366], ux = [(p1[0] - r0[0]), (p1[1] - r0[1])], P = t => [r0[0] + ux[0] * t, r0[1] + ux[1] * t], ra = Math.atan2(ux[1], ux[0]) / G.D2;
  const m = M2.mage(C, { torso: 10, head: 0 }, { at: [206, 344], scale: 0.86, course: 'lightning', legs: { n: { a: [120, 566] }, f: { a: [318, 566] } }, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: P(0.16), grip: ra, len: 1.1, bend: 1 }, f: { to: P(0.48), grip: ra, len: 1.2, bend: 1 } });
  G.shade(C, 214, 596, 170, 13); m.draw({ near: false }); A.tube(C, [P(-0.16), P(0.4), P(0.97)], 13, 12, { col: '#a86c2c', dark: '#2a1606', lite: '#ffe09a', w: 4 }); m.top('f', ['hand']); m.top('n'); m.eye();
  // the foe between
  const M0 = o => A5.foeTall(C, [566, 600], 470, { k: 0.84, face: -1, bend: [0, 4, 8, 14, 26], head: -18, L, lit, glow: 0.24, eyes: 'wide', seed: 5, ...o });
  for (const p of [p1, p2]) PV.halo(C, p, 190, 1, '#ffd060');
  V.armed(C, [610, 262], [700, 214], [706, 146], 0.84, -78, { kind: 'axe', L: 92, side: -1, rim: lit }); const M = M0({ armN: [[480, 356], [424, 432], { hand: 'open' }] }); G.sign(C, M, 'slag', { sd: 1 });
  // the Duelist
  const g = [806, 272], a = 175.6, R = U.fit(C, 'duelist', { torso: 16, head: 4, cape: 30, sash: 20 }, { at: [946, 366], scale: 0.86, mirror: true, rot: 2, hide: ['rapier', 'dagger'] }, { n: g, f: [1050, 270], feet: { n: [830, 580], f: [1066, 584] } });
  U.feetShadow(C, [830, 1066], 604); T.steel(C, g, a, 170, { w: 11, k: 1.3, part: 'blade' }); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit, solid: 1 }); T.steel(C, g, a, 100, { k: 1.3, part: 'hilt' }); R.top(['hand_n']); require('../parts_du7').nearRim(C, R, '#ffe6a0', 2, 0.8);
  // the arc
  for (const p of [p1, p2]) { PV.halo(C, p, 46, 0.9, '#ffd060'); C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="24" ry="30" fill="#c8500f" opacity="0.8" ${G.blur(C, 6)}/>`); }
  G.arc(C, [p1, [530, 282], [566, 268], [606, 288], p2], 17, { seed: 14, br: 6, amp: 0.1 }); for (const p of [p1, p2]) C.raw(`<circle cx="${p[0]}" cy="${p[1]}" r="15" fill="#fffef0" ${G.blur(C, 4)}/>`);
  return C.svg(); };

'use strict';
// Flashover (exhaust set; Catalyst, Kindled). Chain: the foe's cloak is already soaked with the Catalyst's settled inks
// (old blots) -> the Catalyst, facing left, reaches low and touches a burning paper spill to the cloak's hem -> the
// fire does not creep: it sheets up the whole hide at once, the inks flaring where they lie, flames tearing off the
// hood's outline.
// Anchor: the foe's measured silhouette (EL.foePoly / foeSpan); the spill's tip is put on the cloak's right edge low
// down and the near hand's pinch is solved to the spill's held end; the fire is clipped to the silhouette (inFoe) and
// its tongues stand on the hood's own outline.
// Layers: glow -> foe -> fire wash inside it -> blots flaring -> tongues on the outline -> him (mirrored) -> spill ->
// fingers again -> the spill's flame.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), EL = require('../parts_el'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D;
module.exports = () => {
  const C = hy.card('el_flashover', { land: [560, 330], course: 'fire' }), V = require('../parts_pv'); P.inkDefs(C); const r = C.r;
  const F = hy.foe(C, 'stand', { at: [380, 640], h: 560, flip: true, measure: true });
  const FP = EL.foePoly(F), ys = FP.map(q => q[1]), top = Math.min(...ys);
  // the touch point: the cloak's right (facing) edge low down
  const yT = 470, sp = EL.foeSpan(F, yT), touch = [sp[1] - 6, yT];
  const dir = X.norm([-1, -0.18]), SL = 170, held = [touch[0] - dir[0] * SL, touch[1] - dir[1] * SL];
  const at = [880, 600], sc = 1.34, o = { key: 'elementalist_catalyst', mirror: true, hide: ['sign', 'upperarm_f', 'forearm_f', 'hand_f', 'book'] };
  let pose = { torso: 14, head: 10 };
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.pinch(), held, { sh: [-170, 40], el: [0, 150] }).pose;
  const R = EL.hero(C, pose, at, sc, o), pin = R.pinch();
  V.halo(C, [380, 330], 460, 0.75, '#ff8a34');
  // flames tearing up off the hood and shoulders
  const xs = FP.map(q => q[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  // the fire behind it: one sheet standing up off its back, shoulders and hood, twice as high as a fire that had crept
  { const l = [], q = V.rng11(21); for (let i = 0; i < 30; i++) { const t = q() * 2 - 1, y = top + 60 + q() * 420, sp1 = EL.foeSpan(F, y) || [cx - 60, cx + 60], x = t < 0 ? sp1[0] + 40 : sp1[1] - 40; l.push({ b: [x + (q() - 0.5) * 24, y + 30], a: -90 + (t < 0 ? -13 : 13) + (q() - 0.5) * 16, L: 120 + q() * 190, w: 34 + q() * 30, s: (q() - 0.5) * 34, ph: q() * 6 }); } for (let i = 0; i < 9; i++) l.push({ b: [cx + (i - 4) * 10, top + 104], a: -90 + (i - 4) * 9 + (q() - 0.5) * 8, L: 190 + q() * 110, w: 60 + q() * 30, s: (q() - 0.5) * 30, ph: q() * 6 }); l.sort((a, b) => b.L - a.L); V.flames(C, l, { cols: ['#8a3a10', '#d8701f', '#f8b04a', '#ffe6a0'], glow: 0.3 }); }
  // the foe, solid black in the middle of it
  hy.foe(C, 'stand', { at: [380, 640], h: 560, flip: true });
  // the settled inks, each flaring in its own colour where it lies: a wet blot, its fire licking up off it
  { const IK = { void: ['#d8a8ff', '#a060e0', '#6a2ab0'], toxin: ['#eef8a0', '#9cc83a', '#5a8a1e'], water: ['#c8ecff', '#4aa0e0', '#2a68b8'], frost: ['#ffffff', '#c4e4f0', '#8ab8d0'], lightning: ['#fffad0', '#f0d858', '#c0a030'] }, q = V.rng11(4);
    for (const [v, u, k] of [[0.625, 0.36, 'void'], [0.5, 0.24, 'toxin'], [0.27, 0.62, 'water'], [0.55, 0.78, 'frost'], [0.36, 0.3, 'lightning']]) { const p = EL.onFoe(F, v, u), [a, b, c] = IK[k]; V.halo(C, p, 74, 0.6, b); EL.inkBlot(C, p, 19, k, { runs: 1 }); V.tipFlames(C, Array.from({ length: 4 }, (_, i) => ({ b: [p[0] + (q() - 0.5) * 20, p[1] + 10 - i * 7], a: -90 + (q() - 0.5) * 16 + 3, L: [104, 70, 46, 30][i] * (0.8 + q() * 0.4), w: [25, 20, 16, 12][i], s: (q() - 0.5) * 24, ph: q() * 6 })), { root: a, mid: b, tip: c, op: 0.95 }); } }
  // and up the front of it from the hem he touched: tongues with black cloth between them, none like its neighbour
  { const q = V.rng11(8), l = []; for (let i = 0; i < 15; i++) { const u = 0.04 + 0.92 * (i + q() * 0.7) / 15, sp1 = EL.foeSpan(F, 600), x = sp1[0] + (sp1[1] - sp1[0]) * u, near = u > 0.62 ? 1.7 : 1; l.push({ b: [x, 634], a: -90 + (q() - 0.5) * 14, L: (46 + q() * 96) * near, w: (22 + q() * 20) * (near > 1 ? 1.25 : 1), s: (q() - 0.5) * 20, ph: q() * 6 }); } V.flames(C, l, { glow: 0.3 }); }
  // tongues of flame tearing off the outline: up the facing edge, over the hood, down the back
  // the eyes still burn through
  // him, facing left, stooped, his spill at the hem
  R.put();
  const s0 = [pin[0] - dir[0] * 24, pin[1] - dir[1] * 24], nrm = [-dir[1], dir[0]], L = Math.hypot(touch[0] - s0[0], touch[1] - s0[1]);
  const at2 = (t, w) => [s0[0] + dir[0] * L * t + nrm[0] * w, s0[1] + dir[1] * L * t + nrm[1] * w], hw = t => 15 * (1 - t) + 4 * t + 2 * Math.sin(t * 22);
  const A = [], B = []; for (let i = 0; i <= 12; i++) { const t = i / 12; A.push(at2(t, hw(t))); B.push(at2(t, -hw(t))); }
  C.raw(`<path d="${D(A.concat(B.reverse()), true)}" fill="${C.lin('#f2e6c6', '#b8a47c', 0)}" stroke="#1e140c" stroke-width="3" stroke-linejoin="round"/>`);
  for (let i = 1; i < 11; i++) { const t = i / 11, a = at2(t - 0.03, hw(t)), b = at2(t + 0.03, -hw(t)); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#5a4428" stroke-width="1.8" opacity="0.75"/>`); }
  S.charOn(C, [at2(0.78, hw(0.78)), at2(0.9, hw(0.9) * 0.6), at2(1, 0), at2(0.9, -hw(0.9) * 0.6), at2(0.78, -hw(0.78))], 6, { inward: at2(0.6, 0) });
  K.lit(C, () => require('../rig').rigFig(C, 'elementalist_catalyst', pose, { at, scale: sc, rot: C.tilt, mirror: true, hide: o.hide, only: ['hand_n'], filter: 'url(#fig)' }));
  V.flames(C, [{ b: [touch[0] + 8, touch[1] + 8], a: -98, L: 96, w: 32, s: 9, ph: 1 }, { b: [touch[0] - 2, touch[1] + 6], a: -84, L: 132, w: 34, s: -8, ph: 3 }, { b: [touch[0] + 18, touch[1] + 6], a: -72, L: 48, w: 20, s: 5, ph: 5 }], { glow: 0.5 }); V.halo(C, [touch[0], touch[1] - 20], 110, 0.6);
  console.error('  flashover: pinch', pin.map(Math.round), 'held', held.map(Math.round), 'touch', touch.map(Math.round), JSON.stringify(pose));
  C._R = R; return C.svg();
};

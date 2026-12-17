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
  const C = hy.card('el_flashover', { land: [380, 330] }); P.inkDefs(C); const r = C.r;
  const F = hy.foe(C, 'stand', { at: [380, 640], h: 560, flip: true, measure: true });
  const FP = EL.foePoly(F), ys = FP.map(q => q[1]), top = Math.min(...ys);
  // the touch point: the cloak's right (facing) edge low down
  const yT = 470, sp = EL.foeSpan(F, yT), touch = [sp[1] - 6, yT];
  const dir = X.norm([-1, -0.18]), SL = 170, held = [touch[0] - dir[0] * SL, touch[1] - dir[1] * SL];
  const at = [880, 600], sc = 1.34, o = { key: 'elementalist_catalyst', mirror: true, hide: ['sign', 'upperarm_f', 'forearm_f', 'hand_f', 'book'] };
  let pose = { torso: 14, head: 10 };
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.pinch(), held, { sh: [-170, 40], el: [0, 150] }).pose;
  const R = EL.hero(C, pose, at, sc, o), pin = R.pinch();
  C.glow(380, 360, 420, '#ffb050', 0.6);
  // flames tearing up off the hood and shoulders
  const xs = FP.map(q => q[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  X.fire(C, [cx, top + 120], 230, 300, { n: 5, smoke: 0, drift: 0.1, bare: true });
  const sh = EL.foeSpan(F, top + 150); if (sh) { X.fire(C, [sh[0] + 6, top + 170], 70, 150, { n: 2, smoke: 0, drift: 0.1, bare: true }); X.fire(C, [sh[1] - 6, top + 170], 70, 150, { n: 2, smoke: 0, drift: 0.1, bare: true }); }
  C.glow(cx, top + 40, 260, '#ffc060', 0.6);
  hy.foe(C, 'stand', { at: [380, 640], h: 560, flip: true });
  // the fire sheeting over the hide: inside the silhouette, a hot wash rising from the hem, brighter at the edges
  EL.inFoe(C, F, () => {
    C.raw(`<rect x="0" y="${f(top - 20)}" width="1120" height="700" fill="${C.lin('#b0501e', '#1a0a06', 90)}" opacity="0.45"/>`);
    C.raw('<g opacity="0.42">'); X.fire(C, [380, 700], 300, 560, { n: 7, smoke: 0, drift: 0.05, bare: true }); C.raw('</g>');
    // licks of flame running up the cloth, darker gaps between them where the cloak still shows
    for (let i = 0; i < 9; i++) { const x = 230 + i * 36 + (r() - 0.5) * 16, y0 = 660, y1 = top + 60 + r() * 120;
      C.raw(`<path d="M${f(x - 16)},${f(y0)} C${f(x - 26)},${f((y0 + y1) / 2)} ${f(x + 12)},${f((y0 + y1) / 2 - 40)} ${f(x + 4)},${f(y1)} C${f(x + 22)},${f((y0 + y1) / 2)} ${f(x + 6)},${f((y0 + y1) / 2 + 60)} ${f(x + 18)},${f(y0)}Z" fill="#fff0b8" opacity="0.55"/>`);
      if (i % 2) C.raw(`<path d="M${f(x + 20)},${f(y0)} C${f(x + 26)},${f(y1 + 160)} ${f(x + 34)},${f(y1 + 120)} ${f(x + 30)},${f(y1 + 80)}" stroke="#4a1a0a" stroke-width="6" fill="none" opacity="0.45"/>`); }
    // the settled inks flaring where they lie
    for (const [v, u, k] of [[0.72, 0.4, 'void'], [0.5, 0.25, 'toxin'], [0.3, 0.6, 'water'], [0.6, 0.75, 'frost'], [0.2, 0.3, 'lightning']]) { const q = EL.onFoe(F, v, u); EL.inkBlot(C, q, 15, k, { runs: 1 }); EL.glow(C, q, 50, k, 0.7); }
  });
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
  X.fire(C, [touch[0] + 4, touch[1] + 6], 34, 62, { n: 2, smoke: 0, drift: -0.2, bare: true });
  C.glow(touch[0], touch[1], 90, '#fff0b0', 0.7);
  console.error('  flashover: pinch', pin.map(Math.round), 'held', held.map(Math.round), 'touch', touch.map(Math.round), JSON.stringify(pose));
  C._R = R; return C.svg();
};

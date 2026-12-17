'use strict';
// Paper Spill (exhaust set; Catalyst). Chain: a candle burns on its dish -> the Catalyst, close, pinches a twisted paper
// spill in his inked fingers and holds its tip in the candle's flame -> the tip catches (char, a small flame of its
// own) -> the ink on his fingertips brightens, each nail its own colour: a little fire taken for the working.
// Anchor: the candle's wick (trace/ex__corpse_candle.json points.wick), pinned on a card point; the spill's tip sits
// just above the wick, in the flame; the near hand's pinch is solved to the spill's held end.
// Layers: glow -> candle -> him (close: head, shoulder, near arm) -> the spill (in front of the fingers' near side)
// -> the fingers again over it -> the tip's flame -> fingertip glows.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), EL = require('../parts_el'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D, TR = X.TRX('corpse_candle');
module.exports = () => {
  const C = hy.card('el_paper_spill', { land: [700, 200] }); P.inkDefs(C); const r = C.r;
  // the candle, large, its wick on a card point
  const wick = [740, 258], cs = 0.56, wi = TR.points.wick;
  const tipP = [wick[0] - 22, wick[1] - 30], dir = X.norm([1, -0.3]), SL = 200, held = [tipP[0] - dir[0] * SL, tipP[1] - dir[1] * SL];
  const at = [300, 700], sc = 2.0, o = { key: 'elementalist_catalyst', hide: ['sign', 'upperarm_f', 'forearm_f', 'hand_f', 'book'] };
  let pose = { torso: -4, head: 8 };
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.pinch(), held, { sh: [-170, 40], el: [0, 150] }).pose;
  // turn the hand so the pinch lies along the spill
  { let best = null; for (let h = -60; h <= 60; h += 5) { const p = Object.assign({}, pose, { hand_n: h }), R1 = EL.hero(C, p, at, sc, o), d = Math.hypot(R1.pinch()[0] - held[0], R1.pinch()[1] - held[1]) + Math.abs(R1.tipOf('index')[1] - held[1] + 30) * 0.3; if (!best || d < best.d) best = { d, p }; } pose = best.p; }
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.pinch(), held, { sh: [-170, 40], el: [0, 150] }).pose;
  const R = EL.hero(C, pose, at, sc, o), pin = R.pinch();
  C.glow(wick[0], wick[1] - 60, 340, '#ffc060', 0.6);
  K.lit(C, () => EL.pin(C, 'corpse_candle', wi, wick, 0, cs, { filter: 'url(#fig)' }));
  R.put();
  // the spill: a strip of written paper rolled and twisted into a long taper, thick at his fingers, thin at the tip
  const s0 = [pin[0] - dir[0] * 26, pin[1] - dir[1] * 26], nrm = [-dir[1], dir[0]], L = Math.hypot(tipP[0] - s0[0], tipP[1] - s0[1]);
  const at2 = (t, w) => [s0[0] + dir[0] * L * t + nrm[0] * w, s0[1] + dir[1] * L * t + nrm[1] * w], hw = t => 17 * (1 - t) + 4 * t + 2.5 * Math.sin(t * 22);
  const sideA = [], sideB = []; for (let i = 0; i <= 12; i++) { const t = i / 12; sideA.push(at2(t, hw(t))); sideB.push(at2(t, -hw(t))); }
  C.raw(`<path d="${D(sideA.concat(sideB.reverse()), true)}" fill="${C.lin('#f2e6c6', '#b8a47c', 0)}" stroke="#1e140c" stroke-width="3" stroke-linejoin="round"/>`);
  // the twist: slanting turns of the strip, a written line showing on two of them
  for (let i = 1; i < 11; i++) { const t = i / 11, a = at2(t - 0.03, hw(t)), b = at2(t + 0.03, -hw(t)); C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f((a[0] + b[0]) / 2 + 3)},${f((a[1] + b[1]) / 2)} ${f(b[0])},${f(b[1])}" stroke="#5a4428" stroke-width="1.8" fill="none" opacity="0.75"/>`);
    if (i % 3 === 1) { const c = at2(t + 0.02, 0); C.raw(`<path d="M${f(c[0] - 6)},${f(c[1] - 2)}l5,1l4,-1" stroke="#2a2040" stroke-width="1.6" fill="none" opacity="0.7"/>`); } }
  // its burning end: charred back from the tip, catching
  S.charOn(C, [at2(0.8, hw(0.8)), at2(0.9, hw(0.9) * 0.6), at2(1, 0), at2(0.9, -hw(0.9) * 0.6), at2(0.8, -hw(0.8))], 6, { inward: at2(0.7, 0) });
  R.over(['hand_n']);
  X.fire(C, [tipP[0] + 4, tipP[1] + 6], 30, 54, { n: 2, smoke: 0, drift: 0.15, bare: true });
  // the fingertips: each nail's ink brightening
  const TIPC = { thumb: 'toxin', index: 'fire', middle: 'frost', ring: 'lightning', little: 'water' };
  for (const [k, c] of Object.entries(TIPC)) { const q = R.tipOf(k); EL.glow(C, q, 34, c, 0.85); C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.2" fill="${EL.INKC[c].lit}" opacity="0.9"/>`); }
  S.smoke(C, [[tipP[0] + 6, tipP[1] - 30], [tipP[0] + 20, tipP[1] - 90], [tipP[0] + 4, tipP[1] - 150], [tipP[0] + 26, tipP[1] - 200]], 14, { op: 0.35 });
  console.error('  paper spill: pinch', pin.map(Math.round), 'held', held.map(Math.round), JSON.stringify(pose));
  C._R = R; return C.svg();
};

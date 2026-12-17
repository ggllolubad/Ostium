'use strict';
// Spatter. Seen wide, the figure small: the pen arm flicked up and forward, the other arm thrown back for balance.
// Chain: the elementalist flicks his brass reservoir pen overhand -> lightning ink leaves the nib as one tapering whip
// that comes apart into a spray of drops, a few heavy and many small -> the heavy ones are coming down on the foes of the
// line -> where the first drops have already landed, each foe's breast carries a wet blot that crackles (1 Volatile of
// the attuned course on every foe).
// Anchors: the pen is in his far fist and lies along the fist's own axis; the sheet starts on the nib (the pen's image
// point through its placement); each gout lies on the line from the arc to a measured point of its foe's breast; the
// blots and forks are clipped to the foes.
// Layers: foes; their blots and forks (in each foe); hero; pen; his fist over it; the sheet; the three gouts and drops.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_flung_ink', C = hy.card(id, { land: [760, 280], course: 'lightning' });
  P.inkDefs(C);
  const Fs = [hy.foe(C, 'stand', { at: [1040, 600], h: 370, back: true }), hy.foe(C, 'stand', { at: [890, 604], h: 340, back: true }), hy.foe(C, 'recoil', { at: [720, 608], h: 380 })];
  const hits = [EL.onFoe(Fs[2], 0.62, 0.34), EL.onFoe(Fs[1], 0.62, 0.36), EL.onFoe(Fs[0], 0.64, 0.36)];
  hits.forEach((h, i) => { const F = Fs[2 - i]; EL.glow(C, h, 60, 'lightning', 0.9);
    EL.inFoe(C, F, () => { EL.inkBlot(C, h, 15 - i, 'lightning', { runs: 1, a: i * 40 });
      for (const [an, L] of [[-150, 34], [-60, 44], [20, 30], [110, 40]]) { const a = (an + i * 25) * Math.PI / 180; C.raw(FX.bolt(C.r, [[h[0], h[1]], [h[0] + Math.cos(a + 0.4) * L * 0.5, h[1] + Math.sin(a + 0.4) * L * 0.5], [h[0] + Math.cos(a) * L, h[1] + Math.sin(a) * L]], 3, FX.COL.lightning)); } }, 10); });
  const sc = 0.78, at = [170, 452], o = { hide: ['sign', 'book'], hand: 'hand_f', hmin: -170, hmax: 170 };
  const pose = EL.aimFar(C, { torso: 10, head: -8, upperarm_f: -118, forearm_f: 66, upperarm_n: 44, forearm_n: 70, hand_n: 30, thigh_n: -34, shin_n: 36, thigh_f: 30, shin_f: 6 }, at, sc, -34, o, 0);
  const R = EL.hero(C, pose, at, sc, o), ax = R.gripAxis(0), g = R.grip();
  const gI = [360, 380], nI = [40, 874], s = 0.24 * sc, a = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - Math.atan2(nI[1] - gI[1], nI[0] - gI[0]) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q), nib = T(nI);
  P.ground(C, 200, 110, 604);
  // the flick: two swept strokes behind the pen's swing
  for (const k of [0, 1]) P.dry(C, [[nib[0] - 110 + k * 20, nib[1] - 20 - k * 26], [nib[0] - 60 + k * 10, nib[1] - 40 - k * 16], [nib[0] - 12, nib[1] - 12 - k * 8]], 7 - k * 2, C.pal[3], { dry: 1, op: 0.45, bristles: 4, body: false });
  R.put();
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the flick: ONE tapering whip of ink off the nib, along the pen's own line, thinning as it climbs and coming apart
  // at its end into a spray: a few heavy teardrops, each on its way down to one foe's blot, and many small ones
  const last = hits[2], apex = [(nib[0] + last[0]) / 2 + 20, Math.min(nib[1], last[1]) - 150];
  const B = t => [(1 - t) * (1 - t) * nib[0] + 2 * t * (1 - t) * apex[0] + t * t * last[0], (1 - t) * (1 - t) * nib[1] + 2 * t * (1 - t) * apex[1] + t * t * last[1]];
  EL.glow(C, B(0.35), 150, 'lightning', 0.35);
  EL.ribbon(C, Array.from({ length: 9 }, (_, i) => B(i / 8 * 0.42)), t => 1.2 + 12 * (1 - t) ** 1.5 * Math.min(1, t * 9 + 0.25), 'lightning', { seed: 3, twist: [], streaks: 2, ends: 'none', edge: 1.8 });
  // the big drops: one per foe, on the line from the whip's end region down to that foe's blot
  [[0.5, 0, 11, 0.5], [0.66, 1, 9, 0.46], [0.82, 2, 8, 0.44]].forEach(([t, i, r, k]) => { const q = B(t), h = hits[i], e = [q[0] + (h[0] - q[0]) * k, q[1] + (h[1] - q[1]) * k]; EL.drop(C, e, r, 'lightning', [h[0] - q[0], h[1] - q[1]]); EL.drop(C, [e[0] + (h[0] - e[0]) * 0.55 + 5, e[1] + (h[1] - e[1]) * 0.55], r * 0.42, 'lightning', [h[0] - q[0], h[1] - q[1]]); });
  // the small ones, scattered off the arc beyond the whip's end, sizes all different
  [[0.44, -8, 5], [0.47, 12, 3], [0.53, -16, 2.2], [0.57, 9, 4], [0.61, -6, 2.6], [0.69, 14, 3.2], [0.73, -12, 2], [0.77, 4, 4.4], [0.86, -9, 2.4], [0.9, 10, 3], [0.94, -2, 1.8]].forEach(([t, dy, r]) => { const q = B(t), q1 = B(t + 0.03); EL.drop(C, [q[0], q[1] + dy], r * 1.45, 'lightning', [q1[0] - q[0], q1[1] - q[1] + 0.5]); });
  return C.svg();
};

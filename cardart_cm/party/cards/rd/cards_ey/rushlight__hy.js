'use strict';
// Rushlight (exhaust set, Hexweaver). Chain: a rush, lit from a fire that already burns (Kindled), pinched in its iron
// nip -> the Hexweaver holds it up by the nip's stem, close, to a foe's face -> the foe rears back from the small
// flame, its eyes on it -> in that light the Hex mark on it (the knotted cord at its throat) darkens and smokes (Hex
// and Doom). Close crop: her head and raised near arm at the left, the foe's hood and shoulders at the right.
// Anchor: her near fist (solved up and out toward the foe); the nip's stem is pinned in it; the foe is placed so its
// face is just beyond the flame (from the flame's measured point).
// Layers: foe -> its darkened cord -> hero -> the nip and rush -> her fist again over the stem -> the flame's light.
const K = require('../r2kit'), P = require('../r2parts'), Y = require('../parts_ey'), X = Y.HX, { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('rushlight', { land: [640, 170], course: 'fire' });   // the rush's own warm light
  const A = require('../parts_pv'); P.inkDefs(C); Y.defs(C);
  const sc = 1.62, o = { at: [250, 560], scale: sc, rot: 0, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const near = X.reach({ torso: -6, head: -14 }, o, 'n', [600, 250], { sh: [-160, 40], el: [-90, 90] }), Fn = near.c;
  // where the flame will stand (a dry run of the nip on a scratch card), and the foe's face just past it
  const NO = { rush: 170, slant: 34, fs: 1.7, thick: 2.7, own: true }, N0 = Y.rushNip(Y.blank(), Fn, -80, 100, NO);
  const F = hy.foeAt(C, 'recoil', 'head', [N0.flame[0] + 104, N0.flame[1] + 34], { h: 560 });
  Y.charCord(C, F, { w: 13, smokeUp: 90 });
  A.halo(C, N0.flame, 420, 0.5, '#ffae58');
  const R = X.draw(C, near.pose, o);
  const N = Y.rushNip(C, Fn, -80, 100, NO);
  X.draw(C, near.pose, o, { only: ['hand_n'] });
  // the flame: rooted along the last charred inch of the rush, one tall tongue and its small ones, a blue-dark heart at the pith
  { const e = N.rushEnd, b = N.rushRoot, l = Math.hypot(e[0] - b[0], e[1] - b[1]), u = [(e[0] - b[0]) / l, (e[1] - b[1]) / l], q = d => [e[0] - u[0] * d, e[1] - u[1] * d + 3]; A.halo(C, [e[0], e[1] - 34], 120, 0.85, '#ffb860'); A.flames(C, [{ b: q(16), a: -96, L: 62, w: 22, s: 5, ph: 1 }, { b: q(7), a: -90, L: 122, w: 34, s: 9, ph: 2 }, { b: q(0), a: -80, L: 74, w: 24, s: -6, ph: 4 }], { glow: 0.5 }); C.raw(`<path d="M${q(20).map(f)}L${q(-2).map(f)}" stroke="#2a1208" stroke-width="7" stroke-linecap="round"/><path d="M${q(17).map(f)}L${q(1).map(f)}" stroke="#ff9a3a" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4"/>`); for (const [dx, dy, r] of [[-22, -120, 2], [16, -146, 1.6], [34, -96, 1.8]]) A.fleck(C, [e[0] + dx, e[1] + dy], r, [0.1, -1], 3); }
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: [near.a, near.b, Math.round(near.d)], Fn, head: F.head })); for (const q of [Fn, N.flame, F.head]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};

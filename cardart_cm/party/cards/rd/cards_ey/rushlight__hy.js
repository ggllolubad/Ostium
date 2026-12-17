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
  const C = hy.card('rushlight', { land: [720, 220] }); P.inkDefs(C); Y.defs(C);
  const sc = 1.62, o = { at: [250, 560], scale: sc, rot: 0, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] };
  const near = X.reach({ torso: -6, head: -14 }, o, 'n', [600, 250], { sh: [-160, 40], el: [-90, 90] }), Fn = near.c;
  // where the flame will stand (a dry run of the nip on a scratch card), and the foe's face just past it
  const NO = { rush: 170, slant: 22, fs: 1.7 }, N0 = Y.rushNip(Y.blank(), Fn, -80, 100, NO);
  const F = hy.foeAt(C, 'recoil', 'head', [N0.flame[0] + 104, N0.flame[1] + 34], { h: 560 });
  Y.charCord(C, F, { w: 13, smokeUp: 90 });
  // the flame's light on the foe's hood, on the side toward it
  { const cid = 'rf' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})"><circle cx="${f(N0.flame[0] + 30)}" cy="${f(N0.flame[1] + 10)}" r="150" fill="${Y.S.EMBER}" opacity="0.45" filter="url(#eyb14)"/></g>`); }
  const R = X.draw(C, near.pose, o);
  const N = Y.rushNip(C, Fn, -80, 100, NO);
  X.draw(C, near.pose, o, { only: ['hand_n'] });
  if (DBG) { console.warn('  HY x: ' + JSON.stringify({ near: [near.a, near.b, Math.round(near.d)], Fn, head: F.head })); for (const q of [Fn, N.flame, F.head]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`); }
  return C.svg();
};

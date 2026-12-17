'use strict';
// Stilled Shadow (fourth attempt: the shadow is on a wall). Chain: a lamp low in front and to the left lights a stone
// wall -> a foe stands before the wall mid-swing, cleaver raised, facing the Oracle -> the lamp throws its shadow large
// and upright on the wall behind it, offset to the right -> the Oracle, standing clear of the shadow at the right, drives
// a long iron nail with her fist through the shadow's raised forearm into the stone -> the foe's real forearm is held
// frozen at the same point, and bleeds there (Deal 2; if Marked, Delay it).
// Anchor: the lamp Lp and the foe's own drawing. The shadow is hy.foe drawn again, enlarged k about the lamp
// (O.wallShadow), so every shadow point is the projection of the foe's point; the nail's point is the shadow's
// forearm at t along elbow->hand (measured from the foe hy.foe returns, then mapped); the wound is the same t on the
// real forearm (the unmapped point). Her far arm is solved so the forearm runs along the nail and the fist sits on its
// head (the punch drives it in); the whole figure is shifted by what the solve leaves over.
// Layers: wall (lit from Lp) -> floor -> the shadow on the wall, clipped to it -> its continuation across the floor ->
// the nail's crack in the stone -> the foe -> the wound on its forearm -> the Oracle -> the nail -> her fist again over
// its head -> the strike's flash and grit.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const yb = 500, Lp = [-180, 310], k = 1.7;
  const C = hy.card('or_stopped_sand', { land: [60, 330] }); P.inkDefs(C);
  const W = O.wall(C, yb, Lp, { lf: [0, 330], lr: 1150, dark: 0.92, warm: 0.3 });
  O.flags(C, yb, { vp: [560, -300], lp: [260, 560], lr: 520, col: '#6a6054', lop: 0.4 });
  // the foe, facing right (toward her), its cleaver arm raised forward
  const fo = { at: [200, 630], h: 440, flip: true, F: [[-175, -430], [-165, -540]] };
  const Fm = hy.foe(C, 'raise', Object.assign({ measure: true }, fo));
  // its shadow on the wall, and across the floor from its feet to the wall's foot (the floor part: the foe's outline
  // below the height whose shadow meets the wall's foot, laid back along the light to the wall)
  const SH = O.wallShadow(C, 'raise', fo, Lp, k, { clip: W.cid, op: 0.9 });
  { const yc = Lp[1] + (yb - Lp[1]) / k, sp0 = O.spanAt(O.foePoly(Fm), fo.at[1] - 6), sp1 = O.spanAt(O.foePoly(Fm), yc), a = SH.map([sp1[0], yc]), b = SH.map([sp1[1], yc]);
    C.raw(`<path d="${O.D([[sp0[0] + 4, fo.at[1] - 4], [a[0], yb], [b[0], yb], [sp0[1] - 4, fo.at[1] - 4]], true)}" fill="#0c0608" opacity="0.62" filter="url(#soft)"/>`); }
  // the nail's point: on the shadow's forearm, a little past its middle
  const tN = 0.14, foreAt = (F, t) => O.lerp(F.elbow, F.hand, t), real = foreAt(Fm, tN), pin = SH.map(real);
  // the stone cracked round the point (under the shadow, so the cracks read in it as darker lines and lit lips)
  P.crack(C, [pin[0] + 3, pin[1] + 2], [0.85, 0.5], 46, { w: 4 }); P.crack(C, [pin[0] - 3, pin[1] - 2], [-0.7, -0.6], 38, { w: 3.5 });
  // the foe
  hy.foe(C, 'raise', fo);
  P.ground(C, fo.at[0], 90, fo.at[1] - 2, 0.5);
  // the wound on its real forearm where the shadow's is nailed: a dark puncture, blood running down the arm's under side
  { const A = O.foeArm(Fm), t = tN, c = A.c(t); C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="6" ry="5" fill="#160204" stroke="#4a0606" stroke-width="2"/>`);
    P.blood(C, [c[0] + 1, c[1] + 4], 7, { runs: 1, run: 26, fleck: 0 }); }
  // the Oracle at the right, mirrored (facing left), her far arm thrust up along the nail, fist on its head
  const Ln = 138, o = { at: [1000, 500], scale: 1.36, mirror: true, hide: ['hourglass', 'robe_front'], hand: 'hand_f' };
  const base = { torso: 34, head: -26, upperarm_n: 26, forearm_n: 40, hand_n: 0, hand_f: 0 };
  // the nail lies in her fist square to the forearm (the rig's grip, R.gripAxis), its point coming out of the little-
  // finger side: the fist is solved so the point, Ln below the fist along that axis, lands on the pin
  const want = O.norm([0.52, -0.85]);   // the nail stabbed down and in: from the point up to the right, to her fist
  const tipOf = R => { const q = R.fist('f'), ax = R.gripAxis('f'); return [q[0] - ax[0] * Ln, q[1] - ax[1] * Ln]; };
  const b = O.reach(C, base, 'f', pin, o, { ua: [-170, 40], fa: [-140, 10], score: R => { const h = tipOf(R), ax = R.gripAxis('f'); return Math.hypot(h[0] - pin[0], h[1] - pin[1]) * 0.5 + 400 * (1 - (ax[0] * want[0] + ax[1] * want[1])); } });
  const R0 = O.hero(C, b.pose, o), h0 = tipOf(R0), o2 = Object.assign({}, o, { at: [o.at[0] + pin[0] - h0[0], o.at[1] + pin[1] - h0[1]] });
  const R = O.hero(C, b.pose, o2), fist = R.fist('f'), ax = R.gripAxis('f');
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_ss.txt', JSON.stringify({ pin, fist, at: o2.at, pose: b.pose, miss: Math.hypot(tipOf(R)[0] - pin[0], tipOf(R)[1] - pin[1]), sh: [SH.map(Fm.elbow), SH.map(Fm.hand), SH.map(Fm.blade), SH.map(Fm.top)] }));
  R.put();
  // the nail: point in the stone at the pin, the shank up through her fist, its head standing out above her thumb
  const N = O.spike(C, pin, ax, Ln + 34, { w: 11 });
  R.over(['hand_f']);
  // the blow: a flash where the point bites the stone, grit thrown out from it
  C.glow(pin[0], pin[1], 40, '#f6e2b8', 0.35);
  P.chip(C, [pin[0] - 26, pin[1] - 14], 25, 0.32, '#9a8e7c'); P.chip(C, [pin[0] - 12, pin[1] + 22], -40, 0.26, '#9a8e7c'); P.chip(C, [pin[0] - 40, pin[1] + 8], 70, 0.22, '#9a8e7c');
  for (const [dx, dy, L] of [[-1, -0.4, 26], [-0.9, 0.5, 20]]) { const a = [pin[0] + dx * 10, pin[1] + dy * 10]; P.dry(C, [a, [a[0] + dx * L * 0.5, a[1] + dy * L * 0.5], [a[0] + dx * L, a[1] + dy * L]], 3.2, '#cfc2a8', { dry: 0.7, body: true, op: 0.6, bristles: 3 }); }
  C._R = R; return C.svg();
};

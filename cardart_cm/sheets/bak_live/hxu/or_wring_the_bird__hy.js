'use strict';
// Blood Feather (or_wring_the_bird, Augur; third attempt, a close crop on the hands). Chain: the Augur -> grips a large
// black feather by its bare quill, dagger-fashion -> drives the quill's point into the back of her other hand (Lose 1
// HP) -> her blood wells round the point and climbs the hollow quill and up the barbs beside the shaft (Gain 3 Omen).
// Anchor: her lower fist (solved low in the frame, forearm near level); the point sits on the hand's drawn top outline 16
// px wrist-ward of the fist's middle (the back of the hand, not the curled fingers), set in 7 px. The feather runs from
// there along U (12 degrees off plumb, away from her); her upper fist is solved to the quill 140 px up from the point
// with the fist's grip axis (square to the forearm) kept along U. Both arms come in from the frame's left edge with
// their shoulders off the frame; the rig is drawn arms-only, each arm from its own solve (the rig has no far upper arm,
// so the two arms are two solves of the near arm; the upper one's rig is turned 50 degrees so its shoulder leaves the
// frame).
// Layers: pale limewash ground (light from the upper right) -> the lower arm -> the blood run toward the knuckles, its
// drops -> the bead at the point -> the feather (drawn: horn quill with blood in it, vanes of separate barbs, the red up
// the barbs beside the shaft) -> the upper arm, its fist round the quill.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_wring_the_bird', C = hy.card(id, { land: [760, 160] }); P.inkDefs(C);
  // ---- the ground: pale limewash on a wall close behind, mottled, the light on it from the upper right
  { const gid = 'lw' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="760" cy="170" r="900"><stop offset="0" stop-color="#e2d6c0"/><stop offset="0.45" stop-color="#b4a690"/><stop offset="1" stop-color="#5a5048"/></radialGradient>`);
    let s2 = `<rect x="-10" y="-10" width="1140" height="632" fill="url(#${gid})"/>`; for (let i = 0; i < 46; i++) { const x = C.r() * 1120, y = C.r() * 612, rr = 30 + C.r() * 120; s2 += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr)}" ry="${f(rr * (0.5 + C.r() * 0.5))}" fill="${C.r() < 0.5 ? '#fff4e0' : '#5a4a3a'}" opacity="${f(0.04 + C.r() * 0.05)}" filter="url(#soft)"/>`; }
    for (let i = 0; i < 4; i++) { let x = 600 + C.r() * 480, y = C.r() * 300, d = `M${f(x)},${f(y)}`; for (let j = 0; j < 6; j++) { x += (C.r() - 0.5) * 40; y += 14 + C.r() * 20; d += ` L${f(x)},${f(y)}`; } s2 += `<path d="${d}" fill="none" stroke="#6a5c4c" stroke-width="1" opacity="0.4"/>`; }
    C.raw(s2); }
  // ---- her two arms, in from the frame's left edge (shoulders and body off the frame; the rig is drawn arms-only, each
  // arm from its own solve, since the rig has no far upper arm): the LOWER fist is the one pricked, its back up; the
  // UPPER fist holds the quill like a dagger (forearm level, so the fist's grip lies plumb along the quill)
  const SC = 3.9, base = { torso: 0, head: 0 }, hide = ['hourglass', 'robe_front'];
  const lev = t => (R, p) => { if (p.forearm_n - p.upperarm_n > 10) return 999; const a = R.J('forearm_n'), b = R.J('hand_n'); return Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI - t) * 1.5; };
  const arm = (shoulder, target, score, rot = 0) => { const o = { cls: 'oracle_augur', at: [0, 0], scale: SC, rot, hide }, R0 = O.hero(C, base, o), s0 = R0.J('upperarm_n'); o.at = [shoulder[0] - s0[0], shoulder[1] - s0[1]];
    let rr; for (let it = 0; it < 4; it++) { rr = O.reach(C, base, 'n', target, o, { score }); const q = rr.q; if (Math.hypot(q[0] - target[0], q[1] - target[1]) < 3) break; o.at = [o.at[0] + target[0] - q[0], o.at[1] + target[1] - q[1]]; }
    const R = O.hero(C, Object.assign({}, base, rr.pose), o); return { o, rr, R, sh: R.J('upperarm_n') }; };
  const NT = [650, 496];
  const A = arm([40, 700], NT, lev(8)), RA = A.R;
  // the place the point goes in: the lower hand's topmost drawn point, 10 px in toward the fist's middle
  // (on the back of the hand behind the knuckles, toward the wrist: the top of the hand's drawn outline 16 px wrist-ward
  // of the fist's middle, set in 7 px), so the quill is plainly in the skin, not held in the curled fingers
  const hc = RA.fist('n'), hx = hc[0] - 16, topPts = RA.pts('hand_n').filter(q => Math.abs(q[0] - hx) < 6), top = topPts.reduce((b, q) => q[1] < b[1] ? q : b, topPts[0]), Pt = [top[0], top[1] + 7];
  const U = (() => { const a = -68 * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; })();
  const CAL = 196, tF = [Pt[0] + U[0] * 140, Pt[1] + U[1] * 140];
  const B = arm([-40, 300], tF, (R, p) => { if (p.forearm_n - p.upperarm_n > 10) return 999; const g = R.gripAxis('n'), d = Math.abs(g[0] * U[0] + g[1] * U[1]); return (1 - d) * 300 + Math.abs(p.forearm_n - p.upperarm_n) * 1.2; }, -50), RB = B.R, qf = RB.fist('n');
  // ---- the lower arm, then the blood on the back of its hand
  RA.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  // the bead welling round the point, and one run down over the side of the hand to its lower edge, a drop falling
  // the run goes the other way from the quill: along the top of the hand toward the knuckles (the hand's drawn top
  // outline), then over its front edge, where a drop falls
  { const hb = RA.bbox('hand_n'), topAt = x => { const q = RA.pts('hand_n').filter(p => Math.abs(p[0] - x) < 6); return q.length ? Math.min(...q.map(p => p[1])) : Pt[1]; };
    const x1 = Pt[0] + 26, x2 = Math.min(hb[2] - 6, Pt[0] + 46), p1 = [x1, topAt(x1) + 5], p2 = [x2, topAt(x2) + 12], p3 = [x2 + 4, topAt(x2) + 36];
    O.bloodRun(C, [[Pt[0] + 4, Pt[1] + 3], p1, p2, p3], 10, 7);
    P.bloodDrop(C, [p3[0] + 2, p3[1] + 34], 8); P.bloodDrop(C, [p3[0] + 3, p3[1] + 78], 6); }
  P.blood(C, [Pt[0], Pt[1] + 2], 15, { runs: 0, fleck: 0 });
  // ---- the feather: point in the hand, up; blood climbed into the vane's foot
  const Fq = O.quillFeather(C, Pt, U, { cal: CAL, L: 290, w: 76, blood: 0.5, side: 1 });
  // ---- the upper arm over it, the fist round the quill
  RB.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ pB: B.rr.pose, pA: A.rr.pose, elB: RB.J('forearm_n'), shA: A.sh, shB: B.sh, Pt, qf, tF, dA: A.rr.d, dB: B.rr.d, hc, gax: RB.gripAxis('n'), tip: Fq.tip }));
  return C.svg();
};

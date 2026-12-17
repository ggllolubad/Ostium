'use strict';
// Bonesaw. Chain: a foe throws its arm up against the duelist -> braced and leaning back, he lays the bonesaw (the
// card's own bow saw) across its raised forearm, the arm through the saw's frame, and draws the stroke (the to and
// fro brushed off the blade's near end) -> the teeth are half way into the limb: blood beads along the kerf, runs
// down the under side of the forearm to the elbow and falls from there, bone flecks spitting from the cut (Bleed;
// Rite: every physical card on a foe bleeds it).
// Anchor: the saw in his fist. Its toothed edge is traced (trace/du_serrated_rhythm.json: line 'teeth' is the root
// of the teeth, 'toothH' how far they stand below it) and carried through the saw's pin. The foe is placed FROM that
// edge: the middle of its forearm (hy.foe's measured arm) lies on the line half way down the teeth, and the arm is
// drawn again over the lower half of the teeth, so they stand half into it. The blood follows the forearm's own
// under edge. Layers: foe, saw, hero (fist over the handle), the arm again over the teeth's tips, kerf blood, run,
// drops, bone flecks, stroke marks.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_serrated_rhythm', { land: [680, 300] });
  const pose = { torso: -8, head: -2, upperarm_n: -50, forearm_n: -6, hand_n: -6, upperarm_f: -100, forearm_f: 0, thigh_n: -40, shin_n: 10, thigh_f: 24, shin_f: 36, cape: -16 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [290, 470], scale: 1.02, hide: ['rapier', 'dagger'], hand: 'hand_n' });
  // the saw: handle through his fist, frame up, blade along below with its teeth down, turned so the blade runs level
  const id = 'du_serrated_rhythm', T = D.feats(id), gI = [150, 712], eI = [262, 620], sc = 0.27, Lh = Math.hypot(eI[0] - gI[0], eI[1] - gI[1]) * sc;
  const G = D.grip(R), t0 = T.lines.teeth[0], t1 = T.lines.teeth[1], tA = D.deg([t1[0] - t0[0], t1[1] - t0[1]]), base = G.ang - D.deg([eI[0] - gI[0], eI[1] - gI[1]]), off = -tA - base - 4;
  const toC = q => P.pinAt(gI, G.g, base + off, sc, q), r0 = toC(t0), r1 = toC(t1), tu = D.norm([r1[0] - r0[0], r1[1] - r0[1]]), tn = [-tu[1], tu[0]], th = T.toothH * sc * 0.88;   // root line on the card, its down normal, the teeth's height
  const onLine = (k, d) => [r0[0] + (r1[0] - r0[0]) * k + tn[0] * d, r0[1] + (r1[1] - r0[1]) * k + tn[1] * d];
  const bite = onLine(0.74, th * 0.5);   // on the blade's far part, half way down the teeth
  // the foe: its forearm raised across the blade, through the saw's frame, its open hand above the blade's back
  const Fo = { h: 450, F: [[-100, -410], [-196, -520]] }, m = hy.foe(C, 'reach', Object.assign({ at: [0, 0], measure: true }, Fo)), q0 = D.foeArm(m).c(0.5), fat = [bite[0] - q0[0], bite[1] - q0[1]];
  const F = hy.foe(C, 'reach', Object.assign({ at: fat }, Fo)), A = D.foeArm(F);
  P.ground(C, 300, 200); P.ground(C, F.outline[0][0] + 90, 150);
  K.lit(C, () => { D.hold(C, R, 'n', id, gI, eI, Lh, { off }); R.draw(); });
  // the teeth half into the limb: the arm drawn again over the lower half of the teeth, across its own width only
  const hw = A.r(0.5) / Math.abs(A.u[0] * tn[0] + A.u[1] * tn[1]) + 5, kk = ((bite[0] - r0[0]) * tu[0] + (bite[1] - r0[1]) * tu[1]) / Math.hypot(r1[0] - r0[0], r1[1] - r0[1]), dk = hw / Math.hypot(r1[0] - r0[0], r1[1] - r0[1]);
  const cid = 'bs' + C.id_(); C.def(`<clipPath id="${cid}"><path d="M${[onLine(kk - dk, th * 0.46), onLine(kk + dk, th * 0.46), onLine(kk + dk, th + 6), onLine(kk - dk, th + 6)].map(q => q.map(f).join(',')).join('L')}Z"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`); hy.foe(C, 'reach', Object.assign({ at: fat }, Fo)); C.raw('</g>');
  // the kerf: where the limb's two edges meet that line; blood beads along it
  const cross = k => { const e = k < 0 ? A.top : A.bot, a = e(0.1, 1), b = e(0.9, 1), d0 = (a[0] - bite[0]) * tn[0] + (a[1] - bite[1]) * tn[1], d1 = (b[0] - bite[0]) * tn[0] + (b[1] - bite[1]) * tn[1], t = d0 / (d0 - d1); return [a[0] + (b[0] - a[0]) * t - tn[0] * th * 0.04, a[1] + (b[1] - a[1]) * t - tn[1] * th * 0.04]; };
  const k0 = cross(-1), k1 = cross(1), kl = k0[0] < k1[0] ? [k0, k1] : [k1, k0];
  D.bloodRun(C, [[kl[0][0] + 3, kl[0][1]], [(k0[0] + k1[0]) / 2, (k0[1] + k1[1]) / 2 + 1.5], [kl[1][0] - 3, kl[1][1]]], 5.5, 5, { bead: false });
  for (const [t, r] of [[0.2, 3.4], [0.55, 4.4], [0.86, 3]]) { const q = [kl[0][0] + (kl[1][0] - kl[0][0]) * t, kl[0][1] + (kl[1][1] - kl[0][1]) * t + 3]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${r}" fill="#7a0c08" stroke="#240302" stroke-width="1.2"/><circle cx="${f(q[0] - r * 0.3)}" cy="${f(q[1] - r * 0.3)}" r="${f(r * 0.32)}" fill="#f4d8d0" opacity="0.8"/>`); }
  // the run: from the kerf's low end down the under side of the forearm to the elbow, where it gathers and falls
  const tk = ((k1[0] - A.e[0]) * A.u[0] + (k1[1] - A.e[1]) * A.u[1]) / A.L, run = [[k1[0], k1[1] + 2], A.bot(Math.max(0.12, tk - 0.14), 0.97), A.bot(0.1, 0.98), A.bot(-0.05, 1.0)];   // from where the under edge meets the kerf
  D.bloodRun(C, run, 7.5, 5); const el = run[run.length - 1];
  // the drops off it: uneven in size, gap and line, the nearest still drawn out from the bead, the last small
  for (const [dx, dy, r] of [[-1, 30, 5.6], [3, 58, 3.2], [-4, 126, 4.6], [5, 150, 2.4], [0, 228, 3.6]]) P.bloodDrop(C, [el[0] + dx, el[1] + dy], r);
  // bone flecks spat from the kerf, up and out either side
  for (const [dx, dy, a, s] of [[-30, -34, 20, 0.35], [-48, -16, -40, 0.3], [36, -40, 60, 0.32], [54, -18, 10, 0.28], [-10, -54, 80, 0.25]]) P.chip(C, [bite[0] + dx, bite[1] + dy], a, s, '#e8e0cc');
  // the rhythm: the to-and-fro of the stroke brushed off the blade's near end
  const b0 = onLine(0.03, -th * 0.6);
  for (const dy of [-14, 0, 14]) P.dry(C, [[b0[0] - 14, b0[1] + dy], [b0[0] - 74, b0[1] + dy - 2]], 6, C.pal[3], { dry: 1, op: 0.55, bristles: 3, body: false });
  return C.svg();
};

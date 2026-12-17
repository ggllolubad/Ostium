'use strict';
// Waxed Apron. Chain (close two-shot): a foe lunges in at right and rakes its claws down at the alchemist -> he
// turns into it, chin tucked into his shoulder, and takes it on the long waxed apron -> the claws skid off the wax:
// three bright scuffs down the leather that do not cut it, the wax beading where they dragged, the talons sliding off
// its edge (Gain Block).
// Stance: GUARD (new): close crop from the cap to the knees, leaning back a little, chin tucked down into the near
// shoulder, near arm hanging at his side, far arm hidden behind him; the apron is the biggest shape.
// 3D: the alchemist faces right; his near (left) side is toward us; the apron hangs down his front from the chest to
// the shin, its front edge toward the foe. The foe stands close at right facing left, its near arm reaching across
// and down to his thigh; the claws are on the apron's front face (nearer the foe than the coat's side).
// Anchors: the apron's front edge measured from the rig's own torso drawing (its right-most edge at each height); the
// claw tips set on that face at thigh height; the scuffs run up from the tips along the drag, clipped to the rig's
// drawn torso (limbMask), so they lie on the leather and stop at its edge; the foe's arm is set so its hand lands on
// the claw root.
// Layers: backdrop -> the foe (behind the apron's edge) -> the alchemist -> scuffs and wax beads (masked to his coat) ->
// the foe's forearm and claws over the apron -> the foe's eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('al_waxed_apron', { land: [600, 330] });
  P.inkDefs(C);
  const scale = 1.4, base = { newRest: true, torso: -6, head: 16 }, o = { scale, hide: ['flask', 'upperarm_f', 'forearm_f', 'hand_f'], at: [320, 505] };
  const R = A.hero(C, base, o);
  // the apron's front edge: the right-most point of the drawn torso at each height
  const tp = R.pts('torso').flat ? [].concat(...R.pts('torso').map(p => Array.isArray(p[0]) ? p : [p])) : [];
  const edgeAt = y => { let best = -Infinity; for (const q of tp) if (Math.abs(q[1] - y) < 14) best = Math.max(best, q[0]); return best; };
  // ---- the foe, close at right, lunging in: its near arm reaching across and down to the apron
  const yC = 430, xE = edgeAt(yC), tip = [xE - 36, yC];   // claw tips on the apron's face at the thigh
  const fat = [860, 650], h = 580, sF = h / 600;
  const handC = [tip[0] + 64, tip[1] - 84];   // the hand's root, up and to the right of the tips (claws hang from it)
  const toF = p => [(p[0] - fat[0]) / sF, (p[1] - fat[1]) / sF];
  const elbowC = [handC[0] + 150, handC[1] - 70];
  const F = hy.foe(C, 'reach', { at: fat, h, F: [toF(elbowC), toF(handC)] });
  // ---- the alchemist
  R.put();
  // scuffs on the wax: three bright drag marks down the leather above each claw, and wax beads pushed up at their ends
  const mid = A.limbMask(C, base, Object.assign({ only: ['torso'] }, o));
  C.raw(`<g mask="url(#${mid})">`);
  // the wax's sheen first: long glossy highlights down the apron's front, where the light catches it
  for (const [dx, y0, y1, w] of [[-12, 230, 420, 9], [-26, 450, 612, 8], [-48, 300, 380, 5]]) C.raw(`<path d="M${g(edgeAt(y0) + dx)},${g(y0)}Q${g(edgeAt((y0 + y1) / 2) + dx - 6)},${g((y0 + y1) / 2)} ${g(edgeAt(y1) + dx)},${g(y1)}" stroke="#fff2d4" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="0.42"/>`);
  // the scuffs: three bright drags down the wax that have not cut the leather (a pale glossy scrape with a thin dark
  // lip on one side), each ending at a talon's point; flecks of wax curled up along them
  const tips = [0, 1, 2].map(k => [tip[0] - 34 + k * 22, tip[1] - 6 + k * 8]);
  tips.forEach((t, k) => { const a = [t[0] - 10, t[1] - 150 + k * 16], m = [t[0] - 14, (a[1] + t[1]) / 2];
    const sg = 'sc' + C.id_(); C.def(`<linearGradient id="${sg}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(a[1])}" x2="0" y2="${g(t[1])}"><stop offset="0" stop-color="#f6e8c6" stop-opacity="0"/><stop offset="0.5" stop-color="#f6e8c6" stop-opacity="0.55"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0.95"/></linearGradient>`);
    C.raw(`<path d="M${g(a[0])},${g(a[1])}Q${g(m[0])},${g(m[1])} ${g(t[0])},${g(t[1])}" stroke="url(#${sg})" stroke-width="${7 - k * 1.2}" fill="none" stroke-linecap="round"/>`);
    C.raw(`<path d="M${g(a[0] + 5)},${g(a[1] + 6)}Q${g(m[0] + 5)},${g(m[1])} ${g(t[0] + 5)},${g(t[1] - 2)}" stroke="#2a160a" stroke-width="2" fill="none" opacity="0.7"/>`);
  });
  C.raw(`</g>`);
  // ---- the claws: three talons out of the foe's hand, hooked down, their points on the apron skidding off its edge
  const claw = (root, tp2, w) => { const m = [(root[0] + tp2[0]) / 2 - 22, (root[1] + tp2[1]) / 2 - 18], n = [tp2[1] - root[1], root[0] - tp2[0]], l = Math.hypot(n[0], n[1]), u = [n[0] / l * w, n[1] / l * w];
    const d = `M${g(root[0] + u[0])},${g(root[1] + u[1])}Q${g(m[0] + u[0] * 0.6)},${g(m[1] + u[1] * 0.6)} ${g(tp2[0])},${g(tp2[1])}Q${g(m[0] - u[0] * 0.6)},${g(m[1] - u[1] * 0.6)} ${g(root[0] - u[0])},${g(root[1] - u[1])}Z`;
    C.raw(`<path d="${d}" fill="${C.lin('#8a8070', '#2a241c', 0)}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${g(root[0] + u[0] * 0.5)},${g(root[1] + u[1] * 0.5)}Q${g(m[0] + u[0] * 0.4)},${g(m[1] + u[1] * 0.4)} ${g(tp2[0])},${g(tp2[1])}" stroke="#f0e6d0" stroke-width="1.8" fill="none" opacity="0.85"/>`); };
  const hd = F.hand, fu = [hd[0] - F.elbow[0], hd[1] - F.elbow[1]], fl = Math.hypot(fu[0], fu[1]), fn = [fu[0] / fl, fu[1] / fl];
  for (let k = 0; k < 3; k++) { const root = [hd[0] + fn[0] * 10 + (k - 1) * 12, hd[1] + fn[1] * 10 + (k - 1) * 9]; claw(root, tips[k], 11 - k * 1.5); }
  // a scrape of dust off the wax where the talons skid
  for (const [dx, dy, r] of [[-30, 14, 3], [-14, 22, 2.4], [6, 18, 2.8]]) C.raw(`<circle cx="${g(tip[0] + dx)}" cy="${g(tip[1] + dy)}" r="${r}" fill="#f0e0c0" opacity="0.8"/>`);
  A.foeEyes(C, F);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `apron tip ${tip.map(Math.round)} hand ${F.hand.map(Math.round)} edge430 ${xE.toFixed(0)} tp ${tp.length}\n`);
  return C.svg();
};

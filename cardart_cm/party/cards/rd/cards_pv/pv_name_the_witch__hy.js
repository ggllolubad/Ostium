'use strict';
// Name the Witch. Chain: the Pursuivant at the right (mirrored, facing left), his bow at his hip in his near hand ->
// holds his sealed writ of accusation up and out at the foe in his far fist: plain parchment, its writing as ink
// strokes, a red wax seal on a ribbon swinging below it -> the hooded foe at the left shrinks back (recoil): the ward on
// it, a pale glowing skin lying on its own cloak, peels and flakes off like burnt paper on the side the writ faces, the
// flakes curling and drifting away behind it (loses Ward); its eyes flare white-hot (Confesses).
// 3D: a stride and a half apart, both on the floor; the writ held out between them at his head height, its face turned
// three-quarters toward the foe and us.
// Anchors: the far fist solved onto a point ahead of his face (mirrored reach); the writ hangs from the measured fist;
// the ward skin is the foe's own outline; the flakes leave from points on the outline's side facing the writ.
// Layers: floor (fades) -> foe -> ward skin (clipped to the foe) -> peeling flakes -> eyes -> figure -> writ -> fist over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_name_the_witch', { land: [560, 160] });
  P.inkDefs(C);
  S.floorFade(C, 520, { col: '#3e3226', op: 0.85, band: 90 });
  const s = 0.82, o = { at: [790, 410], scale: s, mirror: true };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const rf = A.reach(C, {}, 'f', [hj[0] - 130 * s, hj[1] - 30 * s], o, { ua: [-180, 180, 6], fa: [-150, 20, 6] });
  const F = hy.foe(C, 'recoil', { at: [300, 612], h: 480, flip: true });
  // ---- the ward: a pale skin of light lying on the cloak, strongest on the side toward the writ, fading round the back
  const out = F.outline, Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  const cid = 'fw' + C.id_(), gid = 'fg' + C.id_(), xs = out.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  C.def(`<clipPath id="${cid}"><path d="${K.smooth(out, true, 0.75)}"/></clipPath><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(x1)}" y2="0"><stop offset="0" stop-color="#cfe8ee" stop-opacity="0.04"/><stop offset="0.6" stop-color="#cfe8ee" stop-opacity="0.16"/><stop offset="1" stop-color="#e8f8fc" stop-opacity="0.42"/></linearGradient>`);
  // the skin: a thin pale glow lying inside the cloak's edge (the light shows through it where it is thin), brightest on
  // the side toward the writ; it is broken where pieces have already peeled away
  const front = out.filter(p => p[0] > (x0 + x1) / 2 - 10).sort((a, b) => a[1] - b[1]);
  const mk = 'fm' + C.id_(); let z = 21; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const gaps = [0.22, 0.45, 0.66].map(t => { const i = Math.min(front.length - 2, Math.floor(t * (front.length - 1))); return A.lerp2(front[i], front[i + 1], 0.5); });
  C.def(`<mask id="${mk}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect width="1120" height="612" fill="url(#${gid})"/>${gaps.map(g => `<ellipse cx="${f(g[0])}" cy="${f(g[1])}" rx="34" ry="30" fill="#000"/>`).join('')}</mask>`);
  C.def(`<linearGradient id="${gid}m" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(x1)}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.15"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>`);
  C.raw(`<g clip-path="url(#${cid})" mask="url(#${mk})"><path d="${K.smooth(out, true, 0.75)}" fill="none" stroke="#bfe0ea" stroke-width="36" opacity="0.4"/><path d="${K.smooth(out, true, 0.75)}" fill="none" stroke="#eaf8fc" stroke-width="10" opacity="0.9"/></g>`);
  // the torn ends of the skin round each gap: a scorched brown lip curling up
  for (const g of gaps) for (const dy of [-26, 24]) { const q = [g[0] + 4, g[1] + dy]; C.raw(`<path d="M${f(q[0] - 14)},${f(q[1])}Q${f(q[0])},${f(q[1] - dy * 0.35)} ${f(q[0] + 12)},${f(q[1] - dy * 0.1)}" stroke="#7a4a22" stroke-width="3" fill="none" opacity="0.85"/><path d="M${f(q[0] - 12)},${f(q[1] - 1.5)}Q${f(q[0])},${f(q[1] - dy * 0.35 - 1.5)} ${f(q[0] + 10)},${f(q[1] - dy * 0.1 - 1.5)}" stroke="#f4fcff" stroke-width="1.6" fill="none" opacity="0.8"/>`); }
  // the flakes: thin curled pieces of the pale skin, lit on one face, edged in scorched brown, lifting off the front edge
  // and drifting back and up past the foe, getting smaller and fainter as they go
  const flake = (c, r, a, op) => { const pts = []; for (let k = 0; k < 7; k++) { const t = k / 7 * Math.PI * 2, rr = r * (0.55 + 0.45 * Math.abs(Math.sin(k * 1.9 + c[0]))); pts.push([c[0] + Math.cos(t + a) * rr, c[1] + Math.sin(t + a) * rr * 0.55]); }
    C.glow(c[0], c[1], r * 1.6, '#d8f0f6', op * 0.35); C.raw(`<g opacity="${f(op)}"><path d="${Dp(pts)}" fill="#e6f2f2" stroke="#6a4a2a" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f(pts[1][0])},${f(pts[1][1])}Q${f(c[0])},${f(c[1] - r * 0.2)} ${f(pts[4][0])},${f(pts[4][1])}" stroke="#a8c0c8" stroke-width="1.4" fill="none"/><path d="M${f(pts[5][0])},${f(pts[5][1])}L${f(pts[6][0])},${f(pts[6][1])}" stroke="#ffffff" stroke-width="1.6"/></g>`); };
  for (let k = 0; k < 24; k++) { const p0 = gaps[k % 3], d = Math.pow(rnd(), 0.8), c = [p0[0] + 18 - d * 260, p0[1] - 10 - d * 150 + (rnd() - 0.5) * 50 * (0.3 + d)];
    flake(c, 21 - d * 11 + rnd() * 5, rnd() * 6, 0.95 - d * 0.65); }
  // one arm thrown up before its face against the writ, the open hand turned toward it (drawn as a limb)
  { const k = 480 / 600, sh = [F.shoulder[0] - 18 * k, F.shoulder[1] + 26 * k], el = [sh[0] + 104 * k, sh[1] + 92 * k], wr = [F.head[0] + 176 * k, F.head[1] + 34 * k];   // beside the hood, clear of the face
    A.foeArm(C, sh, el, wr, k * 0.88, { hand: 'open' }); }
  // its eyes flare: a white-hot glow over the stock eyes
  for (const dx of [-14, 8]) { const e = [F.head[0] + dx * 0.8 * (480 / 600) * -1, F.head[1] - 2]; C.glow(e[0], e[1], 26, '#fff4d0', 0.6); }
  const R = A.hero(C, rf.pose, o); R.put();
  // ---- the writ in his far fist
  const fist = R.fist('f'), HH = 101.28 * s;
  A.parchment(C, [fist[0] + 4, fist[1] + 10], 1.3 * HH * 1.0, 1.7 * HH * 1.05, { turn: -0.78, lean: -6, sway: -12 });
  R.over(['hand_f']);
  A.log('pv_name_the_witch', `rf ${rf.d.toFixed(1)} fist ${fist.map(Math.round)} foeHead ${F.head.map(Math.round)}`);
  return C.svg();
};

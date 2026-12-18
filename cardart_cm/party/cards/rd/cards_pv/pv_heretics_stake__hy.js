'use strict';
// Heretic's Stake. OBJECT layout (new: a low, close still life of the aftermath; no crowd, no square, no figure): the
// stake tall and cut off by the frame top, rising out of a heap of half-burnt kindling.
// Chain: a charred stake, black and split in long cracks glowing orange deep inside -> an iron chain hangs slack from a
// staple on it in two real catenary loops, its end trailing down onto the heap with an open shackle -> the heap at its
// foot: half-burnt faggots seen side-on (charred ends, ember cracks), a soft mound of grey-white ash with volume, live
// embers -> one tongue of fire catching again at the stake's base (the Fire it applies) -> thin smoke rising past it.
// 3D: the stake ~25 cm thick, a few degrees off upright, seen from low and close; the heap a mound ~1.5 m across round
// its foot; the floor dissolves into the dark behind (FAULTS 8). Light: the fire at the base (land) and the embers.
// Layers: floor fade -> back faggots -> stake (char, cracks) -> chain + staple -> ash mound -> front faggots -> embers ->
// fire -> smoke -> front ash lip.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_heretics_stake', { land: [540, 470] });
  P.inkDefs(C);
  S.floorFade(C, 470, { col: '#2e2620', op: 0.9, band: 110 });
  let z = 29; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  // glow of the embers on the floor and the stake's foot
  C.raw(`<ellipse cx="540" cy="520" rx="330" ry="90" fill="#ff8a30" opacity="0.18" filter="url(#soft2)"/>`);
  // ---- back faggots, half burnt, leaning in toward the stake
  for (const [a, b, sd] of [[[330, 560], [500, 430], 1], [[760, 560], [590, 428], 2], [[420, 520], [530, 410], 3], [[680, 520], [570, 410], 4]]) A.faggot(C, a, b, 30, { charred: 0.55, seed: sd });
  // ---- the stake: a thick charred post, a little off upright, split in long cracks glowing deep inside
  const sb = [540, 520], st = [556, -10], w0 = 30, w1 = 27, u = (() => { const d = [st[0] - sb[0], st[1] - sb[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })(), n = [-u[1], u[0]];
  const Ls = Math.hypot(st[0] - sb[0], st[1] - sb[1]), Pt = (t, o) => [sb[0] + u[0] * Ls * t + n[0] * o, sb[1] + u[1] * Ls * t + n[1] * o];
  const outline = []; for (let i = 0; i <= 16; i++) { const t = i / 16, w = w0 + (w1 - w0) * t; outline.push(Pt(t, -w + (rnd() - 0.5) * 3)); } for (let i = 16; i >= 0; i--) { const t = i / 16, w = w0 + (w1 - w0) * t; outline.push(Pt(t, w + (rnd() - 0.5) * 3)); }
  const gid = 'sk' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(sb[0] - 30)}" y1="0" x2="${f(sb[0] + 30)}" y2="0"><stop offset="0" stop-color="#0c0806"/><stop offset="0.35" stop-color="#2a1e16"/><stop offset="0.6" stop-color="#1a120c"/><stop offset="1" stop-color="#060403"/></linearGradient>`);
  C.raw(`<path d="${Dp(outline)}" fill="url(#${gid})" stroke="${INK}" stroke-width="3"/>`);
  // char checking: a scaly crackle of small dark blocks with lit edges
  for (let i = 0; i < 60; i++) { const t = rnd() * 0.95, o = (rnd() - 0.5) * 44, p = Pt(t, o); C.raw(`<path d="M${f(p[0] - 6)},${f(p[1])}L${f(p[0] + 6)},${f(p[1] + 1)}" stroke="#4a3a2e" stroke-width="1.2" opacity="0.6"/>`); }
  // long splits glowing orange in their depths (brightest low, near the fire), dark lips
  for (const [o, t0, t1] of [[-8, 0.02, 0.42], [10, 0.08, 0.3], [2, 0.36, 0.7], [-14, 0.5, 0.8]]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = t0 + (t1 - t0) * i / 12; pts.push(Pt(t, o + Math.sin(i * 1.7 + o) * 2.6)); }
    const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L'); const hot = 1 - t0;
    C.raw(`<path d="${d}" stroke="#000" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ff7a20" stroke-width="3.4" fill="none" opacity="${f(0.5 + 0.5 * hot)}" stroke-linecap="round"/><path d="${d}" stroke="#ffd890" stroke-width="1.2" fill="none" opacity="${f(0.6 * hot)}"/><path d="${d}" stroke="#ff8a30" stroke-width="12" fill="none" opacity="0.18" filter="url(#soft)"/>`); }
  // ---- the chain: a staple driven into the stake, the chain hanging in two slack loops, its end trailing onto the
  // heap with an open shackle
  const stp = Pt(0.62, 6); A.fbar(C, [[stp[0] - 14, stp[1] - 2], [stp[0] + 16, stp[1] + 2]], 9, { pal: A.PAL.iron, t: 3 }); A.rivet(C, [stp[0] - 14, stp[1] - 2], 4); A.rivet(C, [stp[0] + 16, stp[1] + 2], 4);
  const stp2 = Pt(0.44, -10); A.fbar(C, [[stp2[0] - 14, stp2[1] - 2], [stp2[0] + 10, stp2[1]]], 8, { pal: A.PAL.iron, t: 3 });
  const loopB = A.catenary([stp[0] + 4, stp[1] + 6], [stp2[0] - 4, stp2[1] + 4], 64), loopA = A.catenary([stp[0] + 14, stp[1] + 6], [672, 470], 70);
  A.chainLinks(C, loopA); A.chainLinks(C, loopB);
  { const sh = [672, 478]; C.raw(`<path d="M${sh[0] - 14},${sh[1] + 4}A15,15 0 1 1 ${sh[0] + 16},${sh[1] + 2}" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${sh[0] - 14},${sh[1] + 4}A15,15 0 1 1 ${sh[0] + 16},${sh[1] + 2}" stroke="#6a6e74" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${sh[0] - 8},${sh[1] - 8}A12,12 0 0 1 ${sh[0] + 8},${sh[1] - 10}" stroke="#d8dee4" stroke-width="1.6" fill="none"/>`);
    A.rivet(C, [sh[0] - 14, sh[1] + 6], 4.5); A.rivet(C, [sh[0] + 16, sh[1] + 4], 4.5); }
  // ---- the heap round the foot: a lumpy dark mass of burnt kindling, more faggots lying on it at angles, grey-white
  // ash drifted in its hollows and banked low at its front (volume: lit tops, shadowed skirts; no dark holes)
  { const top = [[250, 612], [290, 560], [340, 530], [380, 512], [430, 500], [470, 486], [520, 478], [570, 480], [620, 486], [670, 500], [720, 516], [770, 538], [820, 570], [850, 612]];
    C.raw(`<path d="${K.smooth(top.map((q, i) => [q[0], q[1] + (i % 2 ? 6 : -4)]), false, 0.5)}Z" fill="#1e1610" stroke="#0a0604" stroke-width="2"/>`); }
  for (const [a, b, sd, ch] of [[[360, 540], [480, 500], 11, 0.8], [[700, 530], [590, 496], 12, 0.7], [[440, 560], [560, 520], 13, 0.5], [[640, 566], [760, 540], 14, 0.6]]) A.faggot(C, a, b, 28, { charred: ch, seed: sd });
  S.ashBank(C, 250, 860, 612, 80, { live: 8, peak: 0.45 });
  // ---- front faggots, charred, lying in the ash
  A.faggot(C, [300, 600], [450, 570], 30, { charred: 0.7, seed: 7 }); A.faggot(C, [810, 606], [660, 572], 32, { charred: 0.6, seed: 8, lit: true });
  // embers in the ash
  for (let i = 0; i < 14; i++) S.ember(C, [400 + rnd() * 300, 490 + rnd() * 60], 3 + rnd() * 4);
  // ---- fire catching again at the stake's foot, and thin smoke rising past the stake
  C.raw(`<circle cx="${sb[0]}" cy="${sb[1] - 30}" r="90" fill="#ff9a40" opacity="0.3" filter="url(#soft2)"/>`);
  AL.fireO(C, [sb[0] - 18, sb[1] - 30], 46, 120, { n: 3, smoke: 0, embers: 2 });
  AL.fireO(C, [sb[0] + 24, sb[1] - 24], 26, 70, { n: 2, smoke: 0, embers: 0 });
  S.smoke(C, [[sb[0] + 10, sb[1] - 130], [sb[0] + 40, sb[1] - 230], [sb[0] + 20, sb[1] - 330]], 30, { op: 0.4 });
  return C.svg();
};

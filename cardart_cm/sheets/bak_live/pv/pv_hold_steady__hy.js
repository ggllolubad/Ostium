'use strict';
// Hold Steady. Reversed, low camera from behind the pavise. Chain: the Pursuivant (mirrored, at the right, facing left)
// kneels in the lee of his pavise, which stands planted at the left with its back to us (its painted face toward the foes
// beyond the left edge) -> his bow stood nose-down before his knees, his far fist holding its butt -> the goat's-foot
// lever's claws hooked over the string just below the nut, his near fist hauling its handle up and back -> the string
// drawn toward the nut (Span; Handoff Block: the shield he shelters behind).
// The pavise's BACK face: vertical boards with their grain and joints, two heavy horizontal battens nailed across, an
// iron grip bar on the upper batten, the leather guige strap looping from its top corners, the canvas of the face turned
// over its edges and tacked, its edge thickness on the right; concave, so it is darker in its middle and lit along the
// edge toward the light; mud splashed up its foot; the prop stick behind.
// Anchors: his far fist solved onto the bow's butt, his near fist onto the lever handle's grip; the bow and lever are
// drawn from those measured fists; the pavise stands on the floor line.
// Layers: floor (fades) -> pavise (back face) -> figure (bow hidden) -> bow (tiller, prod, string) -> lever -> fists over.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_hold_steady', { land: [180, 120] });
  P.inkDefs(C);
  S.floorFade(C, 500, { col: '#3e3226', op: 0.85, band: 90 });
  const floorY = 600, tilt = C.tilt || 0, s = 1.0;
  const base = { thigh_f: -63, shin_f: 44, thigh_n: -18 + tilt, shin_n: 78, torso: 14, head: 10 };
  const o0 = { at: [790, 420], scale: s, mirror: true, hide: ['crossbow'], skip: [A.RUN.pavise, A.RUN.guige] };   // the slung pavise is the one planted
  const P0 = A.hero(C, base, o0), kneeB = Math.max(...P0.pts('shin_n').map(q => q[1]));
  const o = Object.assign({}, o0, { at: [790, 420 + (floorY - 2 - kneeB)] });
  const R0 = A.hero(C, base, o), pv = R0.J('torso');
  // the bow's line: butt before his chest, nose down on the floor before his knees
  const butt = [pv[0] - 165, pv[1] - 50], nose = [butt[0] - 60, floorY - 6];
  const tl = Math.hypot(nose[0] - butt[0], nose[1] - butt[1]), u = [(nose[0] - butt[0]) / tl, (nose[1] - butt[1]) / tl], n = [-u[1], u[0]];
  const T = (a, b = 0) => [butt[0] + u[0] * a + n[0] * b, butt[1] + u[1] * a + n[1] * b];
  const nut = T(tl * 0.36), grip0 = [nut[0] + 120, nut[1] - 70];   // the handle hauled up and back toward his chest
  const rf = A.reach(C, base, 'f', [butt[0] + 4, butt[1] + 8], o, { ua: [-180, 180, 5], fa: [-150, 20, 5] });
  const rn = A.reach(C, rf.pose, 'n', grip0, o, { ua: [-180, 180, 5], fa: [-150, 20, 5] });
  const R = A.hero(C, rn.pose, o);
  // ---- the pavise, back to us
  const pl = 52, pr = 372, ptop = 118, pbot = floorY + 8, Dp = (pp, z = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (z ? 'Z' : '');
  P.haft(C, [pl + 120, 260], [pr + 60, floorY + 4], { r: 8, col: '#5a4230' });   // the prop, leaning out behind (our side)
  // its outline: an arched top, the sides tapering a little to the foot (a pavise, not a door)
  const mid = (pl + pr) / 2, outline = [];
  outline.push([pl + 14, pbot]); for (let i = 0; i <= 16; i++) { const t = i / 16, a = Math.PI * (1 - t); outline.push([mid + Math.cos(a) * (pr - pl) / 2, ptop + 44 - Math.sin(a) * 52]); } outline.push([pr - 12, pbot]);
  // its edge thickness on the right (we see past it a little)
  C.cel(Dp([[pr, ptop + 44], [pr + 12, ptop + 50], [pr + 2, pbot], [pr - 12, pbot]]), '#3e3024', { w: 3, hatch: 0.2, tone: 0.15 });
  const cid = 'hs' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Dp(outline)}"/></clipPath>`);
  // concave back (the face bulges toward the foes): lit along both edges, dark down its middle valley
  const gid = 'hg' + C.id_(); C.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a48"/><stop offset="0.3" stop-color="#5a4430"/><stop offset="0.5" stop-color="#2e2216"/><stop offset="0.7" stop-color="#5a4430"/><stop offset="1" stop-color="#a88460"/></linearGradient>`);
  C.raw(`<g clip-path="url(#${cid})"><rect x="${pl - 5}" y="${ptop - 20}" width="${pr - pl + 10}" height="${pbot - ptop + 30}" fill="url(#${gid})"/>`);
  for (let i = 1; i < 6; i++) { const x = pl + (pr - pl) * i / 6; C.raw(`<path d="M${f(x)},${ptop - 20}L${f(x + (mid - x) * 0.06)},${pbot}" stroke="#1a120a" stroke-width="${i === 3 ? 5 : 2.6}"/><path d="M${f(x + 3)},${ptop - 20}L${f(x + 3 + (mid - x) * 0.06)},${pbot}" stroke="#b8946c" stroke-width="1.1" opacity="0.45"/>`);
    for (let g = 0; g < 2; g++) { const gx = x - 20 + g * 10; C.raw(`<path d="M${f(gx)},${ptop}Q${f(gx + 5)},${f((ptop + pbot) / 2)} ${f(gx - 2)},${pbot}" stroke="#2e2014" stroke-width="1" fill="none" opacity="0.45"/>`); } }
  // the painted canvas of the face, turned over the edge all round: a band of its ochre and faded red paint, tacked
  C.raw(`<path d="${Dp(outline)}" fill="none" stroke="#b8945c" stroke-width="28"/><path d="${Dp(outline)}" fill="none" stroke="#7a2a1e" stroke-width="28" stroke-dasharray="60 90" opacity="0.8"/><path d="${Dp(outline.map(p => [mid + (p[0] - mid) * 0.9, p[1] + (p[1] < 300 ? 14 : 0)]))}" fill="none" stroke="#2a1a0e" stroke-width="2" opacity="0.7"/>`);
  for (let i = 1; i < outline.length - 1; i++) { const p = outline[i], q = [mid + (p[0] - mid) * 0.95, p[1] + 7]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.6" fill="#7a7a78" stroke="${INK}" stroke-width="0.9"/>`); }
  C.raw(`<path d="M${pl},${pbot - 60}Q${mid},${pbot - 84} ${pr},${pbot - 56}L${pr},${pbot}L${pl},${pbot}Z" fill="#3a2a1c" opacity="0.75"/>`);
  C.raw('</g>');
  C.raw(`<path d="${Dp(outline)}" fill="none" stroke="${INK}" stroke-width="3.4"/>`);
  // the battens: heavy bars nailed across, bent to follow the concave back (a shallow V into the middle valley)
  for (const y of [250, 470]) { A.fbar(C, [[pl + 18, y], [mid, y + 10], [pr - 16, y - 4]], 32, { pal: A.PAL.wood, t: 9, grain: 4, seed: y }); for (const x of [pl + 44, mid, pr - 44]) A.rivet(C, [x, y + (x === mid ? 10 : 0) - 3], 4.5, '#6a6a68'); }
  // the grip: a leather loop riveted to the upper batten
  { const g0 = [mid - 40, 252], g1 = [mid + 36, 254]; A.fbar(C, [g0, [mid - 30, 296], [mid + 26, 298], g1], 13, { pal: { base: '#4a2e1a', dark: '#1a0e06', lite: '#8a6040', edge: '#b08860' }, t: 4 }); A.rivet(C, g0, 5, '#8a7a5a'); A.rivet(C, g1, 5, '#8a7a5a'); }
  // the guige strap: leather from the top corners, sagging in a loop
  { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([pl + 34 + (pr - pl - 68) * t, ptop + 52 + Math.sin(Math.PI * t) * 92]); }
    A.fbar(C, pts, 14, { pal: { base: '#4a2e1a', dark: '#1a0e06', lite: '#8a6040', edge: '#b08860' }, t: 4 });
    for (const p of [pts[0], pts[16]]) A.rivet(C, p, 6, '#8a7a5a'); }
  // ---- him, then the bow before his knees, then the lever, then both fists over
  R.put();
  const ff = R.fist('f'), nf = R.fist('n');
  const B2 = { butt: ff, nose };
  { const tl2 = Math.hypot(nose[0] - ff[0], nose[1] - ff[1]), u2 = [(nose[0] - ff[0]) / tl2, (nose[1] - ff[1]) / tl2], n2 = [-u2[1], u2[0]], T2 = (a, b = 0) => [ff[0] + u2[0] * a + n2[0] * b, ff[1] + u2[1] * a + n2[1] * b];
    const PR = T2(tl2 * 0.86), span = 150, tipL = [PR[0] - span, PR[1] - 46], tipR = [PR[0] + span * 0.7, PR[1] - 40];
    // the prod (seen three-quarters across his front), behind the tiller on the left, in front on the right
    const prodPts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; prodPts.push([tipL[0] + (tipR[0] - tipL[0]) * t, tipL[1] + (tipR[1] - tipL[1]) * t + 46 * Math.sin(Math.PI * t)]); }
    A.fbar(C, prodPts, prodPts.map((_, i) => 20 - 9 * Math.abs(i / 5 - 1)), { pal: A.PAL.steel, t: 5, dents: 2, seed: 5 });
    A.fbar(C, [T2(-10), T2(tl2 * 0.5), T2(tl2 + 4)], [30, 27, 24], { pal: A.PAL.wood, t: 8, grain: 6, seed: 2 });
    // the stirrup on the floor
    A.fbar(C, [T2(tl2 - 6, -22), [nose[0] - 26, floorY + 8], [nose[0] + 30, floorY + 8], T2(tl2 - 6, 22)], 9, { pal: A.PAL.iron, t: 3 });
    // the string: from each prod tip up to the claws, just below the nut
    const nutP = T2(tl2 * 0.34), claw = T2(tl2 * 0.42);
    for (const tp of [tipL, tipR]) C.raw(`<path d="M${f(tp[0])},${f(tp[1])}L${f(claw[0])},${f(claw[1])}" stroke="#2e2416" stroke-width="7" stroke-linecap="round"/><path d="M${f(tp[0])},${f(tp[1])}L${f(claw[0])},${f(claw[1])}" stroke="#cbbd98" stroke-width="4.6" stroke-linecap="round"/>`);
    C.raw(`<ellipse cx="${f(nutP[0])}" cy="${f(nutP[1])}" rx="9" ry="7" fill="#d2c6a8" stroke="${INK}" stroke-width="1.6"/>`);
    // the lever: forked claws hooked over the string, the fork's heels on the tiller's pins, the handle up to his fist
    for (const sg of [-1, 1]) A.fbar(C, [T2(tl2 * 0.36, sg * 18), T2(tl2 * 0.4, sg * 24), T2(tl2 * 0.45, sg * 14), T2(tl2 * 0.44, sg * 6)], [14, 12, 10, 8], { pal: A.PAL.iron, t: 4 });
    const piv = T2(tl2 * 0.33, 0); A.rivet(C, piv, 7);
    A.fbar(C, [piv, A.lerp2(piv, nf, 0.5), [nf[0] - 4, nf[1] - 6]], [26, 22, 19], { pal: A.PAL.iron, t: 8, dents: 4, seed: 9 }); }
  R.over(['hand_f']); R.over(['hand_n']);
  A.log('pv_hold_steady', `rf ${rf.d.toFixed(1)} rn ${rn.d.toFixed(1)} nf ${nf.map(Math.round)} ff ${ff.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};

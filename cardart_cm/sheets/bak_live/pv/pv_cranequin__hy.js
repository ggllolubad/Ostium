'use strict';
// Cranequin. Chain: the Pursuivant (cropped: from the hat's brim to the thighs) has stood his crossbow on its nose before
// him, the stirrup under his foot below the frame, the butt at his belt -> the cranequin is hooked over the butt: a
// round iron gear-housing with its crank -> his near fist turns the crank, his far fist holds the butt steady -> the
// toothed rack runs out of the housing down the tiller to its claw, which has caught the string and dragged it half way
// back up toward the nut; the steel prod, seen broadside across the bottom of the card, bends (Span).
// 3D: the tiller stands in front of him leaning a little toward us, so it shows a little foreshortened, its nose low
// and toward us; the prod is across his front (left-right), so we see it broadside as a wide bowed bar, its tips drawn up
// toward the butt by the string. The housing sits on the tiller's top face behind the nut, its face toward us; the crank
// axle stands out of its centre toward us and the crank arm runs out to the grip in his near fist.
// Anchors: the bow's butt at his belt (from the torso joint), the near fist solved onto the crank grip's place, the far
// fist onto the butt's top; the crank arm then runs from the axle to the MEASURED fist; the rack and claw are on the
// tiller line; the string runs from the prod's measured tips to the claw.
// Layers: figure (no rig bow) -> stirrup -> tiller -> prod -> string -> rack and claw -> housing -> crank arm -> grip ->
// both fists over -> the hooks of the housing's cord over the butt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cranequin', { land: [800, 110] });
  P.inkDefs(C);
  // the camera closes in on the mechanism: everything is built at scale 1.2 and the whole layer then enlarged 1.3 about
  // a point chosen so the housing sits at the card's middle and the prod just above the bottom edge
  const Z = 1.6, HC0 = [483, 399], TG = [540, 330]; C.raw(`<g transform="translate(${f(TG[0] - HC0[0] * Z)},${f(TG[1] - HC0[1] * Z)}) scale(${Z})">`);   // the housing (measured at 483,399 before the zoom) lands at TG
  const s = 1.2, HH = 101.28 * s, o = { at: [372, 352], scale: s, hide: ['crossbow'] };
  const R0 = A.hero(C, {}, o), pv = R0.J('torso');
  // the crank grip goes where his near fist can reach in front of his belt (measured: the fist reaches at most ~125 px
  // ahead of the torso joint at this height); the housing sits below and behind it, the butt above the housing
  const G0 = [pv[0] + 125, pv[1] - 36], u0 = [0.33, 0.94];
  const butt = [G0[0] - 50, G0[1] - 6], nose = [butt[0] + 92, 586];
  const ul = Math.hypot(nose[0] - butt[0], nose[1] - butt[1]), u = [(nose[0] - butt[0]) / ul, (nose[1] - butt[1]) / ul], n = [-u[1], u[0]];
  const T = (a, b = 0) => [butt[0] + u[0] * a + n[0] * b, butt[1] + u[1] * a + n[1] * b];
  const HX = 118, Hc = T(HX, 0), Rh = 0.36 * HH;   // the housing's centre and radius (14 cm across)
  const rn = A.reach(C, {}, 'n', G0, o, { ua: [-180, 180, 5], fa: [-150, 20, 5] });
  const rf = A.reach(C, rn.pose, 'f', [butt[0] - 4, butt[1] - 18], o, { ua: [-180, 180, 5], fa: [-150, 20, 5] });
  const R = A.hero(C, rf.pose, o); R.put();
  const G = R.fist('n');
  // ---- the stirrup: an iron D-loop out of the nose, running off the bottom edge
  A.fbar(C, [[nose[0] - 34, nose[1] - 4], [nose[0] - 40, 640]], 11, { pal: A.PAL.iron, t: 4 });
  A.fbar(C, [[nose[0] + 34, nose[1] - 8], [nose[0] + 44, 640]], 11, { pal: A.PAL.iron, t: 4 });
  // ---- the tiller: dark walnut, its top face lit, a horn butt-plate; it narrows a little to the nose
  A.fbar(C, [T(-8), T(ul * 0.3), T(ul * 0.7), T(ul + 6)], [34, 32, 28, 26], { pal: A.PAL.wood, t: 10, grain: 7, seed: 3 });
  A.fbar(C, [T(-10), T(4)], 36, { pal: { base: '#2a2420', dark: '#120e0c', lite: '#6a5e56', edge: '#a89a8a' }, t: 10 });
  // ---- the prod: a steel bar across the nose, seen broadside, bowed back toward the butt by the half-drawn string,
  // thick at the middle, tapering to blunt tips with nocks; lashed into the nose with a hemp bridle
  const span = 1.75 * HH * 0.95, tipL = [nose[0] - span, nose[1] - 46], tipR = [nose[0] + span, nose[1] - 46];
  const prodPts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = nose[0] - span + 2 * span * t, y = nose[1] - 46 * Math.pow(Math.abs(t * 2 - 1), 1.6); prodPts.push([x, y]); }
  A.fbar(C, prodPts, prodPts.map((_, i) => 26 - 12 * Math.abs(i / 6 - 1)), { pal: A.PAL.steel, t: 7, dents: 3, seed: 5 });
  // the string: from each tip to the claw, thick whipped cord, taut
  const claw = T(ul * 0.68);
  for (const tp of [tipL, tipR]) { const pts = [tp, claw]; C.raw(`<path d="M${f(tp[0])},${f(tp[1])}L${f(claw[0])},${f(claw[1])}" stroke="#2e2416" stroke-width="8" stroke-linecap="round"/><path d="M${f(tp[0])},${f(tp[1])}L${f(claw[0])},${f(claw[1])}" stroke="#cbbd98" stroke-width="5.4" stroke-linecap="round"/>`);
    for (let i = 1; i < 14; i++) { const q = A.lerp2(tp, claw, i / 14), d = [claw[0] - tp[0], claw[1] - tp[1]], l = Math.hypot(d[0], d[1]), nn = [-d[1] / l * 3, d[0] / l * 3]; C.raw(`<path d="M${f(q[0] - nn[0] - d[0] / l * 2)},${f(q[1] - nn[1] - d[1] / l * 2)}L${f(q[0] + nn[0] + d[0] / l * 2)},${f(q[1] + nn[1] + d[1] / l * 2)}" stroke="#6a5a3a" stroke-width="1.1" opacity="0.8"/>`); } }
  // the bridle at the nose
  for (let i = 0; i < 7; i++) { const a = [nose[0] - 22 + i * 7, nose[1] - 22], b = [nose[0] - 26 + i * 7, nose[1] + 14]; C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#3a3020" stroke-width="5.4"/><path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#cbbd98" stroke-width="3.4"/>`); }
  // ---- the rack: a flat iron bar along the tiller's top face from the housing to the claw, its teeth cut along its
  // lit edge; the claw at its end: a forged double hook gripping the string
  const rk = A.fbar(C, [T(HX + Rh * 0.6, -4), T(ul * 0.68 - 16, -4)], 16, { pal: A.PAL.iron, t: 6, dents: 3, seed: 9 });
  { const a = T(HX + Rh * 0.7, -12), b = T(ul * 0.68 - 18, -12), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nt = Math.floor(L / 9);
    for (let i = 0; i < nt; i++) { const p = A.lerp2(a, b, (i + 0.5) / nt); C.raw(`<path d="M${f(p[0] - u[0] * 3)},${f(p[1] - u[1] * 3)}L${f(p[0] - n[0] * 6)},${f(p[1] - n[1] * 6)}L${f(p[0] + u[0] * 3)},${f(p[1] + u[1] * 3)}" fill="#7a8086" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`); } }
  for (const sg of [-1, 1]) A.fbar(C, [T(ul * 0.68 - 20, -4), T(ul * 0.68 - 4, sg * 22), T(ul * 0.68 + 12, sg * 24), T(ul * 0.68 + 16, sg * 14)], [14, 13, 11, 9], { pal: A.PAL.iron, t: 5 });
  // ---- the housing: a round iron drum with its face to us, a thick rim, rivets round it, a slot where the rack runs
  // out, the axle boss in the middle, a cord loop running up to the butt's pegs
  { const gid = 'cq' + C.id_(); C.def(`<radialGradient id="${gid}" cx="0.62" cy="0.32" r="0.75"><stop offset="0" stop-color="#9aa0a6"/><stop offset="0.45" stop-color="#4e5358"/><stop offset="1" stop-color="#1a1c1e"/></radialGradient>`);
    A.fbar(C, [T(HX - Rh * 0.2, 0), T(HX + Rh * 1.25, 0)], 26, { pal: A.PAL.iron, t: 8, dents: 2, seed: 6 });
    C.raw(`<ellipse cx="${f(Hc[0] + 5)}" cy="${f(Hc[1] + 7)}" rx="${f(Rh)}" ry="${f(Rh)}" fill="#141618" stroke="${INK}" stroke-width="3"/>`);   // its depth (the drum's side)
    C.raw(`<circle cx="${f(Hc[0])}" cy="${f(Hc[1])}" r="${f(Rh)}" fill="url(#${gid})" stroke="${INK}" stroke-width="3.4"/><circle cx="${f(Hc[0])}" cy="${f(Hc[1])}" r="${f(Rh * 0.78)}" fill="none" stroke="#2a2e32" stroke-width="2.4"/><path d="M${f(Hc[0] - Rh * 0.6)},${f(Hc[1] - Rh * 0.78)}A${f(Rh * 0.98)},${f(Rh * 0.98)} 0 0 1 ${f(Hc[0] + Rh * 0.92)},${f(Hc[1] + Rh * 0.1)}" stroke="#e4e8ec" stroke-width="2.2" fill="none" opacity="0.8"/>`);
    // the drum's edge is cut as a ring of iron cogs (the gear inside shows its teeth round the rim), and a square
    // barrel at its lower side where the rack passes out
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, p = [Hc[0] + Math.cos(a) * (Rh + 3), Hc[1] + Math.sin(a) * (Rh + 3)]; C.raw(`<rect x="${f(p[0] - 4)}" y="${f(p[1] - 3.2)}" width="8" height="6.4" transform="rotate(${f(a * 180 / Math.PI)} ${f(p[0])} ${f(p[1])})" fill="${Math.sin(a - 0.9) < -0.2 ? '#9aa0a6' : '#3a3e42'}" stroke="${INK}" stroke-width="1.4"/>`); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; A.rivet(C, [Hc[0] + Math.cos(a) * Rh * 0.88, Hc[1] + Math.sin(a) * Rh * 0.88], 3.6); }
    // the gear's teeth showing through the slot on its rim where the rack comes out
    for (let i = -2; i <= 2; i++) { const a = Math.atan2(u[1], u[0]) + i * 0.16, p = [Hc[0] + Math.cos(a) * Rh * 0.68, Hc[1] + Math.sin(a) * Rh * 0.68]; C.raw(`<rect x="${f(p[0] - 3)}" y="${f(p[1] - 3)}" width="6" height="6" transform="rotate(${f(a * 180 / Math.PI)} ${f(p[0])} ${f(p[1])})" fill="#8a9096" stroke="${INK}" stroke-width="1"/>`); }
    // the cord loop from the housing up over the butt's pegs
    const cl = T(-6, -28), cr = T(-6, 26); for (const q of [cl, cr]) C.raw(`<path d="M${f(Hc[0])},${f(Hc[1] - Rh * 0.6)}Q${f((Hc[0] + q[0]) / 2 + 8)},${f((Hc[1] + q[1]) / 2)} ${f(q[0])},${f(q[1])}" stroke="#3a3020" stroke-width="6" fill="none"/><path d="M${f(Hc[0])},${f(Hc[1] - Rh * 0.6)}Q${f((Hc[0] + q[0]) / 2 + 8)},${f((Hc[1] + q[1]) / 2)} ${f(q[0])},${f(q[1])}" stroke="#b8a074" stroke-width="3.6" fill="none"/>`); }
  // ---- the crank: a flat forged arm from the axle boss out to the grip in his near fist, a turned wooden grip
  A.fbar(C, [Hc, A.lerp2(Hc, G, 0.5), [G[0] - 4, G[1] + 2]], [20, 17, 15], { pal: A.PAL.iron, t: 7, dents: 2, seed: 4 });
  A.rivet(C, Hc, 9, '#4a4e52');
  AL.tube(C, [[G[0] - 4, G[1] - 22], [G[0] - 2, G[1]], [G[0], G[1] + 22]], 17, 15, { col: '#7a5634', dark: '#2a1a0e', lite: '#d8b080', spec: '#f8e0c0', lx: 1, w: 2.4 });
  R.over(['hand_n']); R.over(['hand_f']);
  C.raw('</g>');
  A.log('pv_cranequin', `rn ${rn.d.toFixed(1)} rf ${rf.d.toFixed(1)} G ${G.map(Math.round)} Hc ${Hc.map(Math.round)} butt ${butt.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};

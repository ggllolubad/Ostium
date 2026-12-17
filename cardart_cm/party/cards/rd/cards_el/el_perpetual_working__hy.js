'use strict';
// Perpetual Working. A still life: no figure.
// Chain: the elementalist's flask stands on a stone shelf, his water ink in its belly -> the ink climbs out of the
// belly into the two glass loops at its sides and runs up and over them (bubbles carried along inside) -> it pours back
// in at the neck and runs down the inside of the glass to the belly, where it rings the surface -> and climbs again:
// a working that keeps itself going (Focus now; a Rite that pays out every time a Conjunction is made).
// Anchors: the flask stands on the shelf by its own foot (image point); the loops' glass and the ink in them follow the
// tubes' traced centre lines; the returning ink runs down the inside of the traced body outline from each loop's mouth
// at the neck to the traced water face, and the rings it makes lie on that face's own ellipse
// (trace/el__el_perpetual_working.json).
// Layers: shelf; shadow; flask; loop glass with the ink in it; ink down the inner walls; rings on the face; drops;
// glints.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_perpetual_working', C = hy.card(id, { land: [600, 300], course: 'water' });
  P.inkDefs(C);
  S.slab(C, -40, 1160, 540, 592, { col: '#5e5a54', inset: 30 });
  const M = K.meta(id), s = 540 / M.h, footI = [400, 994], foot = [600, 566], T = q => P.pinAt(footI, foot, 0, s, q);
  C.raw(`<ellipse cx="${f(foot[0] + 40)}" cy="${f(foot[1] - 2)}" rx="${f(300 * s)}" ry="${f(26)}" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  EL.glow(C, T([400, 640]), 330, 'water', 0.5);
  EL.pin(C, id, footI, foot, 0, s, { filter: 'url(#fig)' });
  const TR = S.feats('el__' + id), WAT = EL.INKC.water, IC = { body: '#3a78c0', dark: '#0e2a4a', lit: '#bfe2ff' };
  const body = TR.regions.body.map(T), fc = TR.regions.face.map(T), cx = fc.reduce((a, q) => a + q[0], 0) / fc.length, cy = fc.reduce((a, q) => a + q[1], 0) / fc.length;
  const face = fc.map(q => [q[0], cy + (q[1] - cy) * 0.5]), rx = (Math.max(...face.map(q => q[0])) - Math.min(...face.map(q => q[0]))) / 2, ry = (Math.max(...face.map(q => q[1])) - Math.min(...face.map(q => q[1]))) / 2;
  // the loops: glass tubes drawn fuller along their traced centre lines, the ink running up inside them from the belly
  // (their lower ends) over the top and into the neck (their upper ends); bubbles strung along it, rising with the flow
  for (const nm of ['loopL', 'loopR']) { const L = TR.lines[nm].map(T), up = L.slice().reverse(), d = CK.pathD(CK.catmull(up, 6), false);
    for (let k = 1; k < 6; k++) EL.glow(C, up[Math.floor(k * up.length / 6)], 46, 'water', 0.45);
    C.raw(`<path d="${d}" fill="none" stroke="#120c08" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#9fb4b8" stroke-width="12.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${IC.body}" stroke-width="8"/>`);
    const Pp = CK.catmull(up, 6), N = CK.normals(Pp), n = Pp.length;
    C.raw(`<path d="${CK.pathD(Pp.map((q, i) => [q[0] + N[i][0] * 2.4, q[1] + N[i][1] * 2.4]), false)}" fill="none" stroke="${IC.dark}" stroke-width="2.6" opacity="0.6"/>`);
    // the light running along the ink in broken lengths, and the glass's own highlight on its outer side
    for (let k = 0; k < 6; k++) { const a = Math.floor(n * (0.04 + k * 0.16)), b = Math.min(n - 1, a + Math.floor(n * 0.07)); C.raw(`<path d="${CK.pathD(Pp.slice(a, b + 1).map((q, i) => [q[0] - N[a + i][0] * 1.6, q[1] - N[a + i][1] * 1.6]), false)}" fill="none" stroke="${IC.lit}" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`); }
    C.raw(`<path d="${CK.pathD(Pp.slice(Math.floor(n * 0.2), Math.floor(n * 0.75)).map((q, i) => { const j = i + Math.floor(n * 0.2); return [q[0] - N[j][0] * 5.2, q[1] - N[j][1] * 5.2]; }), false)}" fill="none" stroke="#f4fbff" stroke-width="1.6" opacity="0.7" stroke-dasharray="26 14"/>`);
    // bubbles carried up inside, each a small ring, bigger the higher they have come
    [0.18, 0.33, 0.47, 0.58, 0.72, 0.86].forEach((t, k) => { const q = Pp[Math.round(t * (n - 1))], rr = 1.6 + t * 2.2; C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr)}" ry="${f(rr * 0.85)}" fill="#dff2ff" fill-opacity="0.5" stroke="#f6fcff" stroke-width="1.1"/>`); }); }
  // where each loop pours back in at the neck: the ink spills from the tube's mouth and runs down the inside of the glass,
  // close along the traced wall, to the water face; it necks and swells as it goes and ends in a drop at the face
  const wall = side => { const mouth = T(TR.lines[side === 'L' ? 'loopL' : 'loopR'][0]), sgn = side === 'L' ? 1 : -1, pts = [];
    const onSide = body.filter(q => (q[0] - cx) * sgn < 0 && q[1] > mouth[1] - 4 && q[1] < cy - ry * 0.3).sort((p, q) => p[1] - q[1]);
    for (const q of onSide) if (!pts.length || q[1] - pts[pts.length - 1][1] > 14) pts.push([q[0] + sgn * 13, q[1]]);
    const end = [cx - sgn * rx * 0.9, cy - ry * Math.sqrt(1 - 0.81) + 2]; pts.push(end); const jet = [[mouth[0] - sgn * 2, mouth[1] + 1], [mouth[0] + sgn * 16, mouth[1] + 8], [mouth[0] + sgn * 22, mouth[1] + 26]]; return { pts: [...jet, ...pts.slice(2)], end }; };
  const rl = [wall('L'), wall('R')];
  C.raw('<g opacity="0.95">');
  rl.forEach((w, k) => EL.ribbon(C, w.pts, t => 6 * (1 - 0.2 * t) * (1 + 0.4 * Math.sin(t * 13 + k * 2)) + 2.5 * Math.exp(-(((t - 0.97) / 0.04) ** 2)), IC, { seed: 3 + k, ends: 'none', streaks: 2, edge: 1.3 }));
  C.raw('</g>');
  // the rings it makes where it reaches the face: ellipses of the face's own proportion round each landing, clipped to
  // the face; and a low crown of ink thrown up where it lands
  { const cid = 'pf' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${CK.pathD(face, true)}"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`);
    rl.forEach(({ end }) => { for (const [rr, op] of [[18, 0.95], [34, 0.7], [52, 0.45]]) C.raw(`<ellipse cx="${f(end[0])}" cy="${f(end[1] + 3)}" rx="${f(rr)}" ry="${f(Math.max(5, rr * ry / rx))}" fill="none" stroke="#e4f4ff" stroke-width="2.8" opacity="${op}"/>`); });
    C.raw('</g>'); }
  rl.forEach(({ end }, k) => EL.crown(C, [end[0], end[1] + 1], 15, IC, [0, -1], 2 + k));
  // two drops falling free from the left mouth, and one from the right, toward the face
  rl.forEach((w, k) => { const q = w.pts[0]; for (let j = 0; j < 2 - k; j++) EL.drop(C, [q[0] + (k ? -24 : 22) - j * 6, q[1] + 70 + j * 84], 4.4 - j, IC, [0, 1]); });
  return C.svg();
};

'use strict';
// Alkahest (redo 2). Chain (wide): the alchemist has thrown a flask of the universal solvent and ducked behind a low
// crate, only his head and shoulders over it -> the flask has burst on the foe's chest: its shards fly off and a
// great pale splash of the solvent lies over the chest, glowing and fuming -> in the middle of the splash the solvent
// has already eaten a hole clean through the foe (the bright backdrop shows through it), its runs still eating down
// the cloak (Deal 1, plus 3 per course on the target). The splash and the hole are the biggest shape after the foe.
// Stance PEEK (new): behind cover from the shoulders down; both arms hidden by the cover.
// Anchors: the floor line; the crate stands on it; the alchemist stands behind it, low enough that only his head and
// shoulders clear its top; the hole is cut on the foe's measured chest (head + 190);
// the rim, runs and fumes are drawn on the hole's own outline.
// Layers: backdrop -> floor (faded) -> the foe with the hole masked out of it -> the wet rim and runs (clipped to the
// foe) -> fumes from the rim -> the flask's shards and neck -> the foe's eyes -> the alchemist -> the crate.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const ALK = { body: '#c4ec9c', core: '#ffffff', shade: '#3a7444', foam: '#e8f8d0' };
module.exports = () => {
  const C = hy.card('al_alkahest', { land: [780, 300] });
  P.inkDefs(C);
  const FL = 566;
  S.floorFade(C, FL, { col: '#3a3428', op: 0.75, band: 100 });
  // the foe, with the hole: measured first, then drawn under a mask that leaves the hole out
  const Fm = hy.foe(C, 'recoil', { at: [790, FL + 40], h: 500, measure: true });
  const hcx = A.frontAt(Fm, Fm.head[1] + 210).p[0] + 96, hc = [hcx, Fm.head[1] + 210], hole = [];
  for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, j = (k === 5 || k === 14 ? 0.8 : 1) * (0.88 + C.r() * 0.2); hole.push([hc[0] + Math.cos(a) * 58 * j, hc[1] + Math.sin(a) * 54 * j]); }
  const hd = smooth(hole, true, 0.65), mid = 'akm' + C.id_();
  C.def(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect x="0" y="0" width="1120" height="612" fill="#fff"/><path d="${hd}" fill="#000"/></mask>`);
  P.ground(C, 790, 210, FL + 34, 0.55);
  // light behind the foe, so the hole shows the bright backdrop through it
  C.raw(`<radialGradient id="akl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f0d8a8" stop-opacity="0.9"/><stop offset="0.5" stop-color="#e0b070" stop-opacity="0.45"/><stop offset="1" stop-color="#e0b070" stop-opacity="0"/></radialGradient><ellipse cx="${hc[0] + 20}" cy="${hc[1] - 10}" rx="220" ry="240" fill="url(#akl)"/>`);
  C.raw(`<g mask="url(#${mid})">`);
  const F = hy.foe(C, 'recoil', { at: [790, FL + 40], h: 500 });
  // the splash: a great pale sheet of the solvent lying over the chest round the strike, tongues thrown out from it,
  // its glow on the cloak (inside the mask, so the hole goes through it as well)
  C.raw(`<ellipse cx="${hc[0]}" cy="${hc[1]}" rx="170" ry="160" fill="#c8f090" opacity="0.45" filter="${A.blurF(C, 18)}"/>`);
  A.burst(C, hc, 165, { dir: -Math.PI / 2, spread: 6.0, n: 10, drops: 5, heart: 0.62, sag: 0.4, col: ALK });
  // the rim: the cut edge of the cloak, wet and pale with the solvent, thick at the bottom where it pools
  A.onFoe(C, F, () => {
    C.raw(`<path d="${hd}" fill="none" stroke="#0e0a06" stroke-width="18"/><path d="${hd}" fill="none" stroke="${ALK.shade}" stroke-width="7" stroke-dasharray="16 9 26 12 10 8"/><path d="${hd}" fill="none" stroke="${ALK.body}" stroke-width="3.4" stroke-dasharray="10 15 20 17 6 14"/>`);
    const low = hole.filter(q => q[1] > hc[1] + 20).sort((a, b) => a[0] - b[0]);
    for (const q of low.filter((q, i) => i % 2 === 0)) A.run(C, [q[0], q[1] + 4], 30 + C.r() * 50, 4.5, ALK);
    // the cloak round the hole blistered and darkened where the solvent spread
    C.raw(`<path d="${hd}" fill="none" stroke="#120e0a" stroke-width="40" opacity="0.5" filter="url(#soft)"/>`);
  });
  C.raw('</g>');
  // the hole's inside wall: the cut through the body's thickness, seen a little from the left, a dark crescent along
  // the inside of its upper-left rim
  { const inn = hole.map(q => [q[0] + (q[0] - hc[0]) * -0.1 + 16, q[1] + (q[1] - hc[1]) * -0.08 + 12]), cid = 'akc' + C.id_();
    C.def(`<clipPath id="${cid}"><path d="${hd}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><path d="${hd}M${inn.map(q => q.join(',')).join('L')}Z" fill="#1a120c" fill-rule="evenodd" opacity="0.92"/></g>`); }
  // the bright inner edge of the rim (outside the mask, so it lines the hole itself)
  C.raw(`<path d="${hd}" fill="none" stroke="${ALK.core}" stroke-width="2" opacity="0.8" stroke-dasharray="8 22 14 30"/>`);
  for (const k of [2, 6, 11, 15]) A.bead(C, [hole[k][0] + (hc[0] - hole[k][0]) * 0.06, hole[k][1] + 6], 3.6, [0, 1], ALK);
  // fumes off the rim: short soft rolls rising and thinning
  for (const [k, w] of [[13, 30], [14, 26], [16, 24], [4, 22]]) { const q = hole[k]; S.smoke(C, [q, [q[0] - 6, q[1] - 60], [q[0] + 10, q[1] - 130]], w, { col: '#d0dccc', op: 0.45 }); }
  // the flask's shards flung off the strike, and its neck tumbling away toward him
  for (const [dx, dy, a, k] of [[-120, -70, 30, 1], [-150, 20, -40, 0.8], [-96, 90, 70, 0.9], [110, -96, -20, 0.7], [140, 40, 50, 0.8]]) A.inImg(C, [0, 0], [hc[0] + dx, hc[1] + dy], a, k, C2 => {
    C2.cel(poly([[-12, 3], [-3, -10], [14, -5], [7, 7]]), '#d6eef0', { w: 1.8, hatch: 0, rough: false }); C2.raw(`<path d="M-7,0L7,-4" stroke="#fff" stroke-width="1.6"/>`); });
  A.inImg(C, [0, 0], [hc[0] - 190, hc[1] - 30], 200, 1, C2 => {
    C2.cel(poly([[0, -10], [26, -9], [34, -15], [44, -5], [38, 7], [26, 9], [0, 10]]), C.lin('#eef7fa', '#7aa0b4', 90), { w: 2.2, hatch: 0, rough: false });
    C2.cel(poly([[-12, -11], [0, -11], [0, 11], [-12, 11]]), '#8a6a4a', { w: 2, hatch: 0 }); });
  A.foeEyes(C, F);
  // the alchemist behind the crate: his far fist solved onto its top edge
  const cx0 = 150, cx1 = 330, cTop = 452, dv = [28, -18];
  const scale = 0.92, base = { newRest: true, torso: 6, head: 2 }, o = { at: [250, 590], scale, hide: ['flask', 'upperarm_f', 'forearm_f', 'hand_f', 'forearm_n', 'hand_n'] };
  const bf = { d: 0 }, R = A.hero(C, base, o), ff = [0, 0];
  R.put();
  // the crate: front face of four planks, corner battens, the lit top face and the shaded side face receding
  const front = [[cx0, FL + 30], [cx1, FL + 30], [cx1, cTop], [cx0, cTop]], top = [[cx0, cTop], [cx1, cTop], [cx1 + dv[0], cTop + dv[1]], [cx0 + dv[0], cTop + dv[1]]], side = [[cx1, cTop], [cx1 + dv[0], cTop + dv[1]], [cx1 + dv[0], FL + 30 + dv[1]], [cx1, FL + 30]];
  C.cel(poly(side), '#3a2614', { w: 2.6, hatch: 0.3 });
  C.cel(poly(front), '#7a5634', { w: 2.8, hatch: 0.15 });
  const ph = (FL + 30 - cTop) / 4;
  for (let i = 0; i < 4; i++) { const y = cTop + ph * i; C.raw(`<path d="M${cx0},${y + ph}H${cx1}" stroke="${INK}" stroke-width="2.4"/><path d="M${cx0 + 4},${y + ph * 0.3}C${cx0 + 80},${y + ph * 0.36} ${cx0 + 160},${y + ph * 0.24} ${cx1 - 6},${y + ph * 0.32}" stroke="#4a3018" stroke-width="1.3" fill="none" opacity="0.7"/><path d="M${cx0},${y + 3}H${cx1}" stroke="#a8825a" stroke-width="2" opacity="0.7"/>`); }
  for (const x of [cx0, cx1 - 28]) { C.cel(poly([[x, cTop], [x + 28, cTop], [x + 28, FL + 30], [x, FL + 30]]), '#8a6440', { w: 2.4, hatch: 0, shadow: poly([[x + 18, cTop], [x + 28, cTop], [x + 28, FL + 30], [x + 18, FL + 30]]) });
    for (let i = 0; i < 4; i++) C.raw(`<circle cx="${x + 14}" cy="${cTop + ph * (i + 0.5)}" r="2.6" fill="#2a2a2c"/><circle cx="${x + 13.3}" cy="${cTop + ph * (i + 0.5) - 0.8}" r="0.9" fill="#d0d0d0"/>`); }
  C.cel(poly(top), '#a8825a', { w: 2.6, hatch: 0.1 });
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `alk bf ${bf.d.toFixed(1)} ff ${ff.map(Math.round)} head ${R.bbox('head').map(Math.round)} hc ${hc.map(Math.round)}\n`);
  return C.svg();
};

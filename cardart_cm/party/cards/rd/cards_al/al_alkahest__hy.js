'use strict';
// Alkahest (director's attempt). Chain (wide): the alchemist has thrown a flask of the universal solvent and ducked
// behind a low stone parapet, only his head and shoulders over it -> the flask burst on the foe's chest (its shards
// and neck flying back) -> the solvent has eaten a hole clean through the foe: the bright backdrop shows through it,
// its rim wet and glistening with the clear solvent, runs of it still eating down the cloak below, drops falling, fumes
// rising off the rim (Deal 1, plus 3 per course). No splash sheet: the solvent is shown as wet rim, runs and drops.
// Stance PEEK (1): behind cover from the shoulders down; both arms hidden by the cover.
// Anchors: the floor line; the foe stands on it; the hole is cut on the foe's measured chest; rim, runs, drops and fumes
// are drawn on the hole's own outline; the parapet runs off the left edge, its top just under his shoulders.
// Layers: backdrop -> floor (faded) -> light behind the foe -> the foe with the hole masked out -> the wet rim and runs
// (clipped to the foe) -> the hole's inside wall -> drops -> fumes -> the flask's shards and neck -> foe eyes ->
// the alchemist -> the parapet.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const ALK = { body: '#c4ec9c', core: '#ffffff', shade: '#3a7444', foam: '#e8f8d0' };
module.exports = () => {
  const C = hy.card('al_alkahest', { land: [780, 300] });
  P.inkDefs(C);
  const FL = 566;
  S.floorFade(C, FL, { col: '#3a3428', op: 0.75, band: 100 });
  // the foe, with the hole: measured first, then drawn under a mask that leaves the hole out
  const Fm = hy.foe(C, 'recoil', { at: [790, FL + 40], h: 500, measure: true });
  const hcx = (A.frontAt(Fm, Fm.head[1] + 260).p[0] + A.frontAt(Fm, Fm.head[1] + 260, true).p[0]) / 2, hc = [hcx, Fm.head[1] + 260], hole = [];
  const lum = S.lumps(C.r, 30, 3); for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2, j = (0.74 + lum[k] * 0.46 + (C.r() - 0.5) * 0.08) * (Math.sin(a) > 0.5 ? 1.06 : 1); hole.push([hc[0] + Math.cos(a) * 70 * j, hc[1] + Math.sin(a) * 74 * j]); }
  const hd = smooth(hole, true, 0.65), mid = 'akm' + C.id_();
  C.def(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="1120" height="612"><rect x="0" y="0" width="1120" height="612" fill="#fff"/><path d="${hd}" fill="#000"/></mask>`);
  P.ground(C, 790, 210, FL + 34, 0.55);
  // light behind the foe, so the hole shows the bright backdrop through it
  C.raw(`<radialGradient id="akl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f0d8a8" stop-opacity="0.9"/><stop offset="0.5" stop-color="#e0b070" stop-opacity="0.45"/><stop offset="1" stop-color="#e0b070" stop-opacity="0"/></radialGradient><ellipse cx="${hc[0] + 20}" cy="${hc[1] - 10}" rx="220" ry="240" fill="url(#akl)"/>`);
  C.raw(`<g mask="url(#${mid})">`);
  const F = hy.foe(C, 'recoil', { at: [790, FL + 40], h: 500 });
  // the splash: a great pale sheet of the solvent lying over the chest round the strike, tongues thrown out from it,
  // its glow on the cloak (inside the mask, so the hole goes through it as well)
  // the rim: the cut edge of the cloak, wet and pale with the solvent, thick at the bottom where it pools
  A.onFoe(C, F, () => {
    C.raw(`<path d="${hd}" fill="none" stroke="#0e0a06" stroke-width="18"/><path d="${hd}" fill="none" stroke="${ALK.shade}" stroke-width="8"/><path d="${hd}" fill="none" stroke="${ALK.body}" stroke-width="4.5" opacity="0.95"/>`);
    const low = hole.filter(q => q[1] > hc[1] + 20).sort((a, b) => a[0] - b[0]);
    for (const q of low.filter((q, i) => i % 3 === 1)) A.run(C, [q[0], q[1] + 4], 80 + C.r() * 70, 3.2, ALK);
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
  { const cl = 'akh' + C.id_(); C.def(`<clipPath id="${cl}"><rect x="0" y="0" width="1120" height="${hc[1] - 8}"/></clipPath>`); C.raw(`<path d="${hd}" fill="none" stroke="${ALK.core}" stroke-width="2.2" opacity="0.85" clip-path="url(#${cl})"/>`); }
  // the solvent still at work round the rim: a green reaction glow, and a froth of clear beads along the edge
  C.raw(`<path d="${hd}" fill="none" stroke="#b8f080" stroke-width="22" opacity="0.35" filter="${A.blurF(C, 9)}"/>`);
  // fumes off the rim: short soft rolls rising and thinning
  for (const [k, w] of [[18, 30], [20, 26], [23, 24], [6, 22]]) { const q = hole[k]; S.smoke(C, [q, [q[0] - 6, q[1] - 60], [q[0] + 10, q[1] - 130]], w, { col: '#d0dccc', op: 0.45 }); }
  // the flask's shards flung off the strike, and its neck tumbling away toward him
  for (const [dx, dy, a, k] of [[-130, -80, 30, 1.2], [-170, 10, -40, 0.9], [-120, 100, 70, 1], [130, -110, -20, 0.8], [160, 30, 50, 0.9], [-200, -40, 120, 0.7]]) A.inImg(C, [0, 0], [hc[0] + dx, hc[1] + dy], a, k, C2 => {
    C2.raw(`<path d="M-20,8L-6,-14L18,-6L6,12Z" fill="#cfe8f0" fill-opacity="0.45" stroke="#16262e" stroke-width="1.8" stroke-linejoin="round"/><path d="M-6,-14L18,-6L6,12" fill="none" stroke="#7aa6b8" stroke-width="3" stroke-linejoin="round" opacity="0.8"/><path d="M-17,6L-6,-11" stroke="#ffffff" stroke-width="2.2"/><circle cx="-3" cy="-6" r="2" fill="#fff"/>`); });
  A.foeEyes(C, F);
  // drops of the solvent falling from the hole's lower rim, catching the light
  { const low = hole.filter(q => q[1] > hc[1] + 30); for (const [k, dy] of [[0, 70], [2, 120], [4, 46]]) { const q = low[Math.min(k, low.length - 1)]; A.clearBead(C, [q[0] + 4, q[1] + dy], 4.2, [0, 1], { long: 1.6, col: { body: '#d2f0b8', core: '#ffffff', shade: '#5a8a52', edge: '#16301a' } }); } }
  // the alchemist ducked behind a low stone parapet at the left, only his head and shoulders over it
  const wallTop = 470, scale = 1.3, base = { newRest: true, torso: 12, head: 6 }, o0 = { scale, hide: ['flask', 'upperarm_f', 'forearm_f', 'hand_f', 'forearm_n', 'hand_n'] };
  const Rp = A.hero(C, base, Object.assign({ at: [0, 0] }, o0)), hb = Rp.bbox('head'), shY = Rp.J('upperarm_n')[1];
  const R = A.hero(C, base, Object.assign({}, o0, { at: [250 - (hb[0] + hb[2]) / 2, wallTop - 22 - shY] }));
  R.put();
  S.slab(C, -60, 400, wallTop, wallTop + 34, { col: '#6e6a60', inset: 30, bottom: 680 });
  const bf = { d: 0 }, ff = [0, 0];
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `alk bf ${bf.d.toFixed(1)} ff ${ff.map(Math.round)} head ${R.bbox('head').map(Math.round)} hc ${hc.map(Math.round)}\n`);
  return C.svg();
};

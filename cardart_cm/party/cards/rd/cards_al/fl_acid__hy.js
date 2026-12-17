'use strict';
// Acid Flask (redo). Chain (wide): the alchemist's flask of green vitriol has landed at the foe's feet, tipped on its
// side and cracked -> the vitriol glugs out of its mouth (thin at the lip, swelling, breaking into beads) and leaks from
// the crack -> it spreads in a seething pool round the foe's feet -> the pool eats the foe's hem: the cloth bitten away
// in ragged holes, smoking -> the alchemist, at a safe distance, bends from the hips to watch it work, hands clasped
// behind his back (Apply 4 Toxin). The spin: "keep the flask upright": it is lying down.
// Stance: PEER (2nd and last; The Great Work peers into a glass): full, bent forward at the hips, head forward, the near
// upper arm down and back with the forearm and hand behind his back; far arm hidden.
// 3D: he stands at left facing right; the foe at right faces left; the flask lies on the floor between them, nearer
// the foe, its mouth toward the foe; the pool lies on the floor plane round the foe's feet and under the flask.
// Anchors: one floor line; his feet measured onto it; the flask's lowest wall point on the floor; the stream from its
// measured mouth to the pool; the pool centred on the foe's feet; the bites in the hem on the hem's measured drawn
// line; the smoke from each bite.
// Layers: backdrop -> floor (faded) -> the alchemist -> the foe -> the pool (over the hem's foot) with the bites into the
// hem showing the pool through them -> bites' seething rims -> bubbles -> the flask -> the stream and leak -> smoke.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const ACID = { body: '#a6c43a', core: '#f2fab0', shade: '#4a5a10', foam: '#e4f2a0' };
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('fl_acid', { land: [700, 380] });
  P.inkDefs(C);
  const FL = 488;
  S.floorFade(C, FL - 30, { col: '#262a1c', op: 0.85, band: 110 });
  // ---- the alchemist at left, bent from the hips, hands behind his back
  const scale = 0.84, pose = { newRest: true, torso: 44, head: -24, upperarm_n: -30, thigh_n: -10, thigh_f: 8 }, hide = ['flask', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'];
  const R0 = A.hero(C, pose, { at: [300, 400], scale, hide }), sole = Math.max(R0.bbox('shin_n')[3], R0.bbox('shin_f')[3]);
  const R = A.hero(C, pose, { at: [280, 400 + FL + 14 - sole], scale, hide });
  P.ground(C, R.J('pelvis')[0], 180, FL + 14, 0.5);
  R.put();
  // ---- the foe at right
  const FO = { at: [850, FL + 26], h: 390 }, F = hy.foe(C, 'stand', Object.assign({ measure: true }, FO));
  const E = A.edgePts(F.outline), hemY = Math.max(...E.map(q => q[1]));
  const hem = E.filter(q => q[1] > hemY - 3).sort((p, q) => p[0] - q[0]), hx0 = hem[0][0], hx1 = hem[hem.length - 1][0];
  // the bites: ragged holes eaten up into the hem, each a different size and shape (not a row)
  const bites = [[hx0 + 22, 56, 26], [hx0 + 76, 34, 36], [hx1 - 30, 44, 20]];
  const biteP = ([x, w, h]) => { const pts = [[x - w / 2, hemY + 4]]; for (let i = 1; i < 8; i++) { const t = i / 8; pts.push([x - w / 2 + w * t + (C.r() - 0.5) * 6, hemY - h * Math.sin(Math.PI * t) * (0.7 + C.r() * 0.4)]); } pts.push([x + w / 2, hemY + 4]); return pts; };
  
  // ---- the pool round its feet and under the flask: dark wet rim on the stone, uneven lit edge, seething
  const pc = [hx0 - 30, FL + 30], pts = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, r = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7 + 2) + 0.04 * Math.sin(a * 13); return [pc[0] + Math.cos(a) * 250 * r, pc[1] + Math.sin(a) * 30 * r]; });
  // where the pool's far edge meets the cloak, the hem's visible foot
  const poolTop = x => { let best = Infinity; for (const q of pts) if (Math.abs(q[0] - x) < 30 && q[1] < pc[1]) best = Math.min(best, q[1]); return best; };
  // the hem eaten away: tatters of uneven length with gaps between, the backdrop seen through (the foe is drawn clipped)
  // explicit tatters: [x offset along the hem, width, depth] of each bite: one big ragged hole, a narrow slit, a shallow
  // nibble, the cloth between hanging in uneven tongues
  const rag = [], Wh = hx1 - hx0;
  for (const [u, w, d] of [[0.16, 40, 54], [0.5, 14, 34], [0.78, 26, 18]]) { const x = hx0 + Wh * u, y0 = poolTop(x) + 2;
    rag.push([x - w / 2 - 6, y0 + 6], [x - w / 2, y0 - d * 0.4], [x - w * 0.15, y0 - d], [x + w * 0.2, y0 - d * 0.8], [x + w / 2, y0 - d * 0.3], [x + w / 2 + 6, y0 + 6]); }
  const cid = 'hem' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="M-10,-10L1130,-10L1130,700L${g(hx1 + 12)},700L${g(hx1 + 12)},${g(rag[rag.length - 1][1])}L${smooth(rag.slice().reverse(), false, 0.5).replace(/^M/, '')}L${g(hx0 - 12)},${g(rag[0][1])}L${g(hx0 - 12)},700L-10,700Z"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`); hy.foe(C, 'stand', FO); C.raw('</g>');
  // the bitten edge: charred dark just above it on the cloth, seething green along it
  A.onFoe(C, F, () => C.raw(`<path d="${smooth(rag, false, 0.5)}" stroke="#100e04" stroke-width="10" fill="none" opacity="0.85"/>`));
  // through each hole the glow of the pool behind the foe
  for (let b = 0; b < 3; b++) { const hp = rag.slice(b * 6, b * 6 + 6); C.raw(`<path d="${smooth(hp, true, 0.5)}" fill="${C.lin('#4a5a14', '#c8dc60', 90)}" opacity="0.85"/>`); }
  C.raw(`<path d="${smooth(rag, false, 0.5)}" fill="none" stroke="#d8ec70" stroke-width="2.4" opacity="0.95"/>`);
  C.raw(`<path d="${smooth(pts.map(q => [pc[0] + (q[0] - pc[0]) * 1.06, pc[1] + (q[1] - pc[1]) * 1.35 + 2]), true, 0.8)}" fill="#0e1006" opacity="0.9"/>`);
  const poolFill = C.lin('#e8f490', '#4a5a10', 90, [[0, '#eef8a0'], [0.35, '#a6c43a'], [1, '#3e4c0c']]);
  C.raw(`<path d="${smooth(pts, true, 0.8)}" fill="${poolFill}"/>`);
  // the far edge lit unevenly where it catches the light; the near edge a firm line
  C.raw(`<path d="${smooth(pts.slice(14, 24), false, 0.8)}" stroke="#f6fcc8" stroke-width="2.6" fill="none" opacity="0.8" stroke-dasharray="0"/><path d="${smooth(pts.slice(1, 12), false, 0.8)}" stroke="${INK}" stroke-width="2" fill="none"/>`);
  // bubbles of many sizes: lit domes, a few bursting
  for (let i = 0; i < 26; i++) { const q = [pc[0] + (C.r() - 0.5) * 440, pc[1] + (C.r() - 0.5) * 44], r = 1.5 + Math.pow(C.r(), 2) * 9;
    if (((q[0] - pc[0]) / 220) ** 2 + ((q[1] - pc[1]) / 24) ** 2 > 1) continue;
    C.raw(`<ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(r)}" ry="${g(r * 0.7)}" fill="#d8ec80" stroke="#3a4a0a" stroke-width="1.2"/><ellipse cx="${g(q[0] - r * 0.3)}" cy="${g(q[1] - r * 0.3)}" rx="${g(r * 0.35)}" ry="${g(r * 0.25)}" fill="#ffffff" opacity="0.9"/>`); }
  // ---- the flask, lying on its side, mouth toward the foe, cracked
  const k = 0.95, prof = [[0, 40], [8, 52], [38, 60], [68, 52], [90, 30], [100, 15], [126, 13], [134, 16]].map(([h, r]) => [h * k, r * k]);
  const fa = 100, fb = [pc[0] - 200, FL + 6];   // base at left, neck pointing right and a little down
  const V = A.glassVessel(C, fb, fa, prof, { tint: '#c8e060', far: '#2a3a10', rimDark: '#0e1404', lite: '#fbffe8',
    inside: (C2, L) => C2.raw(`<path d="M-8,-200L120,-200L120,40L-8,40Z" fill="${C.rad('#f4fcb0', '#6a8a14', 0.6, 0.5, 0.9)}"/><path d="M-8,-200L-8,40" stroke="#f8ffd0" stroke-width="3"/>`) });
  // a crack across its belly, weeping a bead
  const cr0 = V.T([-20 * k, -30 * k]), cr1 = V.T([12 * k, -48 * k]), crm = V.T([-4 * k, -36 * k]);
  C.raw(`<path d="M${g(cr0[0])},${g(cr0[1])}L${g(crm[0] + 4)},${g(crm[1] - 3)}L${g(cr1[0])},${g(cr1[1])}" stroke="#fbffe8" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`);
  A.run(C, [crm[0], crm[1] + 4], 16, 3.5, ACID);
  // the vitriol glugging out of the mouth into the pool: thin at the lip, swelling, then beads
  const m = V.mouth;
  A.glassStream(C, [[m[0] + 4, m[1]], [m[0] + 26, m[1] + 8], [m[0] + 44, m[1] + 22], [m[0] + 56, FL + 14]], 5, 13, { breakAt: 0.7, nb: 3, col: { body: '#b8d84a', core: '#fbffd0', shade: '#5a7010', edge: '#1e2806' } });
  // smoke off the bites and the pool: short soft rolls
  for (const [x, w] of [[hx0 + (hx1 - hx0) * 0.16, 34], [hx0 + (hx1 - hx0) * 0.78, 28]]) S.smoke(C, [[x, poolTop(x) - 30], [x - 8, poolTop(x) - 90], [x + 10, poolTop(x) - 150]], w, { col: '#c4cc8a', shade: '#4a521e', op: 0.55 });
  S.smoke(C, [[m[0] + 50, FL], [m[0] + 40, FL - 60], [m[0] + 60, FL - 110]], 30, { col: '#c4cc8a', shade: '#4a521e', op: 0.45 });
  A.foeEyes(C, F);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `acid mouth ${m.map(Math.round)} hem ${hx0.toFixed(0)}-${hx1.toFixed(0)},${hemY.toFixed(0)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};

'use strict';
// Acid Flask. Chain (low, on the floor): the plaguewright's flask of green vitriol has landed at the foe's feet,
// upright and whole -> the vitriol eats its own waxed cork, which pops, and the acid boils up over the lip in a froth
// and down the glass -> it spreads on the flagstones in a seething pool that eats the stone -> a rivulet of it has run
// to the foe and is eating its hem, which smokes and frays (Apply 4 Toxin). The spin: "keep the flask upright": it
// landed upright, and it did not matter.
// Stance: none (still life on the floor, low camera). The flasks of this batch differ: Fire is a close crop of the
// bottle breaking on the hood; Brine is the bottle whole in flight, the sea raging in it; Acid stands on the floor
// boiling over; Blast has the alchemist in cover.
// 3D: low camera; the flask stands on the floor nearer to us (foreground, left of centre), the foe further back at
// right, facing left; the pool lies on the floor plane round the flask's foot; the rivulet runs back over the floor to
// the foe's hem.
// Anchors: the floor line; the flask's measured foot (cut-out base) on the near floor; its measured lip; the froth sits
// on the lip, the runs start on the lip's rim; the pool is centred on the foot; the rivulet runs from the pool's back
// edge to the foe's measured hem; the eaten band follows the hem's drawn outline.
// Layers: backdrop -> floor (faded far edge) -> the foe -> the eaten hem (clipped) and its smoke -> the rivulet -> the
// pool -> the flask -> froth on the lip and runs down the glass -> the cork flying -> fumes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const KK = require('../../card_kit');
const ACID = { body: '#a6c43a', core: '#f2fab0', shade: '#4a5a10', foam: '#e4f2a0' };
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('fl_acid', { land: [470, 330] });
  P.inkDefs(C);
  const FL = 540;
  S.floorFade(C, FL - 40, { col: '#262a1c', op: 0.85, band: 110 });
  // ---- the foe, a step behind the flask at right, standing in the spreading pool
  const F = hy.foe(C, 'stand', { at: [780, FL + 10], h: 440 });
  const E = A.edgePts(F.outline), hemY = Math.max(...E.map(q => q[1]));
  const hem = E.filter(q => q[1] > hemY - 4).sort((p, q) => p[0] - q[0]), hx0 = hem[0][0], hx1 = hem[hem.length - 1][0];
  // the acid climbing the hem: a wet stain eating up into the cloth from the pool (clipped to the cloak), its edge
  // seething pale green, the cloth darker and wet below it
  A.onFoe(C, F, () => {
    const top = []; for (let x = hx0 - 6; x <= hx1 + 6; x += 16) top.push([x, hemY - 46 - 30 * Math.exp(-(((x - hx0 - 40) / 50) ** 2)) - 5 * Math.sin(x * 0.07)]);
    C.raw(`<path d="${smooth([[hx0 - 10, hemY + 30], ...top, [hx1 + 10, hemY + 30]], true, 0.5)}" fill="#3a4a10" opacity="0.75"/>`);
    C.raw(`<path d="${smooth(top, false, 0.8)}" stroke="#d8ec70" stroke-width="3" fill="none" opacity="0.75"/>`);
    for (const x of [hx0 + 30, hx0 + 70, hx1 - 40]) A.run(C, [x, hemY - 30], 22, 3.5, ACID);
  });
  // ---- the flask, upright on the floor: drawn (a round-bellied flask of clear glass, the vitriol glowing in it)
  const foot = [500, FL + 16], k = 1.25;
  const prof = [[0, 46], [6, 60], [40, 78], [84, 74], [118, 54], [140, 24], [150, 17], [182, 16], [190, 20]].map(([h, r]) => [h * k, r * k]);
  const H = 190 * k, lip = [foot[0], foot[1] - H], lipL = [foot[0] - 20 * k, foot[1] - H], lipR = [foot[0] + 20 * k, foot[1] - H];
  // the pool round its foot, spread back under the foe's hem: seething, the stone eaten dark round its rim
  const pc = [foot[0] + 120, foot[1] - 4], pts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, r = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7); return [pc[0] + Math.cos(a) * 250 * r, pc[1] + Math.sin(a) * 34 * r]; });
  C.raw(`<path d="${smooth(pts.map(q => [q[0] + (q[0] - pc[0]) * 0.03, q[1] + 3 + (q[1] - pc[1]) * 0.25]), true, 0.8)}" fill="#0e0e06"/>`);
  C.raw(`<path d="${smooth(pts, true, 0.8)}" fill="${C.lin('#e8f490', '#5a7018', 90, [[0, '#eef8a0'], [0.4, '#a6c43a'], [1, '#4a5a10']])}" stroke="${INK}" stroke-width="2"/>`);
  for (let k = 0; k < 22; k++) { const q = [pc[0] + (C.r() - 0.5) * 480, pc[1] + (C.r() - 0.5) * 40], r = 2 + C.r() * 5;
    if (((q[0] - pc[0]) / 225) ** 2 + ((q[1] - pc[1]) / 26) ** 2 > 1) continue;
    C.raw(`<ellipse cx="${g(q[0])}" cy="${g(q[1])}" rx="${g(r)}" ry="${g(r * 0.55)}" fill="none" stroke="#f6fcc8" stroke-width="1.5" opacity="0.85"/>`); }
  // a pale glow round the flask: the acid's own light
  C.raw(`<ellipse cx="${g(foot[0])}" cy="${g(foot[1] - 100)}" rx="190" ry="170" fill="${C.rad('rgba(226,240,150,0.5)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  const L = A.lathe(C, foot, prof, { draw: false, e: 0.2 });
  C.raw(`<path d="${L.d}" fill="#18200c"/>`);
  C.raw(`<g clip-path="${L.clip}">`);
  // the vitriol: up to the shoulder, a seething surface (the near half of its ring), glowing from within
  const lvH = 96 * k, lvR = L.rAt(lvH), lv = foot[1] - lvH;
  C.raw(`<path d="M${g(foot[0] - 140)},${g(lv)}L${g(foot[0] + 140)},${g(lv)}L${g(foot[0] + 140)},${g(foot[1] + 40)}L${g(foot[0] - 140)},${g(foot[1] + 40)}Z" fill="${C.rad('#f4fcb0', '#5a7a10', 0.45, 0.4, 0.75)}"/>`);
  C.raw(`<ellipse cx="${g(foot[0])}" cy="${g(lv)}" rx="${g(lvR)}" ry="${g(lvR * 0.2)}" fill="#e6f490" stroke="#6a8a1a" stroke-width="2"/>`);
  for (let q = 0; q < 16; q++) { const x = foot[0] + (C.r() - 0.5) * lvR * 1.6, y = lv + 10 + C.r() * (lvH - 20), r = 2 + C.r() * 4.5; C.raw(`<circle cx="${g(x)}" cy="${g(y)}" r="${g(r)}" fill="none" stroke="#f8ffd8" stroke-width="1.5" opacity="0.8"/>`); }
  // glass: darker where the wall turns away, the vapour in the empty top a sickly haze
  C.raw(`<path d="M${g(foot[0] - 140)},${g(foot[1] - H - 20)}L${g(foot[0] + 140)},${g(foot[1] - H - 20)}L${g(foot[0] + 140)},${g(lv)}L${g(foot[0] - 140)},${g(lv)}Z" fill="#a6c43a" opacity="0.16"/>`);
  C.raw(`<path d="${L.d}" fill="none" stroke="#0e1806" stroke-width="18" opacity="0.5"/>`);
  C.raw(`</g>`);
  C.raw(`<path d="${smooth([L.at(30 * k, -0.8), L.at(62 * k, -0.86), L.at(92 * k, -0.8)], false, 0.6)}" stroke="#fbffe8" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  C.raw(`<path d="${smooth([L.at(150 * k, -0.5), L.at(178 * k, -0.5)], false, 0.6)}" stroke="#fbffe8" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  C.raw(`<path d="${L.d}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`);
  C.raw(`<ellipse cx="${g(lip[0])}" cy="${g(lip[1])}" rx="${g(21 * k)}" ry="${g(5 * k)}" fill="#1a2208" stroke="${INK}" stroke-width="3"/><ellipse cx="${g(lip[0])}" cy="${g(lip[1])}" rx="${g(21 * k)}" ry="${g(5 * k)}" fill="none" stroke="#dce8b0" stroke-width="1.6"/>`);
  // the froth: heaped on the mouth and spilling over the lip and down the near shoulder in a broad tongue
  const froth = [];
  for (let k = 0; k < 9; k++) { const t = k / 8; froth.push([lipL[0] - 8 + (lipR[0] - lipL[0] + 16) * t + (C.r() - 0.5) * 6, lip[1] - 4 - 22 * Math.sin(Math.PI * t) - C.r() * 8]); }
  const spill = [[lipR[0] + 10, lip[1] + 4], [lipR[0] + 12, lip[1] + 44], [lipR[0] + 30, lip[1] + 76], [lipR[0] + 52, lip[1] + 110], [lipR[0] + 50, lip[1] + 140], [lipR[0] + 34, lip[1] + 146], [lipR[0] + 20, lip[1] + 122], [lipR[0] + 6, lip[1] + 104], [lipR[0] - 4, lip[1] + 70], [lipR[0] - 10, lip[1] + 30]];
  C.raw(`<path d="${smooth([[lipL[0] - 10, lip[1] + 12], ...froth, ...spill, [lipL[0] - 2, lip[1] + 16]], true, 0.6)}" fill="${C.rad('#f6fcc8', '#8aa82a', 0.4, 0.3, 0.8)}" stroke="${INK}" stroke-width="2.2"/>`);
  for (const [x, y, r] of [[-8, -14, 4.5], [6, -22, 3.5], [12, -8, 3], [24, 30, 3.5], [30, 70, 3]]) C.raw(`<circle cx="${g(lip[0] + x)}" cy="${g(lip[1] + y)}" r="${r}" fill="none" stroke="#3a4a0a" stroke-width="1.3" opacity="0.7"/>`);
  A.run(C, [lipR[0] + 38, lip[1] + 134], 40, 5.5, ACID);
  A.run(C, [lipL[0] - 6, lip[1] + 12], 46, 4.5, ACID);
  // the cork, popped, in the air above and behind, its red wax seal eaten through
  C.g(`translate(${g(lip[0] - 70)},${g(lip[1] - 80)}) rotate(-35)`, C2 => {
    C2.cel(poly([[-12, 0], [-14, -30], [14, -30], [12, 0]]), '#a87a4a', { w: 2.4, hatch: 0, tone: 0.2 });
    C2.raw(`<path d="M-12,0L12,0L10,6L4,3L-2,8L-8,3Z" fill="#9a2a1e" stroke="${INK}" stroke-width="1.6"/>`);
  });
  A.trail(C, [lip[0] - 70, lip[1] - 80], [-0.6, -1], { n: 2, len: 50, spread: 16, w: 3, op: 0.4 });
  // fumes: short soft rolls off the froth and off the pool at the hem
  S.smoke(C, [[lip[0] + 4, lip[1] - 30], [lip[0] - 10, lip[1] - 90], [lip[0] + 20, lip[1] - 160]], 54, { col: '#c4cc8a', shade: '#4a521e', op: 0.6 });
  S.smoke(C, [[hx0 + 50, hemY - 24], [hx0 + 40, hemY - 80], [hx0 + 70, hemY - 140]], 44, { col: '#c4cc8a', shade: '#4a521e', op: 0.5 });
  A.foeEyes(C, F);
  return C.svg();
};

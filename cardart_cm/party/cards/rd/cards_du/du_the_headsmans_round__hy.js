'use strict';
// Headsman (repair 2026-12-22). One level stroke of the headsman's sword: it has gone in at one side of the foe's neck and stands out at the other -> the cut runs round the throat, red, and the head has begun to slip on it -> the foe's hands fly open and its axe drops.
// Anchor: blade and neck. Layers: sword -> foe below the cut -> the cut -> foe above it, slipped -> him, fist.
const K = require('../r2kit'), P5 = require('../parts_pv5'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), F3 = require('../parts_fix3'), MX = require('../parts_mx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_headsmans_round', { land: [760, 330] }), L = [560, 200], lit = '#ffe0a8'; P5.withRaw(C, s => s.includes('fill="#ffe4bc" opacity="0.85"') ? '' : s, () => F7.towerLeads(C)); for (const [x, y, k, t, w] of [[940, 92, 0.95, 8, 0.7], [1040, 150, 0.7, -10, -0.5], [560, 70, 0.7, 190, 0.6]]) require('../parts_bw6').flyRook(C, [x, y], k, t, w);
  const o = { at: [336, 494], scale: 1.08, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 10, head: 10, cape: -14, sash: 6 }, o, { n: [508, 324], f: [264, 462], feet: { n: [498, 778], f: [182, 772] } }), hb = R.bbox('hand_n'), g = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2], a = 0.6, Q = F7.turn(g, a, 1);
  C.raw('<ellipse cx="800" cy="606" rx="150" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); const blade = () => F7.broadBlade(C, Q(56, 0), a, 462, 15, { lit: '#ffffff' }); blade();
  const foe = () => Y.foe(C, [[806, 660], [812, 530], [808, 424], [792, 334], [774, 290]], 0.86, -1, { L, lit, eyes: 'wide', seed: 9, head: 4, rimW: 3.8, shadow: false }), yc = g[1] + 3;
  // below the cut; the slit; the head, slipped; then the blade again as far as it stands BEFORE the cloth: it goes in at xi, comes out behind the far outline, wet
  let M; F7.clip(C, `M500,${yc}L1100,${yc + 5}V700H500Z`, () => { M = foe(); });
  F3.handUp(C, M, [738, 402], [676, 506], [652, 456]); F3.handUp(C, M, [862, 402], [936, 486], [972, 448], { flip: true });
  const [xa, xb] = F7.spanAt(M, yc + 2), A = [xa + 2, yc], Z = [xb - 2, yc + 3], xi = xa + (xb - xa) * 0.3; MX.throatCut(C, A, Z, 'gap');
  C.raw(`<g transform="rotate(6 ${xb} ${yc}) translate(4,1)">`); F7.clip(C, `M500,-60H1100V${yc + 1}L500,${yc - 3}Z`, () => { foe(); }); C.raw('</g>'); MX.throatCut(C, A, Z, 'lip');
  MX.clip(C, `M690,${yc - 40}H${xi + 5}L${xi + 1},${yc - 8}L${xi - 4},${yc + 8}L${xi - 2},${yc + 40}H690Z`, blade); MX.bladeIn(C, [xi, yc], 15); MX.bladeOut(C, [xb, yc + 2], 15, 84);
 // the axe it has dropped, flat on the leads
  { const W = require('../parts_bw'), ax = (dx, dy) => { C.raw(`<g transform="translate(${1030 + dx},${574 + dy}) scale(1,0.36) rotate(-9)">`); W.battleAxe(C, [96, 0], [-64, 0], { W: 84, sd: 1 }); C.raw('</g>'); }; // seen as flat as the leads themselves; its own dark shape close under it
    const id = 'ax' + C.id_(); C.def(`<filter id="${id}" filterUnits="userSpaceOnUse" x="800" y="480" width="400" height="140"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.85 0"/><feGaussianBlur stdDeviation="2.6"/></filter>`); C.raw(`<g filter="url(#${id})">`); ax(3, 7); ax(7, 11); C.raw('</g>'); ax(0, 0); }
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' }); F7.hilt(C, g, a, { G: 54, P: 46, w: 8.6, span: 52, brass: '#8a8478', lit: '#fff0d0' }); K.lit(C, () => require('../parts_du8').foreLight(C, R, 'n'), { dx: 0, dy: 0 }); return C.svg();
};

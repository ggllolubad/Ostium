'use strict';
// Headsman (repair 2026-12-22). One level stroke of the headsman's sword: it has gone in at one side of the foe's neck and stands out at the other -> the cut runs round the throat, red, and the head has begun to slip on it -> the foe's hands fly open and its axe drops.
// Anchor: blade and neck. Layers: sword -> foe below the cut -> the cut -> foe above it, slipped -> him, fist.
const K = require('../r2kit'), P5 = require('../parts_pv5'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), F3 = require('../parts_fix3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_headsmans_round', { land: [760, 330] }), L = [560, 200], lit = '#ffe0a8'; P5.withRaw(C, s => s.includes('fill="#ffe4bc" opacity="0.85"') ? '' : s, () => F7.towerLeads(C)); for (const [x, y, k, t, w] of [[940, 92, 0.95, 8, 0.7], [1040, 150, 0.7, -10, -0.5], [560, 70, 0.7, 190, 0.6]]) require('../parts_bw6').flyRook(C, [x, y], k, t, w);
  const o = { at: [286, 452], scale: 1.08, hide: ['rapier', 'dagger'] };
  const R = U.fit(C, 'duelist', { torso: 10, head: 10, cape: -14, sash: 6 }, o, { n: [520, 324], f: [214, 420], feet: { n: [448, 736], f: [132, 730] } }), hb = R.bbox('hand_n'), g = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2], a = 0.6, Q = F7.turn(g, a, 1);
  C.raw('<ellipse cx="800" cy="606" rx="150" ry="14" fill="#000" opacity="0.5" filter="url(#soft)"/>'); F7.broadBlade(C, Q(54, 0), a, 440, 17, { lit: '#ffffff' });
  const foe = () => Y.foe(C, [[806, 640], [812, 510], [808, 404], [792, 314], [774, 272]], 0.86, -1, { L, lit, eyes: 'wide', seed: 9, head: 4, rimW: 3.8, shadow: false }), yc = g[1] + 3, zig = [[600, yc], [1000, yc + 4]];
  let M; F7.clip(C, `M500,${yc}L1100,${yc + 5}V700H500Z`, () => { M = foe(); }); const nk = { x0: 744, x1: 838 }; F7.neckCut(C, M, yc, nk);
  C.raw(`<g transform="rotate(6 ${838} ${yc}) translate(6,2)">`); F7.clip(C, `M500,-60H1100V${yc + 2}L500,${yc - 2}Z`, () => { foe(); }); C.raw('</g>'); F7.neckRuns(C, M, yc, nk); void zig;
  F3.handUp(C, M, [738, 384], [676, 494], [652, 446]); F3.handUp(C, M, [862, 384], [936, 472], [972, 438], { flip: true }); // the axe it has dropped, flat on the leads
  C.raw('<ellipse cx="1026" cy="572" rx="94" ry="13" fill="#000" opacity="0.6" filter="url(#soft)"/><g transform="translate(1026,562) scale(1,0.55)">'); require('../parts_bw').battleAxe(C, [86, -30], [-70, 22], { W: 84, sd: 1 }); C.raw('</g>');
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' }); F7.hilt(C, g, a, { G: 50, P: 44, w: 8, span: 52, brass: '#8a8478', lit: '#fff0d0' }); R.top(['hand_n']); return C.svg();
};

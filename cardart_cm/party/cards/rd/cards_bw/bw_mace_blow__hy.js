'use strict';
// Mace Blow (batch bw-A, 2026-12-22). The foot of a crypt stair by night, a torch on the pier. A foe has come down the flight at him -> he keeps his door between them and brings the mace over its top edge, arm at full reach -> it lands on the foe's iron cap:
// the crown is stove in, sparks fly, the knees go and the sword leaves the hand. Anchor: the dent. Layers: wall, niches, stair -> foe -> cap -> him -> door -> his far hand on its edge -> near arm and mace -> sparks.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), BM = require('../parts_bm'), Y = require('../parts_x2'), M4 = require('../parts_bm4'), OE = require('../parts_grip'), Z = require('../parts_bw5'), F3 = require('../parts_fix3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_mace_blow', { land: [700, 300] }), L = [600, 130], lit = '#ffcf90'; Z.cryptFoot(C, { t: [560, 112] });
  // the foe, driven down
  const cap = [752, 372]; { let F; F3.clipOut(C, 'M560,250L900,250L900,356L640,438L560,438Z', () => { F = Y.foe(C, [[940, 720], [934, 620], [906, 534], [846, 488], [778, 462]], 1.02, -1, { L, lit, eyes: 'wide', seed: 6, head: -12, rimW: 4, glow: 0.2 }); });
    F.arm([812, 560], [760, 640], [700, 660], 'open'); F.arm([896, 512], [1000, 470], [1010, 380], 'open'); Z.flySword(C, [978, 212], -66, 168); }
  BM.ironHelm(C, cap, 1.16, -17, { fold: -0.34, d: 0.95 });
  const R = W.him(C, { torso: 8, head: 4 }, { at: [236, 560], scale: 1.12, feet: { n: [150, 800], f: [330, 800] } }, { n: { to: [464, 186], mace: true, grip: 22, len: 1.45, bend: -1 }, f: { to: [432, 432], len: 1.3, bend: 1, grip: -84 } });
  R.draw(); Z.hisDoor(C, [[452, 306], [610, 286], [622, 660], [462, 660]], { edge: 'l', th: [-26, 8], top: [-26, 8], kn: 'r', lx: 1 });
  F3.overEdge(C, [450, 432], 0, 1.35); F3.clip(C, F3.PL([[188, 226], [262, 203], [269, 221], [238, 254], [209, 291], [192, 296]]), () => { C.raw('<g style="filter:brightness(0.6) saturate(1.3)">'); R.only(['bedroll']); C.raw('</g>'); }); const w = R.wr_n, h = R.maceHead_n, a = Math.atan2(h[1] - w[1], h[0] - w[0]), u = [Math.cos(a), Math.sin(a)], c = [h[0] + 34, h[1] + 26];
  require('../parts_lvb').still(C, () => R.top('n', ['mace'], true)); Z.strikeSparks(C, c, 20, [[-34, 64, 170, 8], [-112, 50, 110, 4], [24, 36, 130, 4]], { seed: 5 }); Z.flangeHead(C, [h[0] - u[0] * 58, h[1] - u[1] * 58], a * 57.3, 104, { k: 0.86, lit: '#ffe2b0' }); require('../parts_lvb').still(C, () => R.top('n', ['hand'], true)); { const q = [470 - u[0] * 25, 183 - u[1] * 25], e = [470 - u[0] * 36, 183 - u[1] * 36]; for (const [z, c] of [[21, '#0e0907'], [12.5, '#70757a']]) C.raw(`<path d="M${q}L${e}" stroke="${c}" stroke-width="${z}" stroke-linecap="round" fill="none"/>`); C.raw(`<circle cx="${e[0] - 1}" cy="${e[1] - 3}" r="2.4" fill="#d8dce0"/>`); }
  return C.svg();
};

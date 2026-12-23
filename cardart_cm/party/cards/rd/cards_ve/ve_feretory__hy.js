'use strict';
// Feretory (repair 2026-12-23). A pilgrims' chapel, close, over the altar. The gilded shrine stands open, its gabled lid tipped back -> he has put both bare hands in and lifts out the saint's thigh bone, lying across his two palms -> the bone shines, and its light comes up his forearms and into his breast.
// Anchor: the bone. Layers: chapel, tapers -> lid -> him -> box inside -> far arm, bone, near arm -> front of the shrine.
const K = require('../r2kit'), PV = require('../parts_pv'), V3 = require('../parts_ve3'), M = require('../parts_ve4'), V = require('../parts_ve4a'), H = require('../parts_ve11'), Z = require('../parts_ve12'), X = require('../parts_fxb'), { hy } = K;
module.exports = () => { const C = hy.card('ve_feretory', { land: [640, 330] }), B = V3.shrineChapel(C, {}); V.clipIn(C, 'M290,80H379V560H290Z', () => B.tiled([-4, 0, 3.2], [8, 0, 0], [0, 4, 0], 15, 14, '#988a76', { seed: 7, vary: 0.13 })); V.clipIn(C, 'M920,80H1010V560H920Z', () => B.tiled([-4, 0, 3.2], [8, 0, 0], [0, 4, 0], 15, 14, '#988a76', { seed: 7, vary: 0.13 })); const lt = { dx: 5, rim: '#ffd890' };
  const F = V3.feretory(C, [470, 588], 104, {}), a = [486, 338], b = [828, 308], T = { k: 1.12, tint: [1.05, 1, 0.94], w: 4 };
  const R = M.monk(C, { torso: 13, head: 8 }, { at: [262, 566], scale: 1.42, legs: null, lit: lt }, { n: { to: [576, 362], flat: true, point: -4, cup: 0.34, bend: 1, len: 1.12, drop: 46 }, f: { to: [736, 345], flat: true, point: -6, cup: 0.34, bend: 1, len: 1, drop: 30, roll: 0.42 } }); console.log(R.sh_f, R.el_f, R.wr_f, R.el_n, R.wr_n);
  H.crisp(C, () => R.draw({ far: false, near: false }), T); B.altar(); V3.tapers(C, [[1022, 574, 120, 13], [1054, 590, 80, 14], [1088, 578, 152, 13]]); C.raw('<ellipse cx="730" cy="592" rx="300" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/>'); F.draw('lid'); F.draw('box');
  H.crisp(C, () => R.farArm(), T); H.crisp(C, () => R.top('n'), T); Z.thighBone(C, a, b, 15); H.crisp(C, () => { R.top('f', ['front']); R.top('n', ['front']); }, T); R.veins('n', 'gold', 0.9); R.heart('gold', 50, 0.6); F.draw('front');
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);

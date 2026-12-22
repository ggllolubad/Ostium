'use strict';
// Feretory (redraw 2026-12-22). A pilgrims' chapel, close, over the altar. The gilded shrine stands open, its gabled lid tipped back -> he has put both bare hands in and lifts out the saint's thigh bone, lying across his palms -> the bone shines, and its light comes up his forearms and into his breast.
// Anchor: the bone. Layers: chapel, tapers -> lid -> him -> box inside -> bone, hands -> front of the shrine.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_vs2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ve_feretory', { land: [640, 330] }); const B = V.shrineChapel(C, {});
  const F = V.feretory(C, [470, 588], 104, {}), sh = () => C.raw(`<ellipse cx="730" cy="592" rx="300" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/>`); 
  const a = [512, 340], b = [820, 304];
  const R = M.monk(C, { torso: 14, head: 8 }, { at: [286, 560], scale: 1.42, legs: null, lit: { dx: 7, rim: '#ffd890' } }, { n: { to: [566, 372], open: true, bend: 1, len: 1.15, wrist: 6, curl: 0.35, spread: 0.2 }, f: { to: [716, 354], open: true, bend: 1, len: 1.45, wrist: 6, curl: 0.35, spread: 0.2 } });
  R.farArm(); R.draw({ far: false, near: false }); B.altar(); V.tapers(C, [[1022, 574, 120, 13], [1054, 590, 80, 14], [1088, 578, 152, 13]]); sh(); F.draw('lid'); F.draw('box');
  R.top('f'); V.longBone(C, a, b, 17); R.top('n'); R.veins('n', 'gold', 0.9); R.heart('gold', 60, 0.8); F.draw('front');
  return C.svg();
};

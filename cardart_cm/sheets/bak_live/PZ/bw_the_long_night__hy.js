'use strict';
// The Long Night (batch bw-b2, 2026-12-22). A crossroads buried in snow, dead of night, snow falling. He stands alone in the middle of it with one torch held up as high as he can reach, its fire wrapped right round the pitched head, and his mace low in the other hand -> its light lies on the snow in a ring, and at the ring's edge, on every side, armed hooded things have stopped: half of each in the light, half in the dark.
// Anchor: the torch head. Layers: night, trees, snow -> far foes -> finger-post -> him -> torch -> fist -> near foes at the frame's edges -> snow.
const K = require('../r2kit'), P2 = require('../r2parts'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), B4 = require('../parts_bw4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_the_long_night', { land: [640, 120] }), L = [716, 146], lit = '#ffbe78'; P2.inkDefs(C); B4.snowCross(C, { L });
  const sp = (x, y, k, b = 0) => [[x, y], [x + b * 0.1, y - 98 * k], [x + b * 0.4, y - 198 * k], [x + b * 0.8, y - 286 * k], [x + b, y - 330 * k]], F = (s, k, face, o, fn) => { const M = Y.foe(C, s, k, face, Object.assign({ L, lit, rimW: 3, glow: 0.2 }, o)); fn(M); };
  F(sp(250, 462, 0.42, 8), 0.42, 1, { seed: 4 }, M => { M.axe([236, 344], [214, 316], [228, 280], -100, 56, 40, 1, 40); M.arm([264, 346], [288, 368], [312, 356], 'open'); });
  F(sp(790, 456, 0.36, -7), 0.36, -1, { seed: 7 }, M => { M.sword([778, 352], [752, 370], [734, 352], -108, 84, 6); });
  F(sp(912, 494, 0.52, -12), 0.52, -1, { seed: 9 }, M => { M.cleaver([928, 346], [966, 318], [956, 262], -104, -1, 1.1); M.arm([886, 350], [856, 376], [828, 356], 'open'); });
  B4.fingerPost(C, [384, 480], 226);
  const R = W.him(C, { torso: -4, head: -8 }, { at: [540, 356], scale: 0.77, feet: { n: [478, 548], f: [602, 544] }, lit: { dx: -6, dy: 6, rim: '#ffd090' } }, { n: { to: [452, 362], mace: true, grip: 104, len: 1.3, bend: -1 }, f: { to: [674, 250], len: 1.45, bend: 1, grip: -72 } });
  R.shadow(600); R.farArm(); B4.torch(C, [644, 316], [720, 148], { k: 0.8, lean: 10 }); R.draw({ far: false }); R.top('f', ['fore', 'hand'], true);
  F(sp(66, 640, 0.98, 26), 0.98, 1, { seed: 5, rimW: 4 }, M => { M.arm([112, 410], [170, 474], [226, 440], 'open'); });
  F(sp(1090, 664, 0.98, -26), 1.0, -1, { seed: 12, rimW: 4, eyes: 'slit' }, M => { M.sword([1036, 424], [964, 480], [908, 436], -112, 190, 11); });
  P2.snow(C, 90);
  return C.svg();
};

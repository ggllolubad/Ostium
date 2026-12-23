'use strict';
// Vinegar Cloth (SA, 2026-12-22). Under the gate of a plague town, its street green with fog behind him. The Vessel, eyes shut, has a cloth soaked in vinegar pressed over nose and mouth; it drips -> the haze that drives at him from the street splits on it and streams past above and below: round his head the air is clean.
// Close. Anchor: his mouth. Layers: gate -> haze, parted -> clean air -> him -> cloth -> his far hand over it -> drops -> a few near streams.
const K = require('../r2kit'), M = require('../parts_ve4'), G = require('../parts_sh1'), { hy } = K;
module.exports = () => { const C = hy.card('vinegar_cloth', { land: [600, 260] }); G.plagueGate(C);
  const hole = [540, 262, 210, 150];
  G.fogStreams(C, hole, [[36, 44, 0.8, 0.3], [120, 38, 0.85, 0.55], [196, 30, 0.9, 0.8], [330, 32, 0.9, 0.75], [410, 40, 0.8, 0.5], [520, 60, 0.7, 0.3]], { seed: 4 });
  C.raw(`<ellipse cx="540" cy="262" rx="190" ry="140" fill="#fff4d8" opacity="0.34" ${G.blur(C, 30)}/>`);
  const at = [400, 836], s = 2.3, monk = lit => M.monk(C, { torso: 6, head: 12 }, { at, scale: s, legs: null, lit }, { n: { to: [470, 700], bend: 1, grip: 0 }, f: { to: [606, 352], bend: 1, open: true, view: 'back', point: 190, curls: [0.12, 0.12, 0.14, 0.18], spread: 0.1, flip: true } }), R = monk({ dx: 7, dy: 5, rim: '#f4f4d0' });
  R.farArm(); R.draw({ far: false }); G.shutEye(C, [528, 249], 34, 10, { skin: '#8c6a54' });
  G.wetLinen(C, [[470, 300], [500, 284], [536, 270], [566, 258], [594, 262], [616, 282], [626, 312], [624, 350], [610, 392], [590, 430], [566, 470], [556, 520], [540, 556], [516, 540], [492, 560], [470, 526], [464, 470], [470, 420], [462, 380], [458, 336]], [560, 356], { seed: 5, col: '#ece4d0', wet: '#a89c80', deep: 0.45, folds: 9, soak: [[516, 540, 46, 70], [560, 360, 60, 56]] });
  G.clip(C, 'M380,180H1130V620H676L664,520L650,440L636,396L560,396L380,396Z', () => R.top('f')); monk({ dx: -2, dy: 2, rim: '#e8d8b0' }).top('f', ['hand']);
  for (const [x, y, l, w, dx] of [[517, 536, 40, 5, 1], [543, 552, 30, 6, -1], [491, 556, 34, 5, 1]]) G.seep(C, [x, y - 16], l, w, { dx, col: '#c8ccb8', rim: '#3a3c34', lite: '#ffffff' });
  for (const [x, y, z] of [[518, 594, 6]]) G.clearDrop(C, [x, y], z);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
